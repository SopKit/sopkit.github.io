import {
	block,
	contrast,
	escapeHtml,
	luminance,
	mix,
	num,
	px,
	ratio,
	readableOn,
	round,
	rule,
	shadeWithContrast,
	sheet,
	str,
	toHex,
	toRgb,
	type LabDefinition,
	type LabNote,
	type Rgb,
} from "./core";

const scale = (hex: string, factor: number) => toHex(toRgb(hex).map((channel) => channel * factor) as Rgb);

const still = (selector: string) => block("@media (prefers-reduced-motion: reduce)", rule(selector, { transition: "none" }));

/** Direction of the light: signs of the dark shadow, and the angle from the lit corner to the far one. */
const LIGHT: Record<string, { x: number; y: number; angle: number }> = {
	"top-left": { x: 1, y: 1, angle: 145 },
	"top-right": { x: -1, y: 1, angle: 215 },
	"bottom-right": { x: -1, y: -1, angle: 325 },
	"bottom-left": { x: 1, y: -1, angle: 35 },
};

export const softUi: LabDefinition = {
	id: "neumorphism-generator",
	title: "Soft UI surface",
	fields: [
		{ kind: "color", name: "surface", label: "Surface colour" },
		{
			kind: "choice",
			name: "shape",
			label: "Shape",
			options: [
				{ value: "flat", label: "Flat" },
				{ value: "convex", label: "Convex (bulges out)" },
				{ value: "concave", label: "Concave (dips in)" },
				{ value: "pressed", label: "Pressed (shadow inside)" },
			],
		},
		{
			kind: "choice",
			name: "light",
			label: "Light comes from",
			options: [
				{ value: "top-left", label: "Top left" },
				{ value: "top-right", label: "Top right" },
				{ value: "bottom-right", label: "Bottom right" },
				{ value: "bottom-left", label: "Bottom left" },
			],
		},
		{ kind: "range", name: "distance", label: "Distance", min: 1, max: 40, unit: "px" },
		{ kind: "range", name: "blur", label: "Blur", min: 0, max: 80, unit: "px" },
		{ kind: "range", name: "intensity", label: "Intensity", min: 1, max: 60, unit: "%" },
		{ kind: "range", name: "radius", label: "Corner radius", min: 0, max: 100, unit: "px" },
		{ kind: "toggle", name: "edge", label: "Visible edge (3:1)" },
	],
	defaults: { surface: "#e2e8f4", shape: "flat", light: "top-left", distance: 9, blur: 18, intensity: 15, radius: 24, edge: false },
	presets: [
		{ name: "Soft card", values: {} },
		{ name: "Pressed field", values: { shape: "pressed", distance: 5, blur: 10, radius: 12 } },
		{ name: "Round knob", values: { shape: "convex", radius: 100, distance: 8, blur: 16 } },
		{ name: "Dark surface", values: { surface: "#2b3040", intensity: 25, distance: 8, blur: 16 } },
		{ name: "With visible edge", values: { edge: true } },
	],
	build(values) {
		const [distance, blur, intensity, radius] = ["distance", "blur", "intensity", "radius"].map((name) => num(values, name));
		const surface = str(values, "surface");
		const shape = str(values, "shape");
		const { x, y, angle } = LIGHT[str(values, "light")] ?? LIGHT["top-left"];
		// Multiplied, not mixed with white: that keeps the two shadows equally strong on dark surfaces too.
		const light = scale(surface, 1 + intensity / 100);
		const dark = scale(surface, 1 - intensity / 100);
		const inset = shape === "pressed" ? "inset " : "";
		const text = readableOn(surface);
		const edge = shadeWithContrast(surface, surface, 3);
		const background =
			shape === "convex" ? `linear-gradient(${angle}deg, ${light}, ${dark})` : shape === "concave" ? `linear-gradient(${angle}deg, ${dark}, ${light})` : surface;
		const css = sheet(
			`/* The page around it needs the same colour, or the effect breaks */\n${rule(".soft-page", { padding: "48px", background: surface })}`,
			rule(".soft", {
				padding: "32px",
				color: text,
				background,
				border: values.edge === true && `1px solid ${edge}`,
				"border-radius": px(radius),
				"box-shadow": `${inset}${px(x * distance)} ${px(y * distance)} ${px(blur)} ${dark},\n    ${inset}${px(-x * distance)} ${px(-y * distance)} ${px(blur)} ${light}`,
			}),
		);
		const shadowContrast = contrast(surface, dark);
		const textContrast = Math.min(...(shape === "convex" || shape === "concave" ? [light, dark] : [surface]).map((fill) => contrast(fill, text)));
		const notes: LabNote[] = [
			values.edge === true
				? { tone: "ok", text: `The 1px edge ${edge} has ${ratio(contrast(edge, surface))} against the surface, enough for a button or field under WCAG 1.4.11 (3:1).` }
				: shadowContrast < 3
					? {
							tone: "warn",
							text: `The dark shadow has only ${ratio(shadowContrast)} against the surface. WCAG 1.4.11 asks for 3:1 where an edge is needed to recognise a button or field. Turn on Visible edge for those.`,
						}
					: {
							tone: "info",
							text: `The dark shadow has ${ratio(shadowContrast)} against the surface at its darkest. It lies on two sides only and fades out, so the other two sides are still hard to see. Turn on Visible edge for a button or field.`,
						},
			{ tone: textContrast >= 4.5 ? "ok" : "warn", text: `Text ${text} has at least ${ratio(textContrast)} on this surface.` },
		];
		if (contrast(surface, light) < 1.03) {
			const tooLight = luminance(surface) > 0.5;
			notes.unshift({
				tone: "warn",
				text: tooLight
					? "This surface is so light that the light shadow cannot be seen. Pick a slightly darker colour, such as #e6eaf0."
					: "This surface is so dark that the shadows cannot be seen. Pick a lighter colour, such as #2b3040, or raise the intensity.",
			});
		}
		return {
			css,
			html: '<div class="soft-page">\n  <div class="soft">Soft surface</div>\n</div>',
			markup: '<div class="soft-page">\n  <div class="soft">Soft surface</div>\n</div>',
			stage: sheet(
				rule(".stage", { background: surface }),
				rule(".demo", { font: "600 16px/1.5 system-ui, sans-serif", "text-align": "center" }),
				rule(".soft", { display: "grid", "place-items": "center", "box-sizing": "border-box", width: "170px", height: "170px" }),
			),
			notes,
		};
	},
};

export const neoBrutal: LabDefinition = {
	id: "neo-brutalism-generator",
	title: "Neo-brutalist element",
	fields: [
		{
			kind: "choice",
			name: "element",
			label: "Element",
			options: [
				{ value: "button", label: "Button with hover and press" },
				{ value: "card", label: "Card, no movement" },
			],
		},
		{ kind: "text", name: "label", label: "Text", maxLength: 80 },
		{ kind: "color", name: "surface", label: "Surface colour" },
		{ kind: "color", name: "ink", label: "Border and shadow colour" },
		{ kind: "range", name: "border", label: "Border width", min: 1, max: 12, unit: "px" },
		{ kind: "range", name: "offset", label: "Shadow offset", min: 0, max: 24, unit: "px" },
		{ kind: "range", name: "radius", label: "Corner radius", min: 0, max: 60, unit: "px" },
		{ kind: "color", name: "page", label: "Page colour", group: "preview" },
	],
	defaults: { element: "button", label: "Press me", surface: "#ffd84d", ink: "#111111", border: 3, offset: 6, radius: 7, page: "#fffaf0" },
	presets: [
		{ name: "Yellow button", values: {} },
		{ name: "Pink pill", values: { surface: "#ff8fb1", radius: 60, border: 2, offset: 4, page: "#fdf2f8" } },
		{ name: "Square mint", values: { surface: "#7ee2b8", radius: 0, border: 4, offset: 8, page: "#ffffff" } },
		{ name: "Card", values: { element: "card", label: "A card stays still when you point at it.", surface: "#c4b5fd", radius: 12, offset: 8, page: "#f5f3ff" } },
	],
	build(values) {
		const [border, offset, radius] = ["border", "offset", "radius"].map((name) => num(values, name));
		const [surface, ink, page] = [str(values, "surface"), str(values, "ink"), str(values, "page")];
		const isButton = values.element !== "card";
		const text = readableOn(surface);
		const label = escapeHtml(str(values, "label").trim() || (isButton ? "Press me" : "Card"));
		const half = round(offset / 2);
		const moves = isButton && offset > 0;
		const css = sheet(
			rule(".brutal", {
				...(isButton ? { position: moves && "relative", padding: "12px 24px", font: "inherit", "font-weight": 700, cursor: "pointer" } : { padding: "24px" }),
				color: text,
				background: surface,
				border: `${px(border)} solid ${ink}`,
				"border-radius": px(radius),
				"box-shadow": offset > 0 && `${px(offset)} ${px(offset)} 0 ${ink}`,
				transition: moves && "transform 0.1s, box-shadow 0.1s",
			}),
			moves && rule(".brutal:hover", { transform: `translate(${px(half)}, ${px(half)})`, "box-shadow": `${px(offset - half)} ${px(offset - half)} 0 ${ink}` }),
			moves && rule(".brutal:active", { transform: `translate(${px(offset)}, ${px(offset)})`, "box-shadow": `0 0 0 ${ink}` }),
			moves &&
				`/* Keeps the old place clickable while the button moves away from the pointer */\n${rule(".brutal:hover::before", {
					content: '""',
					position: "absolute",
					inset: `${px(-(offset + border))} 0 0 ${px(-(offset + border))}`,
				})}`,
			isButton && rule(".brutal:focus-visible", { outline: `3px solid ${ink}`, "outline-offset": px(offset + 3) }),
			moves && still(".brutal"),
		);
		const textContrast = contrast(surface, text);
		const inkContrast = contrast(ink, page);
		const notes: LabNote[] = [
			{ tone: textContrast >= 4.5 ? "ok" : "warn", text: `Text ${text} on ${surface}: ${ratio(textContrast)}. WCAG AA asks for 4.5:1.` },
			{
				tone: inkContrast >= 3 ? "ok" : "warn",
				text: `The border has ${ratio(inkContrast)} against the page. ${inkContrast >= 3 ? "The edge of the control is easy to find." : "Under 3:1 the outline that carries this style gets lost. Choose a border colour that differs more from the page."}`,
			},
		];
		if (isButton) notes.push({ tone: "info", text: "Point at the button and press it: the preview runs the code below, states included." });
		const html = isButton ? `<button type="button" class="brutal">${label}</button>` : `<article class="brutal">${label}</article>`;
		return {
			css,
			html,
			markup: html,
			stage: sheet(rule(".stage", { background: page }), rule(".demo", { "max-width": "280px", font: "17px/1.4 system-ui, sans-serif" })),
			notes,
		};
	},
};

/** Height of a one-line button: text line, padding and both borders. */
export const buttonHeight = (fontSize: number, padding: number, border: number) => round(fontSize * 1.25 + 2 * padding + 2 * border, 2);

export const button: LabDefinition = {
	id: "css-button-generator",
	title: "CSS button",
	fields: [
		{ kind: "text", name: "label", label: "Button text", maxLength: 80 },
		{
			kind: "choice",
			name: "style",
			label: "Style",
			options: [
				{ value: "solid", label: "Solid" },
				{ value: "outline", label: "Outline" },
				{ value: "soft", label: "Soft tint" },
				{ value: "brutal", label: "Neo-brutal" },
			],
		},
		{ kind: "color", name: "accent", label: "Accent colour" },
		{
			kind: "choice",
			name: "hover",
			label: "On hover",
			options: [
				{ value: "shade", label: "Change shade" },
				{ value: "lift", label: "Change shade and lift" },
			],
		},
		{ kind: "range", name: "size", label: "Text size", min: 12, max: 32, unit: "px" },
		{ kind: "range", name: "weight", label: "Text weight", min: 400, max: 800, step: 100 },
		{ kind: "range", name: "horizontal", label: "Side padding", min: 0, max: 80, unit: "px" },
		{ kind: "range", name: "vertical", label: "Top and bottom padding", min: 0, max: 40, unit: "px" },
		{ kind: "range", name: "radius", label: "Corner radius", min: 0, max: 60, unit: "px" },
	],
	defaults: { label: "Get started", style: "solid", accent: "#5949e8", hover: "shade", size: 16, weight: 600, horizontal: 24, vertical: 11, radius: 9 },
	presets: [
		{ name: "Solid", values: {} },
		{ name: "Outline", values: { style: "outline" } },
		{ name: "Soft tint", values: { style: "soft", accent: "#0f766e" } },
		{ name: "Pill", values: { radius: 60, accent: "#be185d", hover: "lift" } },
		{ name: "Neo-brutal", values: { style: "brutal", accent: "#ffd84d", radius: 4, weight: 700 } },
	],
	build(values) {
		const [size, weight, horizontal, vertical, radius] = ["size", "weight", "horizontal", "vertical", "radius"].map((name) => num(values, name));
		const accent = str(values, "accent");
		const style = str(values, "style");
		const brutal = style === "brutal";
		const soft = mix("#ffffff", accent, 0.15);
		// Outline and soft buttons write in the accent, darkened if the accent alone is too pale to read.
		const fill = style === "outline" ? "transparent" : style === "soft" ? soft : accent;
		const under = style === "outline" ? "#ffffff" : fill;
		// Those two are measured on their hover shade, which is the darker of the two.
		const tint = style === "outline" ? mix("#ffffff", accent, 0.12) : mix("#ffffff", accent, 0.28);
		const text = style === "outline" || style === "soft" ? shadeWithContrast(accent, tint, 4.5) : readableOn(accent);
		const line = brutal ? "#111111" : style === "soft" ? soft : style === "outline" ? text : accent;
		const width = brutal ? 3 : 2;
		// Solid buttons move away from the text colour, so they never read worse on hover than at rest.
		const away = contrast(text, "#000000") > contrast(text, "#ffffff") ? "#000000" : "#ffffff";
		const hover = style === "outline" || style === "soft" ? tint : mix(accent, away, 0.15);
		const lift = values.hover === "lift";
		const focus = contrast(accent, "#ffffff") >= 3 ? accent : "#111111";
		const css = sheet(
			rule(".button", {
				display: "inline-flex",
				"align-items": "center",
				"justify-content": "center",
				padding: `${px(vertical)} ${px(horizontal)}`,
				font: "inherit",
				"font-size": px(size),
				"font-weight": weight,
				"line-height": 1.25,
				"text-decoration": "none",
				color: text,
				background: fill,
				border: `${width}px solid ${line}`,
				"border-radius": px(radius),
				"box-shadow": brutal && "4px 4px 0 #111111",
				cursor: "pointer",
				transition: `background-color 0.15s${lift ? ", transform 0.15s" : ""}`,
			}),
			rule(".button:not(:disabled):hover", { "background-color": hover, transform: lift && "translateY(-2px)" }),
			rule(".button:not(:disabled):active", { transform: lift ? "translateY(0)" : "translateY(1px)" }),
			rule(".button:focus-visible", { outline: `3px solid ${focus}`, "outline-offset": "3px" }),
			rule(".button:disabled", { opacity: 0.5, cursor: "not-allowed" }),
			still(".button"),
		);
		const rest = contrast(text, under);
		const over = contrast(text, hover);
		const height = buttonHeight(size, vertical, width);
		const notes: LabNote[] = [
			{
				tone: Math.min(rest, over) >= 4.5 ? "ok" : "warn",
				text: `Text contrast: ${ratio(rest)} at rest, ${ratio(over)} on hover. WCAG AA asks for 4.5:1.${style === "outline" ? " An outline button is see-through, so this counts on a white page." : ""}`,
			},
			{
				tone: height >= 44 ? "ok" : height >= 24 ? "info" : "warn",
				text: `One line of text makes it ${height}px high. ${height >= 44 ? "That is comfortable for a finger." : height >= 24 ? "WCAG 2.2 AA needs at least 24px; 44px is easier to hit on a phone." : "WCAG 2.2 AA needs at least 24px."}`,
			},
		];
		if (style !== "solid" && style !== "brutal" && text !== accent) notes.push({ tone: "info", text: `The accent is too pale for text here, so the text uses the darker shade ${text}.` });
		const label = escapeHtml(str(values, "label").trim() || "Button");
		return {
			css,
			html: `<button type="button" class="button">${label}</button>\n<button type="button" class="button" disabled>Disabled</button>`,
			markup: `<button type="button" class="button">${label}</button>`,
			stage: sheet(rule(".demo", { display: "flex", "flex-wrap": "wrap", "justify-content": "center", gap: "20px", font: "16px/1.5 system-ui, sans-serif" })),
			notes,
		};
	},
};
