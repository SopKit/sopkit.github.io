import { num, round, rows, rule, str, svgUrl, type LabDefinition, type LabImage, type LabNote, type LabValues, type Row } from "./core";
import { gradientStart } from "./pattern";
import { noiseFilter, noiseSvg, type NoiseSettings } from "./shapes";

const spot = (color: string, x: number, y: number, spread: number): Row => ({ color, x, y, spread });

const grain = (strength: number): NoiseSettings => ({ type: "fractalNoise", frequency: 0.8, octaves: 3, seed: 7, strength, gray: true, tile: 200 });

/** Distance from a point to the farthest corner: 100% of a CSS "circle" gradient. */
export function farthestCorner(x: number, y: number, width: number, height: number) {
	return Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
}

/** A pleasant random mix: neighbouring hues around one random hue, spread over the box. */
function shuffleSpots(random: () => number, count: number): Row[] {
	const start = random() * 360;
	const spin = 35 + random() * 50;
	return Array.from({ length: count }, (_, index) => {
		const hue = (start + index * spin) % 360;
		return spot(hslHex(hue, 65 + random() * 30, 50 + random() * 20), Math.round(random() * 100), Math.round(random() * 100), 45 + Math.round(random() * 30));
	});
}

export function hslHex(hue: number, saturation: number, lightness: number) {
	const [s, l] = [saturation / 100, lightness / 100];
	const channel = (n: number) => {
		const k = (n + hue / 30) % 12;
		return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
	};
	return `#${[0, 8, 4].map((n) => channel(n).toString(16).padStart(2, "0")).join("")}`;
}

export const mesh: LabDefinition = {
	id: "mesh-gradient-generator",
	title: "Mesh gradient",
	wide: true,
	handles: "spots",
	fields: [
		{
			kind: "list",
			name: "spots",
			label: "Colour spots, first one on top",
			item: "Spot",
			min: 0,
			max: 8,
			columns: [
				{ kind: "color", name: "color", label: "Colour" },
				{ kind: "range", name: "x", label: "From left", min: 0, max: 100, unit: "%" },
				{ kind: "range", name: "y", label: "From top", min: 0, max: 100, unit: "%" },
				{ kind: "range", name: "spread", label: "Spread", min: 5, max: 100, unit: "%" },
			],
			next: (current) => spot(hslHex((current.length * 67 + 20) % 360, 80, 62), 50, 50, 45),
		},
		{
			kind: "choice",
			name: "under",
			label: "Under the spots",
			options: [
				{ value: "plain", label: "One colour" },
				{ value: "linear", label: "Linear gradient of two colours" },
			],
		},
		{ kind: "color", name: "base", label: "Base colour" },
		{ kind: "color", name: "end", label: "Second base colour", when: (values) => values.under === "linear" },
		{ kind: "range", name: "angle", label: "Angle", min: 0, max: 360, step: 5, unit: "°", when: (values) => values.under === "linear" },
		{ kind: "range", name: "grain", label: "Grain", min: 0, max: 60, unit: "%" },
		{
			kind: "choice",
			name: "screen",
			label: "Image size",
			group: "export",
			options: [
				{ value: "1920x1080", label: "Desktop, 1920 × 1080" },
				{ value: "2560x1440", label: "Desktop, 2560 × 1440" },
				{ value: "3840x2160", label: "4K, 3840 × 2160" },
				{ value: "1080x2400", label: "Phone, 1080 × 2400" },
				{ value: "1080x1080", label: "Square post, 1080 × 1080" },
				{ value: "1200x630", label: "Link preview, 1200 × 630" },
				{ value: "custom", label: "Own size" },
			],
		},
		{ kind: "range", name: "width", label: "Image width", min: 16, max: 4096, unit: "px", group: "export", when: (values) => values.screen === "custom" },
		{ kind: "range", name: "height", label: "Image height", min: 16, max: 4096, unit: "px", group: "export", when: (values) => values.screen === "custom" },
	],
	defaults: {
		spots: [spot("#9c49eb", 20, 8, 60), spot("#116feb", 92, 30, 58), spot("#f59352", 65, 95, 55)],
		under: "plain",
		base: "#221b47",
		end: "#0f766e",
		angle: 135,
		grain: 0,
		screen: "1920x1080",
		width: 1600,
		height: 900,
	},
	presets: [
		{ name: "Night", values: {} },
		{ name: "Peach", values: { spots: [spot("#ff9a8b", 12, 15, 60), spot("#ffd3a5", 88, 12, 55), spot("#ff6a88", 80, 90, 60), spot("#fecfef", 20, 92, 55)], base: "#fff1eb" } },
		{ name: "Aurora", values: { spots: [spot("#34d399", 15, 20, 55), spot("#22d3ee", 70, 10, 50), spot("#818cf8", 90, 80, 60)], base: "#06281f", grain: 18 } },
		{ name: "Pale sky", values: { spots: [spot("#bfdbfe", 10, 20, 60), spot("#ddd6fe", 85, 25, 60), spot("#fbcfe8", 50, 100, 60)], base: "#f8fafc" } },
		{ name: "Linear only", values: { spots: [], under: "linear", base: "#9c49eb", end: "#f59352" } },
		{ name: "Grain on one colour", values: { spots: [], base: "#4f46e5", grain: 30 } },
	],
	shuffle: {
		label: "Random colours",
		run: (random, values) => ({ spots: shuffleSpots(random, Math.max(3, rows(values, "spots").length)), base: hslHex(random() * 360, 40, random() > 0.5 ? 92 : 14) }),
	},
	build(values) {
		const spots = rows(values, "spots");
		const strength = num(values, "grain");
		const base = str(values, "base");
		const layers = [
			strength > 0 && svgUrl(noiseSvg(grain(strength))),
			...spots.map(({ color, x, y, spread }) => `radial-gradient(circle at ${round(Number(x))}% ${round(Number(y))}%, ${color}, ${color}00 ${round(Number(spread))}%)`),
			values.under === "linear" && `linear-gradient(${round(num(values, "angle"))}deg, ${base}, ${str(values, "end")})`,
		].filter(Boolean);
		const css = rule(".mesh", { "min-height": "320px", "background-color": base, "background-image": layers.length > 0 && layers.join(",\n    ") });
		const notes: LabNote[] = [];
		if (spots.length > 0) notes.push({ tone: "info", text: "Each spot is a circle that fades out. 100% spread reaches the corner farthest from its middle, so the look changes with the shape of the box." });
		if (strength > 0) notes.push({ tone: "info", text: "The grain hides the faint steps some screens show in long, dark gradients." });
		return {
			css,
			html: '<div class="mesh"></div>',
			markup: '<div class="mesh">…</div>',
			stage: ".stage {\n  padding: 0;\n}\n.demo {\n  width: 100%;\n}",
			notes,
		};
	},
	image(values): LabImage {
		const [width, height] = str(values, "screen") === "custom" ? [num(values, "width"), num(values, "height")] : str(values, "screen").split("x").map(Number);
		return { name: `mesh-gradient-${width}x${height}`, svg: meshSvg(values, width, height), width, height };
	},
};

/** The same layers as the CSS, bottom one first, for a box of the given size. */
export function meshSvg(values: LabValues, width: number, height: number) {
	const spots = [...rows(values, "spots")].reverse();
	const strength = num(values, "grain");
	const base = str(values, "base");
	const angle = num(values, "angle");
	const start = gradientStart(angle, width, height);
	const units = 'gradientUnits="userSpaceOnUse"';
	const defs: string[] = [];
	const fills = [`<rect width="100%" height="100%" fill="${base}"/>`];
	if (values.under === "linear") {
		defs.push(
			`<linearGradient id="l" ${units} x1="${round(start.x)}" y1="${round(start.y)}" x2="${round(width - start.x)}" y2="${round(height - start.y)}"><stop stop-color="${base}"/><stop offset="1" stop-color="${str(values, "end")}"/></linearGradient>`,
		);
		fills.push('<rect width="100%" height="100%" fill="url(#l)"/>');
	}
	for (const [index, { color, x, y, spread }] of spots.entries()) {
		const [cx, cy] = [(Number(x) / 100) * width, (Number(y) / 100) * height];
		const radius = (farthestCorner(cx, cy, width, height) * Number(spread)) / 100;
		defs.push(
			`<radialGradient id="r${index}" ${units} cx="${round(cx)}" cy="${round(cy)}" r="${round(radius)}"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
		);
		fills.push(`<rect width="100%" height="100%" fill="url(#r${index})"/>`);
	}
	if (strength > 0) {
		const settings = grain(strength);
		defs.push(
			`${noiseFilter(settings)}<pattern id="g" width="${settings.tile}" height="${settings.tile}" patternUnits="userSpaceOnUse"><rect width="${settings.tile}" height="${settings.tile}" filter="url(#n)" opacity="${round(strength / 100)}"/></pattern>`,
		);
		fills.push('<rect width="100%" height="100%" fill="url(#g)"/>');
	}
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${defs.join("")}</defs>${fills.join("")}</svg>`;
}
