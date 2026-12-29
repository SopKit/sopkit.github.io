/**
 * Font stacks made only of fonts that come with Windows, macOS, iOS, Android or common Linux systems.
 * Grouping and order follow the Modern Font Stacks project (github.com/system-fonts/modern-font-stacks).
 */
export interface FontStack {
	id: string;
	name: string;
	css: string;
}

export const STACKS: FontStack[] = [
	{ id: "system", name: "System interface", css: "system-ui, sans-serif" },
	{ id: "neo-grotesque", name: "Neo-grotesque (Helvetica, Arial)", css: "Inter, Roboto, 'Helvetica Neue', 'Arial Nova', 'Nimbus Sans', Arial, sans-serif" },
	{ id: "humanist", name: "Humanist sans (Seravek, Calibri)", css: "Seravek, 'Gill Sans Nova', Ubuntu, Calibri, 'DejaVu Sans', source-sans-pro, sans-serif" },
	{ id: "geometric", name: "Geometric sans (Avenir, Corbel)", css: "Avenir, Montserrat, Corbel, 'URW Gothic', source-sans-pro, sans-serif" },
	{ id: "classical", name: "Classical sans (Optima, Candara)", css: "Optima, Candara, 'Noto Sans', source-sans-pro, sans-serif" },
	{ id: "industrial", name: "Industrial (Bahnschrift, DIN)", css: "Bahnschrift, 'DIN Alternate', 'Franklin Gothic Medium', 'Nimbus Sans Narrow', sans-serif-condensed, sans-serif" },
	{ id: "rounded", name: "Rounded sans", css: "ui-rounded, 'Hiragino Maru Gothic ProN', Quicksand, Comfortaa, Manjari, 'Arial Rounded MT', 'Arial Rounded MT Bold', Calibri, source-sans-pro, sans-serif" },
	{ id: "transitional", name: "Transitional serif (Charter, Cambria)", css: "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, serif" },
	{ id: "old-style", name: "Old-style serif (Iowan, Palatino)", css: "'Iowan Old Style', 'Palatino Linotype', 'URW Palladio L', P052, serif" },
	{ id: "slab", name: "Slab serif (Rockwell)", css: "Rockwell, 'Rockwell Nova', 'Roboto Slab', 'DejaVu Serif', 'Sitka Small', serif" },
	{ id: "antique", name: "Antique serif (Bookman, Georgia)", css: "Superclarendon, 'Bookman Old Style', 'URW Bookman', 'URW Bookman L', 'Georgia Pro', Georgia, serif" },
	{ id: "didone", name: "Didone serif (Didot, Bodoni)", css: "Didot, 'Bodoni MT', 'Noto Serif Display', 'URW Palladio L', P052, Sylfaen, serif" },
	{ id: "mono", name: "Code (Menlo, Consolas)", css: "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, 'DejaVu Sans Mono', monospace" },
	{ id: "typewriter", name: "Typewriter (Courier)", css: "'Nimbus Mono PS', 'Courier New', monospace" },
	{ id: "handwritten", name: "Handwritten", css: "'Segoe Print', 'Bradley Hand', Chilanka, TSCu_Comic, casual, cursive" },
];

export interface OwnFont {
	id: string;
	family: string;
	/** The @font-face rule for the exported CSS. */
	rule: string;
}

export interface Pairing {
	headingCss: string;
	headingWeight: number;
	headingSize: number;
	headingLeading: number;
	bodyCss: string;
	bodySize: number;
	bodyLeading: number;
}

const rem = (pixels: number) => `${Number((pixels / 16).toFixed(4))}rem`;

export function ownFontCss(family: string): string {
	return `"${family.replace(/[\\"]/g, "\\$&")}", sans-serif`;
}

export function pairingCss(pairing: Pairing, rules: string[] = []): string {
	return [
		...rules.flatMap((rule) => [rule, ""]),
		"body {",
		`  font-family: ${pairing.bodyCss};`,
		`  font-size: ${rem(pairing.bodySize)};`,
		`  line-height: ${pairing.bodyLeading};`,
		"}",
		"",
		"h1, h2, h3 {",
		`  font-family: ${pairing.headingCss};`,
		`  font-weight: ${pairing.headingWeight};`,
		`  line-height: ${pairing.headingLeading};`,
		"}",
		"",
		"h1 {",
		`  font-size: ${rem(pairing.headingSize)};`,
		"}",
	].join("\n");
}

const GENERIC = /^(?:serif|sans-serif|monospace|cursive|system-ui|ui-[a-z]+|casual|sans-serif-condensed)$/;

export const familiesOf = (css: string) => css.split(",").map((family) => family.trim().replace(/^['"]|['"]$/g, ""));

/** The first family of a stack that this device has, found by comparing text widths; null means its own default is used. */
export function firstInstalled(css: string): string | null {
	const context = document.createElement("canvas").getContext("2d");
	if (!context) return null;
	const width = (font: string) => {
		context.font = `72px ${font}`;
		return context.measureText("mmMwWLliI0Oq@&").width;
	};
	for (const family of familiesOf(css)) {
		if (GENERIC.test(family)) continue;
		if (["monospace", "serif", "sans-serif"].some((fallback) => width(`"${family}", ${fallback}`) !== width(fallback))) return family;
	}
	return null;
}
