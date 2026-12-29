/**
 * A small CSS reader for the few properties that change meaning on paper:
 * italics, bold, alignment, hidden text, page breaks, indents and image widths.
 * It understands type, class, id, descendant and child selectors. @import and
 * url() are ignored, so a stylesheet can never make the page load anything.
 */
import { attr, ELEMENT, localName } from "./dom";

export type StyleProps = Record<string, string>;

interface Compound {
	tag: string;
	id: string;
	classes: string[];
	/** True when the next compound to the left must be the direct parent. */
	child: boolean;
}

interface Rule {
	/** Right-most compound first. */
	chain: Compound[];
	props: StyleProps;
	weight: number;
}

const WANTED = new Set([
	"font-style",
	"font-weight",
	"font-family",
	"text-align",
	"text-indent",
	"text-transform",
	"display",
	"float",
	"visibility",
	"white-space",
	"vertical-align",
	"width",
	"list-style-type",
	"list-style",
	"page-break-before",
	"page-break-after",
	"break-before",
	"break-after",
]);

export function parseDeclarations(text: string): StyleProps {
	const props: StyleProps = {};
	for (const part of text.split(";")) {
		const at = part.indexOf(":");
		if (at < 0) continue;
		const name = part.slice(0, at).trim().toLowerCase();
		if (WANTED.has(name)) props[name] = part.slice(at + 1).replace(/!important/i, "").trim().toLowerCase();
	}
	return props;
}

function parseCompound(text: string, child: boolean): Compound | null {
	// Attribute selectors and pseudo-classes describe states or cases not handled here.
	if (/[[\]:*+~]/.test(text.replace(/^\*/, ""))) return null;
	const tag = /^[a-z][\w-]*/i.exec(text)?.[0].toLowerCase() ?? "";
	const id = /#([\w-]+)/.exec(text)?.[1] ?? "";
	const classes = [...text.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
	if (!tag && !id && classes.length === 0 && text !== "*") return null;
	return { tag, id, classes, child };
}

function parseSelector(text: string): Compound[] | null {
	const tokens = text.trim().replace(/\s*>\s*/g, " > ").split(/\s+/);
	const chain: Compound[] = [];
	let child = false;
	for (const token of tokens) {
		if (token === ">") {
			child = true;
			continue;
		}
		const compound = parseCompound(token, child);
		if (!compound) return null;
		chain.unshift(compound);
		child = false;
	}
	return chain.length > 0 && chain.length <= 6 ? chain : null;
}

export class StyleSheet {
	private readonly byKey = new Map<string, Rule[]>();
	private order = 0;

	add(source: string): void {
		const css = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/<!--|-->/g, "");
		let at = 0;
		while (at < css.length) {
			const open = css.indexOf("{", at);
			if (open < 0) return;
			const prelude = css.slice(at, open).split(";").pop().trim();
			if (prelude.startsWith("@")) {
				// Skip the whole block: @media, @font-face, @page and the like.
				let depth = 1;
				let i = open + 1;
				for (; i < css.length && depth > 0; i++) {
					if (css[i] === "{") depth++;
					else if (css[i] === "}") depth--;
				}
				at = i;
				continue;
			}
			const close = css.indexOf("}", open);
			if (close < 0) return;
			const props = parseDeclarations(css.slice(open + 1, close));
			if (Object.keys(props).length > 0 && this.order < 20_000) {
				for (const selector of prelude.split(",")) {
					const chain = parseSelector(selector);
					if (chain) this.insert(chain, props);
				}
			}
			at = close + 1;
		}
	}

	private insert(chain: Compound[], props: StyleProps): void {
		let ids = 0;
		let classes = 0;
		let tags = 0;
		for (const c of chain) {
			if (c.id) ids++;
			classes += c.classes.length;
			if (c.tag) tags++;
		}
		const last = chain[0];
		const key = last.id ? `#${last.id}` : last.classes.length ? `.${last.classes[0]}` : last.tag || "*";
		const rule: Rule = { chain, props, weight: ids * 1e10 + classes * 1e8 + tags * 1e6 + this.order++ };
		const list = this.byKey.get(key);
		if (list) list.push(rule);
		else this.byKey.set(key, [rule]);
	}

	/** Declared values for one element: stylesheet rules by specificity, then its style attribute. */
	propsFor(el: Element): StyleProps {
		const found: Rule[] = [];
		const collect = (key: string) => {
			for (const rule of this.byKey.get(key) ?? []) if (matches(el, rule.chain)) found.push(rule);
		};
		if (this.byKey.size > 0) {
			collect("*");
			collect(localName(el));
			for (const name of classesOf(el)) collect(`.${name}`);
			const id = attr(el, "id");
			if (id) collect(`#${id}`);
		}
		const props: StyleProps = {};
		found.sort((a, b) => a.weight - b.weight);
		for (const rule of found) Object.assign(props, rule.props);
		const inline = el.getAttribute("style");
		if (inline) Object.assign(props, parseDeclarations(inline));
		return props;
	}
}

function classesOf(el: Element): string[] {
	return (el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);
}

function matchesCompound(el: Element, c: Compound): boolean {
	if (c.tag && localName(el) !== c.tag) return false;
	if (c.id && el.getAttribute("id") !== c.id) return false;
	if (c.classes.length > 0) {
		const own = classesOf(el);
		if (!c.classes.every((name) => own.includes(name))) return false;
	}
	return true;
}

function matches(el: Element, chain: Compound[]): boolean {
	if (!matchesCompound(el, chain[0])) return false;
	let current: Node | null = el;
	for (let i = 1; i < chain.length; i++) {
		const direct = chain[i - 1].child;
		current = current.parentNode;
		while (current && current.nodeType === ELEMENT && !matchesCompound(current as Element, chain[i])) {
			if (direct) return false;
			current = current.parentNode;
		}
		if (!current || current.nodeType !== ELEMENT) return false;
	}
	return true;
}
