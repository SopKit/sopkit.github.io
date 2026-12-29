import { block, contrast, luminance, mix, num, px, ratio, rgba, round, rule, sheet, str, type LabDefinition, type LabNote } from "./core";

/**
 * Contrast of text on see-through glass. What shows through can be anything
 * from black to white, so the honest figure is the worst one in that range.
 */
export function glassContrast(tint: string, percent: number, text: string) {
	const share = percent / 100;
	const overWhite = mix("#ffffff", tint, share);
	const overBlack = mix("#000000", tint, share);
	const level = luminance(text);
	// A backdrop of the text's own brightness exists: the text can vanish.
	const vanishes = level >= luminance(overBlack) && level <= luminance(overWhite);
	const white = contrast(text, overWhite);
	const black = contrast(text, overBlack);
	return { white, black, worst: vanishes ? 1 : Math.min(white, black) };
}

/** Lowest tint opacity, in whole percent, where the text passes 4.5:1 over any backdrop; null if none does. */
export function safeOpacity(tint: string, text: string) {
	for (let percent = 0; percent <= 100; percent++) if (glassContrast(tint, percent, text).worst >= 4.5) return percent;
	return null;
}

const BACKDROPS: Record<string, string> = {
	shapes:
		"radial-gradient(circle at 24% 30%, #fbbf24 0 13%, transparent 13.4%), radial-gradient(circle at 80% 74%, #22d3ee 0 17%, transparent 17.4%), radial-gradient(circle at 74% 16%, #34d399 0 7%, transparent 7.4%), linear-gradient(120deg, #6d28d9, #db2777)",
	lines: "repeating-linear-gradient(135deg, #0f172a 0 12px, #f8fafc 12px 24px)",
	white: "#ffffff",
	dark: "#0f172a",
};

export const glass: LabDefinition = {
	id: "css-glassmorphism-generator",
	title: "Glass card",
	fields: [
		{ kind: "range", name: "blur", label: "Blur", min: 0, max: 40, unit: "px" },
		{ kind: "range", name: "opacity", label: "Tint opacity", min: 0, max: 100, unit: "%" },
		{ kind: "range", name: "saturation", label: "Backdrop saturation", min: 50, max: 300, step: 5, unit: "%" },
		{ kind: "range", name: "borderOpacity", label: "Border opacity", min: 0, max: 100, unit: "%" },
		{ kind: "range", name: "radius", label: "Corner radius", min: 0, max: 60, unit: "px" },
		{ kind: "range", name: "shadow", label: "Shadow strength", min: 0, max: 60, unit: "%" },
		{ kind: "color", name: "tint", label: "Tint colour" },
		{ kind: "color", name: "text", label: "Text colour" },
		{ kind: "toggle", name: "fallback", label: "Add solid fallbacks" },
		{
			kind: "choice",
			name: "backdrop",
			label: "Behind the glass",
			group: "preview",
			options: [
				{ value: "shapes", label: "Coloured shapes" },
				{ value: "lines", label: "Black and white stripes" },
				{ value: "white", label: "Plain white page" },
				{ value: "dark", label: "Plain dark page" },
			],
		},
	],
	defaults: {
		blur: 16,
		opacity: 25,
		saturation: 180,
		borderOpacity: 30,
		radius: 16,
		shadow: 20,
		tint: "#ffffff",
		text: "#ffffff",
		fallback: true,
		backdrop: "shapes",
	},
	presets: [
		{ name: "Light glass", values: {} },
		{ name: "Dark glass", values: { tint: "#0f172a", opacity: 60, borderOpacity: 15, saturation: 140 } },
		{ name: "Readable dark", values: { tint: "#0f172a", opacity: 80, blur: 12, borderOpacity: 15, saturation: 120 } },
		{ name: "Readable light", values: { tint: "#ffffff", opacity: 75, text: "#111827", blur: 12, borderOpacity: 60, saturation: 120 } },
		{ name: "Clear, no blur", values: { blur: 0, saturation: 100, opacity: 12 } },
	],
	build(values) {
		const [blur, opacity, saturation, radius] = ["blur", "opacity", "saturation", "radius"].map((name) => num(values, name));
		const [tint, text] = [str(values, "tint"), str(values, "text")];
		const filter = [blur > 0 && `blur(${px(blur)})`, saturation !== 100 && `saturate(${round(saturation)}%)`].filter(Boolean).join(" ");
		const background = rgba(tint, opacity);
		const border = rgba("#ffffff", num(values, "borderOpacity"));
		const shadow = num(values, "shadow") > 0 && `0 8px 32px ${rgba("#000000", num(values, "shadow"))}`;
		const solid = Math.max(opacity, safeOpacity(tint, text) ?? 90);
		const css = sheet(
			rule(".glass", {
				padding: "24px",
				color: text,
				background,
				"-webkit-backdrop-filter": filter || null,
				"backdrop-filter": filter || null,
				border: `1px solid ${border}`,
				"border-radius": px(radius),
				"box-shadow": shadow,
			}),
			values.fallback === true &&
				filter !== "" &&
				block("@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))", rule(".glass", { background: rgba(tint, solid) })),
			values.fallback === true &&
				block(
					"@media (prefers-reduced-transparency: reduce)",
					rule(".glass", { background: tint, "-webkit-backdrop-filter": filter !== "" && "none", "backdrop-filter": filter !== "" && "none" }),
				),
		);

		const { white, black, worst } = glassContrast(tint, opacity, text);
		const needed = safeOpacity(tint, text);
		const advice =
			needed === null
				? "This text colour never passes on this tint: choose one that differs more."
				: `With these two colours any backdrop passes from ${needed}% tint opacity.`;
		const notes: LabNote[] = [
			{
				tone: worst >= 4.5 ? "ok" : "warn",
				text: `Text contrast is ${ratio(black)} over black and ${ratio(white)} over white. WCAG AA asks for 4.5:1 for body text. ${worst >= 4.5 ? "It passes whatever is behind the glass." : advice}`,
			},
		];
		if (opacity >= 100) notes.push({ tone: "warn", text: "At 100% the tint is solid, so nothing shows through and the blur is wasted work." });
		else if (filter === "") notes.push({ tone: "info", text: "No blur and no saturation: this is a see-through box without a backdrop-filter." });

		const tailwind = [
			"p-6",
			`text-[${text}]`,
			`bg-[${background.replace(/ /g, "")}]`,
			blur > 0 && `backdrop-blur-[${blur}px]`,
			saturation !== 100 && `backdrop-saturate-[${saturation}%]`,
			`rounded-[${radius}px]`,
			"border",
			`border-[${border.replace(/ /g, "")}]`,
			shadow && `shadow-[${shadow.replace(/, /g, ",").replace(/ /g, "_")}]`,
		]
			.filter(Boolean)
			.join(" ");

		return {
			css,
			html: '<div class="glass"><strong>Glass card</strong><br>The text sits on the tint, and the page shows through behind it.</div>',
			stage: sheet(
				rule(".stage", { background: BACKDROPS[str(values, "backdrop")] ?? BACKDROPS.shapes }),
				rule(".demo", { "max-width": "300px", font: "16px/1.5 system-ui, sans-serif" }),
			),
			notes,
			extra: [{ label: "Tailwind classes", code: tailwind }],
		};
	},
};
