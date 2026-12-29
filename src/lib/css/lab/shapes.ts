import { block, num, px, readableOn, round, rule, sheet, str, svgUrl, type LabDefinition, type LabImage, type LabNote, type LabValues } from "./core";

export interface BlobSplits {
	top: number;
	right: number;
	bottom: number;
	left: number;
}

/**
 * Eight radii from four numbers. Each number says where the two curves of one
 * side meet, so the radii of every side add up to exactly 100% and no side has
 * a straight piece.
 */
export function blobRadius({ top, right, bottom, left }: BlobSplits) {
	const list = (values: number[]) => values.map((value) => `${round(value)}%`).join(" ");
	return `${list([top, 100 - top, 100 - bottom, bottom])} / ${list([left, right, 100 - right, 100 - left])}`;
}

export const blob: LabDefinition = {
	id: "css-blob-generator",
	title: "CSS blob",
	fields: [
		{ kind: "range", name: "top", label: "Top split", min: 0, max: 100, unit: "%" },
		{ kind: "range", name: "right", label: "Right split", min: 0, max: 100, unit: "%" },
		{ kind: "range", name: "bottom", label: "Bottom split", min: 0, max: 100, unit: "%" },
		{ kind: "range", name: "left", label: "Left split", min: 0, max: 100, unit: "%" },
		{ kind: "color", name: "from", label: "First colour" },
		{ kind: "color", name: "to", label: "Second colour" },
		{ kind: "range", name: "size", label: "Width", min: 40, max: 600, step: 10, unit: "px" },
		{ kind: "toggle", name: "morph", label: "Slow morphing" },
		{ kind: "color", name: "page", label: "Page colour", group: "preview" },
	],
	defaults: { top: 68, right: 64, bottom: 42, left: 38, from: "#ff84ae", to: "#8b5cf6", size: 220, morph: false, page: "#f2effa" },
	presets: [
		{ name: "Pebble", values: {} },
		{ name: "Egg", values: { top: 50, bottom: 50, left: 62, right: 62, from: "#fcd34d", to: "#fb923c" } },
		{ name: "Drop", values: { top: 0, bottom: 45, left: 0, right: 55, from: "#38bdf8", to: "#2563eb" } },
		{ name: "Lopsided", values: { top: 30, bottom: 25, left: 60, right: 35, from: "#6ee7b7", to: "#059669" } },
		{ name: "Morphing", values: { morph: true } },
	],
	shuffle: {
		label: "Random shape",
		run: (random) => Object.fromEntries(["top", "right", "bottom", "left"].map((side) => [side, 25 + Math.round(random() * 50)])),
	},
	build(values) {
		const [top, right, bottom, left, size] = ["top", "right", "bottom", "left", "size"].map((name) => num(values, name));
		const [from, to] = [str(values, "from"), str(values, "to")];
		const morph = values.morph === true;
		const css = sheet(
			rule(".blob", {
				width: px(size),
				"max-width": "100%",
				"aspect-ratio": 1,
				background: from === to ? from : `linear-gradient(135deg, ${from}, ${to})`,
				"border-radius": blobRadius({ top, right, bottom, left }),
			}),
			// Halfway, every split sits on the other side of the middle. The shape returns to its start on its own.
			morph && block("@keyframes blob-morph", rule("50%", { "border-radius": blobRadius({ top: 100 - top, right: 100 - right, bottom: 100 - bottom, left: 100 - left }) })),
			morph && block("@media (prefers-reduced-motion: no-preference)", rule(".blob", { animation: "blob-morph 8s ease-in-out infinite" })),
		);
		const pointed = [
			[top, left],
			[100 - top, right],
			[100 - bottom, 100 - right],
			[bottom, 100 - left],
		].filter(([h, v]) => h === 0 || v === 0).length;
		const notes: LabNote[] = [
			pointed > 0
				? { tone: "info", text: `A split at 0% or 100% leaves ${pointed === 1 ? "one sharp corner" : `${pointed} sharp corners`}. Keep all four between 1% and 99% for a round outline.` }
				: { tone: "ok", text: "All eight radii are above zero and each side adds up to 100%, so the outline is round everywhere." },
		];
		if (top === bottom && left === right && top === 50 && left === 50) notes.push({ tone: "info", text: "Four splits at 50% make a plain circle." });
		if (morph) notes.push({ tone: "info", text: "People who ask their system for less motion see the still shape." });
		return { css, html: '<div class="blob"></div>', markup: '<div class="blob"></div>', stage: rule(".stage", { background: str(values, "page") }), notes };
	},
};

export interface NoiseSettings {
	type: string;
	frequency: number;
	octaves: number;
	seed: number;
	/** 0 to 100. */
	strength: number;
	gray: boolean;
	/** Side of the repeating square in px. */
	tile: number;
}

/**
 * One seamless square of noise. The filter area must be the tile itself: with
 * the default area, 10% larger on each side, stitchTiles joins the wrong edges
 * and the repeats show as a grid of seams.
 */
export function noiseFilter(settings: NoiseSettings, id = "n") {
	const { type, frequency, octaves, seed, gray } = settings;
	return (
		`<filter id="${id}" x="0" y="0" width="100%" height="100%">` +
		`<feTurbulence type="${type}" baseFrequency="${round(frequency)}" numOctaves="${octaves}" seed="${seed}" stitchTiles="stitch"/>` +
		(gray ? '<feColorMatrix type="saturate" values="0"/>' : "") +
		"</filter>"
	);
}

export function noiseSvg(settings: NoiseSettings) {
	const { tile, strength } = settings;
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" width="${tile}" height="${tile}">${noiseFilter(settings)}` +
		`<rect width="100%" height="100%" filter="url(#n)" opacity="${round(strength / 100)}"/></svg>`
	);
}

const noiseSettings = (values: LabValues): NoiseSettings => ({
	type: str(values, "type"),
	frequency: num(values, "frequency"),
	octaves: num(values, "octaves"),
	seed: num(values, "seed"),
	strength: num(values, "strength"),
	gray: values.gray === true,
	tile: num(values, "tile"),
});

export const noise: LabDefinition = {
	id: "css-noise-generator",
	title: "CSS noise",
	fields: [
		{
			kind: "choice",
			name: "type",
			label: "Kind",
			options: [
				{ value: "fractalNoise", label: "Grain" },
				{ value: "turbulence", label: "Veins, like marble" },
			],
		},
		{ kind: "range", name: "strength", label: "Strength", min: 0, max: 100, unit: "%" },
		{ kind: "range", name: "frequency", label: "Frequency (higher is finer)", min: 0.01, max: 1.5, step: 0.01 },
		{ kind: "range", name: "octaves", label: "Detail (octaves)", min: 1, max: 6 },
		{ kind: "range", name: "tile", label: "Tile size", min: 64, max: 512, step: 4, unit: "px" },
		{ kind: "range", name: "seed", label: "Seed", min: 0, max: 999 },
		{ kind: "toggle", name: "gray", label: "Grey noise, no colour specks" },
		{
			kind: "choice",
			name: "use",
			label: "Put the noise",
			options: [
				{ value: "background", label: "In the background" },
				{ value: "overlay", label: "On top of everything" },
			],
		},
		{
			kind: "choice",
			name: "blend",
			label: "Blend with what is below",
			when: (values) => values.use === "overlay",
			options: ["normal", "overlay", "soft-light", "multiply", "screen"].map((value) => ({ value, label: value })),
		},
		{ kind: "color", name: "color", label: "Background colour" },
	],
	defaults: { type: "fractalNoise", strength: 35, frequency: 0.8, octaves: 3, tile: 200, seed: 7, gray: true, use: "background", blend: "overlay", color: "#4f46e5" },
	presets: [
		{ name: "Film grain", values: {} },
		{ name: "Paper", values: { color: "#f5efe0", strength: 14, frequency: 0.6, octaves: 5 } },
		{ name: "Colour specks", values: { gray: false, color: "#111827", strength: 35, frequency: 0.9 } },
		{ name: "Marble", values: { type: "turbulence", frequency: 0.02, octaves: 4, tile: 400, strength: 60, color: "#e2e8f0" } },
		{ name: "Overlay on content", values: { use: "overlay", blend: "overlay", strength: 60 } },
	],
	shuffle: { label: "New seed", run: (random) => ({ seed: Math.floor(random() * 1000) }) },
	build(values) {
		const settings = noiseSettings(values);
		const url = svgUrl(noiseSvg(settings));
		const color = str(values, "color");
		const overlay = values.use === "overlay";
		const css = overlay
			? sheet(
					rule(".noise", { position: "relative", isolation: "isolate", "background-color": color }),
					rule(".noise::after", {
						content: '""',
						position: "absolute",
						inset: 0,
						"border-radius": "inherit",
						"background-image": url,
						"mix-blend-mode": str(values, "blend"),
						"pointer-events": "none",
					}),
				)
			: rule(".noise", { "background-color": color, "background-image": url });
		const waves = settings.frequency * settings.tile;
		const notes: LabNote[] = [
			{ tone: "info", text: `The noise is ${url.length} characters of CSS and needs no extra request. The browser draws one ${settings.tile} × ${settings.tile} px tile and repeats it.` },
		];
		if (waves < 4)
			notes.push({ tone: "warn", text: `At this frequency only about ${round(waves, 1)} waves fit in a tile, so the repeats are easy to see. Use a larger tile or a higher frequency.` });
		if (settings.frequency > 1) notes.push({ tone: "info", text: "Above a frequency of 1 the grain is finer than a pixel, so more makes little difference." });
		if (overlay) notes.push({ tone: "info", text: "The layer covers text too. pointer-events: none keeps links and buttons under it clickable." });
		return {
			css,
			html: '<div class="noise">Text on the noise</div>',
			markup: '<div class="noise">…</div>',
			stage: sheet(
				rule(".stage", { padding: 0 }),
				rule(".demo", { width: "100%" }),
				rule(".noise", {
					"box-sizing": "border-box",
					display: "grid",
					"place-items": "center",
					"min-height": "300px",
					padding: "24px",
					color: readableOn(color),
					font: "700 24px/1.3 system-ui, sans-serif",
				}),
			),
			notes,
		};
	},
	image(values): LabImage {
		const settings = noiseSettings(values);
		return { name: "noise-tile", svg: noiseSvg(settings), width: settings.tile, height: settings.tile };
	},
};
