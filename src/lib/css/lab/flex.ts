import { num, px, rule, sheet, str, type LabDefinition, type LabNote } from "./core";

const options = (...values: string[]) => values.map((value) => ({ value, label: value }));

export const flexbox: LabDefinition = {
	id: "flexbox-generator",
	title: "Flexbox layout",
	wide: true,
	fields: [
		{ kind: "choice", name: "direction", label: "flex-direction", options: options("row", "row-reverse", "column", "column-reverse") },
		{ kind: "choice", name: "wrap", label: "flex-wrap", options: options("nowrap", "wrap", "wrap-reverse") },
		{ kind: "choice", name: "justify", label: "justify-content", options: options("flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly") },
		{ kind: "choice", name: "align", label: "align-items", options: options("stretch", "flex-start", "center", "flex-end", "baseline") },
		{
			kind: "choice",
			name: "content",
			label: "align-content",
			when: (values) => values.wrap !== "nowrap",
			options: options("stretch", "flex-start", "center", "flex-end", "space-between", "space-around"),
		},
		{ kind: "range", name: "gap", label: "gap", min: 0, max: 80, unit: "px" },
		{ kind: "range", name: "height", label: "min-height (0 = none)", min: 0, max: 600, step: 10, unit: "px" },
		{
			kind: "choice",
			name: "sizing",
			label: "Size of the items",
			options: [
				{ value: "content", label: "As large as their content" },
				{ value: "equal", label: "Equal shares of the space" },
				{ value: "basis", label: "Share the space, wrap below a width" },
				{ value: "fixed", label: "One fixed size, never shrink" },
			],
		},
		{ kind: "range", name: "basis", label: "Item width", min: 40, max: 400, step: 10, unit: "px", when: (values) => values.sizing === "basis" || values.sizing === "fixed" },
		{ kind: "range", name: "items", label: "Number of items", min: 1, max: 16, group: "preview" },
		{ kind: "toggle", name: "uneven", label: "Items with different content", group: "preview" },
	],
	defaults: {
		direction: "row",
		wrap: "wrap",
		justify: "space-between",
		align: "center",
		content: "stretch",
		gap: 12,
		height: 220,
		sizing: "content",
		basis: 160,
		items: 5,
		uneven: true,
	},
	presets: [
		{ name: "Centre one thing", values: { items: 1, justify: "center", align: "center", wrap: "nowrap", gap: 0 } },
		{ name: "Toolbar", values: { items: 3, justify: "space-between", wrap: "nowrap", height: 0, uneven: false } },
		{ name: "Cards that wrap", values: { items: 6, justify: "flex-start", align: "stretch", sizing: "basis", basis: 180, gap: 16, height: 0 } },
		{ name: "Equal columns", values: { items: 3, justify: "flex-start", align: "stretch", wrap: "nowrap", sizing: "equal", gap: 16, height: 0 } },
		{ name: "Stack from the bottom", values: { items: 4, direction: "column", justify: "flex-end", align: "flex-start", wrap: "nowrap", height: 320 } },
	],
	build(values) {
		const direction = str(values, "direction");
		const wrap = str(values, "wrap");
		const sizing = str(values, "sizing");
		const [basis, height, gap] = [num(values, "basis"), num(values, "height"), num(values, "gap")];
		const column = direction.startsWith("column");
		const flex = { equal: "1 1 0", basis: `1 1 ${px(basis)}`, fixed: `0 0 ${px(basis)}` }[sizing];
		const css = sheet(
			rule(".layout", {
				display: "flex",
				"flex-direction": direction,
				"flex-wrap": wrap,
				"justify-content": str(values, "justify"),
				"align-items": str(values, "align"),
				"align-content": wrap !== "nowrap" && str(values, "content"),
				gap: gap > 0 && px(gap),
				"min-height": height > 0 && px(height),
			}),
			flex !== undefined && rule(".layout > *", { flex, "min-width": sizing !== "fixed" && 0 }),
		);
		const start = { row: "left to right", "row-reverse": "right to left", column: "top to bottom", "column-reverse": "bottom to top" }[direction];
		const notes: LabNote[] = [
			{ tone: "info", text: `Items run ${start}. justify-content places them along that line, align-items ${column ? "from side to side" : "up and down"}.` },
		];
		if (column && height === 0)
			notes.push({ tone: "warn", text: "A column without a height is exactly as tall as its items, so justify-content has nothing to distribute. Set min-height." });
		if (!column && height === 0 && wrap === "nowrap" && values.uneven !== true)
			notes.push({ tone: "info", text: "All items are equally tall and the row has no height of its own, so align-items changes nothing you can see." });
		if (sizing === "equal" || sizing === "basis")
			notes.push({ tone: "info", text: "The items grow into the free space, so justify-content has nothing left to distribute." });
		if (sizing === "equal" && wrap !== "nowrap")
			notes.push({ tone: "info", text: "Items that start at a width of 0 never need a second line. Choose a width to wrap below if you want lines." });
		if (wrap === "nowrap" && sizing === "fixed")
			notes.push({ tone: "warn", text: "Fixed items on one line stick out of the box when there is not enough room. Allow wrapping, or let them shrink." });
		const texts = ["One", "A longer item", "Three", "Two\nlines", "Five"];
		const items = Array.from({ length: num(values, "items") }, (_, index) => `  <div>${values.uneven === true ? texts[index % texts.length].replace("\n", "<br>") : index + 1}</div>`);
		const html = `<div class="layout">\n${items.join("\n")}\n</div>`;
		return {
			css,
			html,
			markup: html,
			stage: sheet(
				rule(".stage", { background: "#f8fafc", padding: "16px", "align-items": "flex-start", "min-height": "160px" }),
				rule(".demo", { width: "100%", "min-width": 0 }),
				rule(".layout", { "box-sizing": "border-box", padding: "8px", outline: "2px dashed #94a3b8" }),
				rule(".layout > div", {
					"box-sizing": "border-box",
					padding: "10px 14px",
					background: "#dbe4ff",
					border: "1px solid #7c8fd6",
					"border-radius": "6px",
					color: "#1e2a55",
					font: "600 14px/1.4 system-ui, sans-serif",
				}),
			),
			notes,
		};
	},
};
