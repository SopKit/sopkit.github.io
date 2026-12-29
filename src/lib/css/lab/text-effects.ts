import { block, contrast, escapeHtml, mix, num, px, ratio, rgba, round, rows, rule, sheet, str, type LabDefinition, type LabNote, type LabValues, type Row } from "./core";

export interface Stop {
	color: string;
	at: number;
}

/** Colour of the gradient at a position from 0 to 100, mixed like browsers mix sRGB hex colours. */
export function colorAt(stops: Stop[], position: number) {
	if (position <= stops[0].at) return stops[0].color;
	for (let index = 1; index < stops.length; index++) {
		const [from, to] = [stops[index - 1], stops[index]];
		if (position <= to.at) return to.at === from.at ? to.color : mix(from.color, to.color, (position - from.at) / (to.at - from.at));
	}
	return stops[stops.length - 1].color;
}

export function lowestContrast(stops: Stop[], background: string) {
	let lowest = { ratio: Number.POSITIVE_INFINITY, at: 0 };
	for (let at = 0; at <= 100; at++) {
		const value = contrast(colorAt(stops, at), background);
		if (value < lowest.ratio) lowest = { ratio: value, at };
	}
	return lowest;
}

/** Stops in the order the browser will use them. A stop placed before an earlier one would be moved up without notice. */
export const readStops = (values: LabValues): Stop[] =>
	rows(values, "stops")
		.map((row) => ({ color: String(row.color), at: Number(row.at) }))
		.sort((a, b) => a.at - b.at);

const demoText = (values: LabValues) => escapeHtml(str(values, "sample").trim() || "Your headline");

export const gradientText: LabDefinition = {
	id: "css-gradient-text-generator",
	title: "Gradient text",
	wide: true,
	fields: [
		{ kind: "text", name: "sample", label: "Text", maxLength: 120 },
		{ kind: "range", name: "angle", label: "Angle", min: 0, max: 360, unit: "°" },
		{
			kind: "list",
			name: "stops",
			label: "Colours along the gradient",
			item: "Colour",
			min: 2,
			max: 12,
			columns: [
				{ kind: "color", name: "color", label: "Colour" },
				{ kind: "range", name: "at", label: "Position", min: 0, max: 100, unit: "%" },
			],
			next: (current) => {
				const stops = current.map((row) => ({ color: String(row.color), at: Number(row.at) })).sort((a, b) => a.at - b.at);
				return { color: colorAt(stops, 50), at: 50 };
			},
		},
		{ kind: "color", name: "fallback", label: "Fallback colour" },
		{ kind: "range", name: "size", label: "Text size", min: 16, max: 96, unit: "px", group: "preview" },
		{ kind: "color", name: "page", label: "Page colour", group: "preview" },
	],
	defaults: {
		sample: "Gradient headline",
		angle: 90,
		stops: [
			{ color: "#7147c6", at: 0 },
			{ color: "#b7417b", at: 58 },
			{ color: "#a4402d", at: 100 },
		],
		fallback: "#3e2867",
		size: 56,
		page: "#fff8ef",
	},
	presets: [
		{ name: "Berry", values: {} },
		{ name: "Ocean", values: { stops: [{ color: "#0369a1", at: 0 }, { color: "#0f766e", at: 100 }], fallback: "#0c4a6e", page: "#ffffff" } },
		{ name: "Sunset", values: { stops: [{ color: "#c2410c", at: 0 }, { color: "#be123c", at: 50 }, { color: "#7e22ce", at: 100 }], fallback: "#9f1239", page: "#ffffff" } },
		{ name: "Neon on dark", values: { stops: [{ color: "#22d3ee", at: 0 }, { color: "#a78bfa", at: 50 }, { color: "#f472b6", at: 100 }], fallback: "#e9d5ff", page: "#0b1020" } },
		{ name: "Hard split", values: { stops: [{ color: "#1d4ed8", at: 0 }, { color: "#1d4ed8", at: 50 }, { color: "#b91c1c", at: 50 }, { color: "#b91c1c", at: 100 }], fallback: "#1d4ed8", page: "#ffffff" } },
	],
	build(values) {
		const stops = readStops(values);
		const [fallback, page] = [str(values, "fallback"), str(values, "page")];
		const css = sheet(
			rule(".gradient-text", { display: "inline-block", color: fallback }),
			block(
				"@supports (background-clip: text) or (-webkit-background-clip: text)",
				rule(".gradient-text", {
					"background-image": `linear-gradient(${round(num(values, "angle"))}deg, ${stops.map(({ color, at }) => `${color} ${round(at)}%`).join(", ")})`,
					"-webkit-background-clip": "text",
					"background-clip": "text",
					color: "transparent",
				}),
			),
			`/* Printers leave out backgrounds, which would leave invisible text */\n${block("@media print", rule(".gradient-text", { "background-image": "none", color: fallback }))}`,
		);
		const lowest = lowestContrast(stops, page);
		const solid = contrast(fallback, page);
		const notes: LabNote[] = [
			{
				tone: lowest.ratio >= 4.5 ? "ok" : lowest.ratio >= 3 ? "info" : "warn",
				text: `Lowest contrast along the gradient: ${ratio(lowest.ratio)} at ${lowest.at}%. ${lowest.ratio >= 4.5 ? "It passes WCAG AA at any size." : lowest.ratio >= 3 ? "WCAG AA allows this only for large text: 24px, or 18.66px bold." : "WCAG AA asks for 3:1 for large text and 4.5:1 for the rest."}`,
			},
			{ tone: solid >= 4.5 ? "ok" : "warn", text: `The fallback colour has ${ratio(solid)}. It is used in print and where background-clip: text is missing.` },
		];
		const text = demoText(values);
		return {
			css,
			html: `<h2 class="gradient-text">${text}</h2>`,
			markup: `<h2 class="gradient-text">${text}</h2>`,
			stage: sheet(
				rule(".stage", { background: page }),
				rule(".demo", { "max-width": "100%", "font-family": "system-ui, sans-serif", "text-align": "center", "overflow-wrap": "anywhere" }),
				rule(".demo h2", { margin: 0, "font-size": `min(${px(num(values, "size"))}, 13vw)`, "font-weight": 800, "line-height": 1.2 }),
			),
			notes,
		};
	},
};

const layer = (x: number, y: number, blur: number, color: string, opacity = 100): Row => ({ x, y, blur, color, opacity });

const shadowColor = (color: string, opacity: number) => (opacity >= 100 ? color : rgba(color, opacity));

export function layersValue(layers: Row[]) {
	return layers.map(({ x, y, blur, color, opacity }) => `${px(Number(x))} ${px(Number(y))} ${px(Number(blur))} ${shadowColor(String(color), Number(opacity))}`).join(",\n    ");
}

/** Solid letters with a thickness: one copy of the text for every pixel of depth. */
export function stackValue(depth: number, color: string, to: "right" | "left") {
	return Array.from({ length: depth }, (_, index) => `${px((index + 1) * (to === "left" ? -1 : 1))} ${px(index + 1)} 0 ${color}`).join(",\n    ");
}

export const textShadow: LabDefinition = {
	id: "text-shadow-generator",
	title: "Text shadow",
	wide: true,
	fields: [
		{ kind: "text", name: "sample", label: "Text", maxLength: 100 },
		{
			kind: "choice",
			name: "mode",
			label: "Kind of shadow",
			options: [
				{ value: "layers", label: "Layers you set yourself" },
				{ value: "stack", label: "3D letters" },
			],
		},
		{
			kind: "list",
			name: "layers",
			label: "Shadow layers, first one on top",
			item: "Layer",
			min: 1,
			max: 12,
			when: (values) => values.mode !== "stack",
			columns: [
				{ kind: "range", name: "x", label: "Right", min: -60, max: 60, unit: "px" },
				{ kind: "range", name: "y", label: "Down", min: -60, max: 60, unit: "px" },
				{ kind: "range", name: "blur", label: "Blur", min: 0, max: 80, unit: "px" },
				{ kind: "range", name: "opacity", label: "Opacity", min: 0, max: 100, unit: "%" },
				{ kind: "color", name: "color", label: "Colour" },
			],
			next: () => layer(0, 4, 12, "#000000", 30),
		},
		{ kind: "range", name: "depth", label: "Depth", min: 1, max: 24, unit: "px", when: (values) => values.mode === "stack" },
		{ kind: "color", name: "side", label: "Colour of the side", when: (values) => values.mode === "stack" },
		{
			kind: "choice",
			name: "to",
			label: "Side goes",
			when: (values) => values.mode === "stack",
			options: [
				{ value: "right", label: "Down and right" },
				{ value: "left", label: "Down and left" },
			],
		},
		{ kind: "color", name: "color", label: "Text colour" },
		{ kind: "range", name: "size", label: "Text size", min: 16, max: 96, unit: "px", group: "preview" },
		{ kind: "color", name: "page", label: "Page colour", group: "preview" },
	],
	defaults: {
		sample: "Text shadow",
		mode: "layers",
		layers: [layer(2, 3, 0, "#e35b78"), layer(6, 7, 9, "#23265b", 33)],
		depth: 6,
		side: "#e35b78",
		to: "right",
		color: "#151228",
		size: 64,
		page: "#fff5db",
	},
	presets: [
		{ name: "Two layers", values: {} },
		{ name: "Soft lift", values: { layers: [layer(0, 2, 4, "#000000", 25)], color: "#1f2937", page: "#ffffff" } },
		{ name: "Hard offset", values: { layers: [layer(5, 5, 0, "#facc15")], color: "#111111", page: "#ffffff" } },
		{ name: "3D letters", values: { mode: "stack", depth: 8, side: "#9f1239", color: "#fb7185", page: "#fff1f2" } },
		{ name: "Neon", values: { layers: [layer(0, 0, 4, "#ffffff", 80), layer(0, 0, 12, "#22d3ee"), layer(0, 0, 32, "#0891b2")], color: "#ecfeff", page: "#0b1020" } },
		{
			name: "Outline",
			values: { layers: [layer(1, 1, 0, "#111111"), layer(-1, 1, 0, "#111111"), layer(1, -1, 0, "#111111"), layer(-1, -1, 0, "#111111")], color: "#ffffff", page: "#93c5fd" },
		},
	],
	build(values) {
		const [color, page] = [str(values, "color"), str(values, "page")];
		const stack = values.mode === "stack";
		const value = stack ? stackValue(num(values, "depth"), str(values, "side"), values.to === "left" ? "left" : "right") : layersValue(rows(values, "layers"));
		const css = rule(".headline", { color, "text-shadow": value });
		const own = contrast(color, page);
		const notes: LabNote[] = [
			{
				tone: own >= 4.5 ? "ok" : own >= 3 ? "info" : "warn",
				text: `The letters alone have ${ratio(own)} against the page. ${own >= 4.5 ? "They stay readable without the shadow." : own >= 3 ? "That is enough for large text only." : "Without the shadow they are hard to read, so do not rely on it for small text."}`,
			},
		];
		if (stack) notes.push({ tone: "info", text: `${num(values, "depth")} shadows, one for each pixel of depth. That is fine for a heading and slow for long text or animation.` });
		const text = demoText(values);
		return {
			css,
			html: `<h2 class="headline">${text}</h2>`,
			markup: `<h2 class="headline">${text}</h2>`,
			stage: sheet(
				rule(".stage", { background: page }),
				rule(".demo", { "max-width": "100%", "font-family": "system-ui, sans-serif", "text-align": "center", "overflow-wrap": "anywhere" }),
				rule(".demo h2", { margin: 0, "font-size": `min(${px(num(values, "size"))}, 13vw)`, "font-weight": 800, "line-height": 1.2 }),
			),
			notes,
		};
	},
};

const FILTERS: { name: string; label: string; css: string; min: number; max: number; neutral: number; unit: string; out: string }[] = [
	{ name: "blur", label: "Blur", css: "blur", min: 0, max: 50, neutral: 0, unit: "px", out: "px" },
	{ name: "brightness", label: "Brightness", css: "brightness", min: 0, max: 300, neutral: 100, unit: "%", out: "%" },
	{ name: "contrast", label: "Contrast", css: "contrast", min: 0, max: 300, neutral: 100, unit: "%", out: "%" },
	{ name: "saturate", label: "Saturation", css: "saturate", min: 0, max: 400, neutral: 100, unit: "%", out: "%" },
	{ name: "hue", label: "Hue rotation", css: "hue-rotate", min: -180, max: 180, neutral: 0, unit: "°", out: "deg" },
	{ name: "grayscale", label: "Grayscale", css: "grayscale", min: 0, max: 100, neutral: 0, unit: "%", out: "%" },
	{ name: "sepia", label: "Sepia", css: "sepia", min: 0, max: 100, neutral: 0, unit: "%", out: "%" },
	{ name: "invert", label: "Invert", css: "invert", min: 0, max: 100, neutral: 0, unit: "%", out: "%" },
	{ name: "opacity", label: "Opacity", css: "opacity", min: 0, max: 100, neutral: 100, unit: "%", out: "%" },
];

const neutralFilters = Object.fromEntries(FILTERS.map(({ name, neutral }) => [name, neutral]));

export function filterValue(values: LabValues) {
	return (
		FILTERS.filter(({ name, neutral }) => num(values, name) !== neutral)
			.map(({ name, css, out }) => `${css}(${num(values, name) === 0 ? (out === "%" ? "0%" : `0${out}`) : `${round(num(values, name))}${out}`})`)
			.join(" ") || "none"
	);
}

export const filters: LabDefinition = {
	id: "css-filter-generator",
	title: "CSS filter",
	takesPicture: true,
	fields: FILTERS.map(({ name, label, min, max, unit }) => ({ kind: "range" as const, name, label, min, max, unit })),
	defaults: { ...neutralFilters, brightness: 108, contrast: 112, saturate: 130, hue: 24 },
	presets: [
		{ name: "No filter", values: neutralFilters },
		{ name: "Black and white", values: { ...neutralFilters, grayscale: 100, contrast: 115 } },
		{ name: "Old photo", values: { ...neutralFilters, sepia: 60, contrast: 90, brightness: 108, saturate: 90 } },
		{ name: "Faded", values: { ...neutralFilters, contrast: 78, brightness: 112, saturate: 75 } },
		{ name: "Punchy", values: { ...neutralFilters, contrast: 125, saturate: 160 } },
		{ name: "Negative", values: { ...neutralFilters, invert: 100 } },
		{ name: "Out of focus", values: { ...neutralFilters, blur: 6 } },
	],
	build(values, picture) {
		const value = filterValue(values);
		const css = rule(".filtered", { filter: value });
		const art = (className: string) => (picture ? `<img class="${className}" src="${escapeHtml(picture)}" alt="">` : `<div class="${className}"></div>`);
		const notes: LabNote[] = [];
		if (value === "none") notes.push({ tone: "info", text: "Every slider is at its neutral value, so the filter does nothing." });
		else if (value.split(" ").length > 1) notes.push({ tone: "info", text: "The functions run from left to right, each on the result of the one before. The same functions in another order can give another picture." });
		if (num(values, "blur") > 0) notes.push({ tone: "info", text: "Blur spreads past the edges of the element. Put overflow: hidden on its parent for a clean edge." });
		if (num(values, "brightness") === 0) notes.push({ tone: "warn", text: "At 0% brightness everything is black, whatever the other sliders say." });
		return {
			css,
			html: `<figure>${art("plain")}<figcaption>Original</figcaption></figure>\n<figure>${art("filtered")}<figcaption>Filtered</figcaption></figure>`,
			stage: sheet(
				rule(".demo", { display: "flex", "flex-wrap": "wrap", "justify-content": "center", gap: "20px" }),
				rule("figure", { margin: 0, "text-align": "center", font: "600 14px/1.8 system-ui, sans-serif", color: "#1f2937" }),
				rule("figure > div", {
					width: "220px",
					height: "150px",
					"max-width": "100%",
					background:
						"radial-gradient(circle at 70% 28%, #ffec9e 0 11%, transparent 11.4%), linear-gradient(200deg, transparent 0 58%, #1f6f5c 58.4%), linear-gradient(160deg, transparent 0 52%, #3f9c8b 52.4%), linear-gradient(#5aa9e6, #f7c59f)",
				}),
				rule("figure > img", { display: "block", "max-width": "min(100%, 260px)", "max-height": "220px" }),
			),
			notes,
		};
	},
};
