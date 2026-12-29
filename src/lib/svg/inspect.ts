/** Reads an SVG without drawing or running it: size, contents, colours, and everything in it that is active or loads from elsewhere. */

const SVG_NS = "http://www.w3.org/2000/svg";
const XLINK_NS = "http://www.w3.org/1999/xlink";

export interface SvgReport {
	/** Size the browser gives the picture when nothing else sets one. */
	width: number;
	height: number;
	sizeFrom: "width and height" | "viewBox" | "browser default";
	widthAttribute: string | null;
	heightAttribute: string | null;
	viewBox: string | null;
	title: string;
	elements: [name: string, count: number][];
	total: number;
	colors: string[];
	/** Things a page would run or load if this SVG were pasted into its HTML. */
	risks: string[];
	notes: string[];
}

export interface OpenedSvg {
	root: Element;
	/** The code to draw: the original, with a missing xmlns added. */
	source: string;
	fixes: string[];
}

export function openSvg(text: string): OpenedSvg {
	const fixes: string[] = [];
	let source = text.trim();
	if (!source) throw new Error("Paste SVG code or open a file.");
	const start = source.search(/<svg[\s>]/i);
	if (start < 0) throw new Error("There is no <svg> element in this text.");
	const tag = source.slice(start).match(/^<svg[^>]*>/i)?.[0] ?? "";
	if (tag && !/\sxmlns\s*=/.test(tag)) {
		source = `${source.slice(0, start)}<svg xmlns="${SVG_NS}"${source.slice(start + 4)}`;
		fixes.push("The code had no xmlns, so it would not open as a file. It was added.");
	}
	if (/\sxlink:/.test(source) && !/xmlns:xlink\s*=/.test(source)) {
		source = source.replace(/<svg/i, `<svg xmlns:xlink="${XLINK_NS}"`);
		fixes.push("The code used xlink: without declaring it. The declaration was added.");
	}
	const parsed = new DOMParser().parseFromString(source, "image/svg+xml");
	const problem = parsed.querySelector("parsererror");
	if (problem) {
		const line = problem.textContent?.match(/line (\d+)/i)?.[1];
		throw new Error(`This is not valid SVG${line ? `. The first problem is on line ${line}` : ""}. Look for a tag that is not closed, an attribute without quotation marks or a lone & sign.`);
	}
	if (parsed.documentElement.localName !== "svg") throw new Error("The outermost element is not <svg>.");
	return { root: parsed.documentElement, source, fixes };
}

const pixels = (value: string | null) => {
	const match = value?.trim().match(/^([\d.]+)(px|pt|pc|mm|cm|in)?$/i);
	if (!match) return null;
	return Number(match[1]) * ({ pt: 4 / 3, pc: 16, mm: 96 / 25.4, cm: 96 / 2.54, in: 96 } as Record<string, number>)[(match[2] ?? "").toLowerCase()] || Number(match[1]);
};

const isOutside = (address: string) => address !== "" && !/^(?:#|data:)/i.test(address);
const linksIn = (css: string) => [...css.matchAll(/url\(\s*['"]?([^'")]+)/gi)].map((match) => match[1].trim());

export function inspectSvg(root: Element): SvgReport {
	const all = [root, ...root.querySelectorAll("*")];
	const counts = new Map<string, number>();
	const colors = new Map<string, number>();
	const risks = new Set<string>();
	const notes: string[] = [];
	const outside = new Set<string>();
	const handlers = new Set<string>();
	const addColors = (css: string) => {
		for (const match of css.matchAll(/(?:^|[;{\s])(?:fill|stroke|stop-color|flood-color|color)\s*:\s*([^;}!]+)/gi)) addColor(match[1]);
	};
	const addColor = (value: string) => {
		const color = value.trim().toLowerCase();
		if (!color || /^(?:none|inherit|currentcolor|transparent|context-|url\(|var\()/.test(color)) return;
		colors.set(color, (colors.get(color) ?? 0) + 1);
	};

	for (const element of all) {
		counts.set(element.localName, (counts.get(element.localName) ?? 0) + 1);
		if (element.localName === "script") risks.add("Contains a script.");
		if (element.localName === "foreignObject") risks.add("Contains HTML inside a foreignObject.");
		if (element.localName === "style") {
			const css = element.textContent ?? "";
			addColors(css);
			for (const link of linksIn(css)) if (isOutside(link)) outside.add(link);
			if (/@import/i.test(css)) risks.add("Its style sheet imports another one from the web.");
		}
		for (const { localName, value } of element.attributes) {
			const name = localName.toLowerCase();
			if (/^on[a-z]/.test(name)) handlers.add(name);
			else if (name === "href" || name === "src") {
				if (/^\s*javascript:/i.test(value)) risks.add("Has a link that runs JavaScript.");
				else if (element.localName !== "a" && isOutside(value.trim())) outside.add(value.trim());
			} else if (["fill", "stroke", "stop-color", "flood-color", "color"].includes(name)) addColor(value);
			else if (name === "style") addColors(value);
			if (/url\(/i.test(value)) for (const link of linksIn(value)) if (isOutside(link)) outside.add(link);
		}
	}
	if (handlers.size > 0) risks.add(`Has event code: ${[...handlers].join(", ")}.`);
	if (outside.size > 0) risks.add(`Loads from outside the file: ${[...outside].slice(0, 5).map((link) => (link.length > 60 ? `${link.slice(0, 60)}…` : link)).join(", ")}.`);

	const widthAttribute = root.getAttribute("width");
	const heightAttribute = root.getAttribute("height");
	const viewBox = root.getAttribute("viewBox");
	const box = viewBox?.trim().split(/[\s,]+/).map(Number);
	const hasBox = box?.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0;
	const [width, height] = [pixels(widthAttribute), pixels(heightAttribute)];
	const ratio = hasBox && box ? box[2] / box[3] : 2;
	let size: [number, number, SvgReport["sizeFrom"]];
	if (width && height) size = [width, height, "width and height"];
	else if (width) size = [width, width / ratio, "width and height"];
	else if (height) size = [height * ratio, height, "width and height"];
	else if (hasBox && box) size = [box[2], box[3], "viewBox"];
	else size = [300, 150, "browser default"];
	if (!hasBox) notes.push("No viewBox: the drawing keeps its size when the picture is made larger or smaller, so parts can be cut off.");
	if (root.querySelector("text")) notes.push("Contains live text. It is drawn with a font of the device, so it can look different elsewhere. Convert text to paths before you share it.");
	if (root.querySelector("image")) notes.push("Contains a pixel image, which gets blurry when enlarged.");

	return {
		width: size[0],
		height: size[1],
		sizeFrom: size[2],
		widthAttribute,
		heightAttribute,
		viewBox,
		title: root.querySelector(":scope > title")?.textContent?.trim() ?? "",
		elements: [...counts].sort((a, b) => b[1] - a[1]),
		total: all.length,
		colors: [...colors].sort((a, b) => b[1] - a[1]).map(([color]) => color),
		risks: [...risks],
		notes,
	};
}

/** The same picture without scripts, event code, embedded HTML and addresses outside the file. Style sheets stay. */
export function cleanSvg(root: Element): string {
	const copy = root.cloneNode(true) as Element;
	for (const element of copy.querySelectorAll("script, foreignObject")) element.remove();
	for (const element of [copy, ...copy.querySelectorAll("*")]) {
		if (element.localName === "style") element.textContent = (element.textContent ?? "").replace(/@import[^;]*;?/gi, "").replace(/url\(\s*['"]?(?!#|data:)[^)]*\)/gi, "none");
		for (const attribute of [...element.attributes]) {
			const name = attribute.localName.toLowerCase();
			const value = attribute.value.trim();
			const isLink = name === "href" || name === "src";
			if (/^on[a-z]/.test(name) || (isLink && (/^javascript:/i.test(value) || (element.localName !== "a" && isOutside(value))))) element.removeAttributeNode(attribute);
			else if (/url\(/i.test(value)) attribute.value = value.replace(/url\(\s*['"]?(?!#|data:)[^)]*\)/gi, "none");
		}
	}
	return new XMLSerializer().serializeToString(copy);
}
