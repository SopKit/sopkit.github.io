import { minifyNumberList, minifyPath, shortNumber } from "./path-data";

export interface SvgOptimizeOptions {
	/** Decimal places kept in coordinates. Raised automatically for tiny drawings and scaled groups. */
	decimals?: number;
	/** Remove <script> elements and on... attributes. */
	removeScripts?: boolean;
	/** Remove ids that nothing inside the file refers to. */
	removeUnusedIds?: boolean;
	/** Remove width and height (adding a viewBox when there is none) so the picture fills its container. */
	makeResponsive?: boolean;
}

export interface SvgOptimizeReport {
	/** Human-readable lines such as "comments (12)". */
	removed: string[];
	notes: string[];
}

const SVG_NS = "http://www.w3.org/2000/svg";
const XMLNS = "http://www.w3.org/2000/xmlns/";
const EDITOR_NAMESPACES = [
	"http://www.inkscape.org/",
	"http://inkscape.sourceforge.net/",
	"http://sodipodi.sourceforge.net/",
	"http://ns.adobe.com/",
	"http://www.bohemiancoding.com/",
	"http://www.figma.com/",
	"http://www.serif.com/",
	"http://www.corel.com/",
	"http://schemas.microsoft.com/visio/",
	"http://boxy-svg.com",
	"http://vectornator.io",
	"http://krita.org/",
	"http://creativecommons.org/ns",
	"http://web.resource.org/cc/",
	"http://purl.org/dc/",
	"http://www.w3.org/1999/02/22-rdf-syntax-ns",
	"http://taptrix.com/",
];
const isEditor = (namespace: string | null) =>
	Boolean(namespace) && EDITOR_NAMESPACES.some((prefix) => (namespace as string).startsWith(prefix));

const NUMBER_ATTRIBUTES = new Set([
	"x", "y", "width", "height", "cx", "cy", "r", "rx", "ry", "x1", "y1", "x2", "y2", "fx", "fy", "dx", "dy",
	"stroke-width", "stroke-dashoffset", "stroke-miterlimit", "font-size",
]);
const COLOR_ATTRIBUTES = new Set(["fill", "stroke", "stop-color", "flood-color", "lighting-color", "color"]);
const TEXT_ELEMENTS = new Set(["text", "tspan", "textPath", "title", "desc", "style", "script"]);
const REFERENCE = /url\(\s*['"]?#([^'")]+)['"]?\s*\)/g;

const element = (node: Node): node is Element => node.nodeType === 1;
const childrenOf = (node: Node) => Array.from(node.childNodes as unknown as ArrayLike<Node>);
const attributesOf = (node: Element) => Array.from(node.attributes as unknown as ArrayLike<Attr>);

export function* walk(root: Element): Generator<Element> {
	yield root;
	for (const child of childrenOf(root)) if (element(child)) yield* walk(child);
}

export function shortColor(value: string): string {
	const rgb = /^\s*rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)\s*$/i.exec(value);
	let hex = value.trim();
	if (rgb) {
		const channels = rgb.slice(1).map(Number);
		if (channels.some((channel) => channel > 255)) return value;
		hex = `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
	}
	if (!/^#[0-9a-f]{6}$/i.test(hex)) return value;
	const lower = hex.toLowerCase();
	return lower[1] === lower[2] && lower[3] === lower[4] && lower[5] === lower[6]
		? `#${lower[1]}${lower[3]}${lower[5]}`
		: lower;
}

/** Drops comments and squeezes white space in CSS, leaving quoted strings alone. */
export function shortCss(css: string): string {
	return css
		.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\/\*[\s\S]*?\*\/|\s+/g, (match, quoted) => quoted ?? (match.startsWith("/*") ? "" : " "))
		.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\s*([{};,])\s*/g, (match, quoted, mark) => quoted ?? mark)
		.trim();
}

/** Largest scale factor in a transform list; 1 when there is none. */
export function transformScale(value: string | null): number {
	let scale = 1;
	for (const [, name, inner] of (value ?? "").matchAll(/(matrix|scale)\s*\(([^)]*)\)/g)) {
		const numbers = inner.trim().split(/\s*,\s*|\s+/).map(Number);
		if (numbers.some((number) => !Number.isFinite(number))) continue;
		scale *= name === "scale"
			? Math.max(Math.abs(numbers[0] ?? 1), Math.abs(numbers[1] ?? numbers[0] ?? 1))
			: Math.max(Math.hypot(numbers[0] ?? 1, numbers[1] ?? 0), Math.hypot(numbers[2] ?? 0, numbers[3] ?? 1));
	}
	return scale;
}

function idsInUse(root: Element): Set<string> {
	const used = new Set<string>();
	const ids = new Set<string>();
	const code: string[] = [];
	for (const node of walk(root)) {
		const id = node.getAttribute("id");
		if (id) ids.add(id);
		if (node.localName === "style" || node.localName === "script") code.push(node.textContent ?? "");
		for (const { localName, name, value } of attributesOf(node)) {
			if (name === "id") continue;
			for (const [, reference] of value.matchAll(REFERENCE)) used.add(reference);
			if (localName === "href" && value.trim().startsWith("#")) {
				const target = value.trim().slice(1);
				used.add(target);
				try {
					used.add(decodeURIComponent(target));
				} catch {
					// A stray % is not an escape; the plain name is already kept.
				}
			}
			if (name.startsWith("aria-")) for (const part of value.split(/\s+/)) used.add(part);
			// SMIL timing: begin="button.click", end="fade.end+1s".
			if (name === "begin" || name === "end" || name.startsWith("on")) code.push(value);
		}
	}
	const text = code.join("\n");
	if (text) for (const id of ids) if (text.includes(id)) used.add(id);
	return used;
}

/**
 * Edits an SVG document in place. It never touches viewBox, ids that are in use,
 * <style> rules, style="" colours, animation elements or the text of the drawing.
 */
export function optimizeSvgDocument(root: Element, options: SvgOptimizeOptions = {}): SvgOptimizeReport {
	const { decimals = 3, removeScripts = true, removeUnusedIds = false, makeResponsive = false } = options;
	const counts: Record<string, number> = {};
	const count = (label: string, amount = 1) => {
		counts[label] = (counts[label] ?? 0) + amount;
	};
	const notes: string[] = [];

	const prune = (node: Element, inText: boolean) => {
		for (const child of childrenOf(node)) {
			if (child.nodeType === 8) {
				// By convention a comment that starts with "!" is a licence notice.
				if (child.textContent?.startsWith("!")) continue;
				node.removeChild(child);
				count("comments");
			} else if (child.nodeType === 7) node.removeChild(child);
			else if (child.nodeType === 3 && !inText && !child.textContent?.trim()) node.removeChild(child);
			else if (element(child)) {
				if (isEditor(child.namespaceURI) || (child.localName === "metadata" && child.namespaceURI === SVG_NS)) {
					node.removeChild(child);
					count("editor and metadata elements");
				} else if (removeScripts && child.localName === "script") {
					node.removeChild(child);
					count("scripts");
				} else if (child.localName === "desc" && /^\s*created (?:with|using)/i.test(child.textContent ?? "")) {
					node.removeChild(child);
					count("editor and metadata elements");
				} else if (child.namespaceURI === SVG_NS || child.namespaceURI === null) prune(child, inText || TEXT_ELEMENTS.has(child.localName));
			}
		}
	};
	prune(root, false);

	const all = [...walk(root)];
	const hasStyle = all.some((node) => node.localName === "style" && node.namespaceURI === SVG_NS);
	const animates = (name: string) => all.some((node) => node.getAttribute("attributeName") === name);
	const css = all.filter((node) => node.localName === "style").map((node) => node.textContent ?? "").join("\n");
	// Rules like [fill="#ffffff"] match the exact text of an attribute.
	const matchesAttributes = /\[\s*(?:d|points|fill|stroke|x|y|r|cx|cy|width|height)\b/.test(css);
	const morphs = animates("d") || /path\(/.test(css);
	const keepPaths = morphs || matchesAttributes;
	const keepPoints = animates("points") || matchesAttributes;
	if (morphs) notes.push("Path shapes were left as they are because an animation morphs them.");

	const boxSize = (node: Element) => {
		const [, , width = 0, height = 0] = (node.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
		return Math.max(width, height) || 0;
	};
	// A drawing 1 unit wide needs more decimals than one 1,000 units wide.
	const placesFor = (extent: number) => decimals + (extent < 10 ? 2 : extent < 50 ? 1 : 0);
	const rootExtent = boxSize(root) || Math.max(Number.parseFloat(root.getAttribute("width") ?? ""), Number.parseFloat(root.getAttribute("height") ?? "")) || 100;

	const visit = (node: Element, inheritedScale: number, unitSpace: boolean, inheritedBase: number) => {
		if (node.namespaceURI !== SVG_NS && node.namespaceURI !== null) return;
		if (node.localName === "foreignObject") return;
		const scale = inheritedScale * Math.max(
			transformScale(node.getAttribute("transform")),
			transformScale(node.getAttribute("gradientTransform")),
			transformScale(node.getAttribute("patternTransform")),
		);
		const ownBox = node !== root && boxSize(node) > 0;
		const base = ownBox ? placesFor(boxSize(node)) : inheritedBase;
		// Gradients, clips and masks may use objectBoundingBox units, where coordinates run from 0 to 1.
		const inUnits = !ownBox && (unitSpace || /gradient$|^(?:clipPath|mask|pattern|filter)$/i.test(node.localName));
		const places = Math.min(8, base + (scale > 1 ? Math.ceil(Math.log10(scale)) : 0) + (inUnits ? 2 : 0));
		for (const attribute of attributesOf(node)) {
			const { name, localName, namespaceURI, value } = attribute;
			if (namespaceURI !== XMLNS && isEditor(namespaceURI)) {
				node.removeAttributeNode(attribute);
				count("editor attributes");
				continue;
			}
			if (removeScripts && /^on[a-z]+$/i.test(name)) {
				node.removeAttributeNode(attribute);
				count("scripts");
				continue;
			}
			if (removeScripts && localName === "href" && /^\s*javascript:/i.test(value)) {
				node.removeAttributeNode(attribute);
				count("scripts");
				continue;
			}
			if (name === "enable-background" || (node === root && (name === "version" || name === "baseProfile" || name === "contentScriptType" || name === "contentStyleType"))) {
				node.removeAttributeNode(attribute);
				count("unused attributes");
				continue;
			}
			let next = value;
			if (name === "d" && !keepPaths) next = minifyPath(value, places);
			else if (name === "points" && !keepPoints) next = minifyNumberList(value, places);
			else if (COLOR_ATTRIBUTES.has(name) && !matchesAttributes) next = shortColor(value);
			else if (NUMBER_ATTRIBUTES.has(name) && !matchesAttributes && /^\s*[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?\s*(?:px)?\s*$/i.test(value) && !(node === root && (name === "width" || name === "height"))) {
				next = shortNumber(Number.parseFloat(value), places);
			} else if (name === "style") {
				next = value
					.replace(/(?:^|;)\s*(?:-(?:inkscape|sodipodi)-[\w-]+|enable-background)\s*:(?:'[^']*'|"[^"]*"|[^;])*/g, "")
					.replace(/("[^"]*"|'[^']*')|\s*([:;])\s*/g, (match, quoted, mark) => quoted ?? mark)
					.replace(/^;+|;+$/g, "")
					.trim();
				if (next === "") {
					node.removeAttributeNode(attribute);
					continue;
				}
			}
			if (next.length < value.length) node.setAttribute(name, next);
		}
		if (node.localName === "style") {
			const rules = node.textContent ?? "";
			const short = shortCss(rules);
			if (short.length < rules.length) node.textContent = short;
		}
		for (const child of childrenOf(node)) if (element(child)) visit(child, scale, inUnits, base);
	};
	visit(root, 1, false, placesFor(rootExtent));

	if (removeUnusedIds) {
		const used = idsInUse(root);
		for (const node of walk(root)) {
			const id = node.getAttribute("id");
			// A symbol or view is normally addressed from outside the file.
			if (!id || used.has(id) || node.localName === "symbol" || node.localName === "view") continue;
			node.removeAttribute("id");
			count("unused ids");
		}
	}

	// Empty <defs> and attribute-free <g> wrappers draw nothing. CSS such as "g > path" may still count them.
	if (!hasStyle) {
		const tidy = (node: Element) => {
			for (const child of childrenOf(node)) if (element(child)) tidy(child);
			if (node === root || node.namespaceURI !== SVG_NS || attributesOf(node).length > 0) return;
			const parent = node.parentNode;
			if (!parent) return;
			if ((node.localName === "defs" || node.localName === "g") && childrenOf(node).length === 0) {
				parent.removeChild(node);
				count("empty groups");
			} else if (node.localName === "g" && (parent as Element).localName !== "switch" && !childrenOf(node).some((child) => element(child) && /^(?:title|desc|animate|animateTransform|animateMotion|set)$/.test(child.localName))) {
				for (const child of childrenOf(node)) parent.insertBefore(child, node);
				parent.removeChild(node);
				count("empty groups");
			}
		};
		tidy(root);
	}

	// Namespace prefixes that no element or attribute uses any more.
	const prefixes = new Set<string>();
	for (const node of walk(root)) {
		if (node.prefix) prefixes.add(node.prefix);
		for (const attribute of attributesOf(node)) if (attribute.prefix) prefixes.add(attribute.prefix);
	}
	for (const node of walk(root)) {
		for (const attribute of attributesOf(node)) {
			if (attribute.prefix === "xmlns" && !prefixes.has(attribute.localName)) node.removeAttributeNode(attribute);
		}
	}

	if (makeResponsive) {
		const width = Number.parseFloat(root.getAttribute("width") ?? "");
		const height = Number.parseFloat(root.getAttribute("height") ?? "");
		const absolute = !/%/.test(`${root.getAttribute("width")}${root.getAttribute("height")}`);
		if (!root.getAttribute("viewBox") && width > 0 && height > 0 && absolute) root.setAttribute("viewBox", `0 0 ${width} ${height}`);
		if (root.getAttribute("viewBox")) {
			root.removeAttribute("width");
			root.removeAttribute("height");
		} else notes.push("Width and height were kept: without a viewBox the picture would not scale.");
	}

	const external = [...walk(root)].filter((node) =>
		attributesOf(node).some(({ localName, value }) => localName === "href" && node.localName !== "a" && /^\s*(?:https?:)?\/\//i.test(value)),
	).length;
	if (external > 0) notes.push(`${external} linked file${external === 1 ? "" : "s"} on another server: browsers do not load these when the SVG is used in an <img> tag.`);

	return { removed: Object.entries(counts).map(([label, amount]) => `${label} (${amount})`), notes };
}
