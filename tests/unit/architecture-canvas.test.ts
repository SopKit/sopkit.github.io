import { describe, expect, test } from "bun:test";
import { addBox, arrange, BOX, changeArrow, changeBox, connect, type Diagram, fromJson, lineOf, nameLines, removeBox, TEMPLATES, toJson, toMermaid, toSvg } from "@/lib/diagram/architecture";

const two = (dx: number, dy: number): Diagram => ({
	boxes: [
		{ id: "n1", name: "A", kind: "service", x: 100, y: 100 },
		{ id: "n2", name: "B", kind: "database", x: 100 + dx, y: 100 + dy },
	],
	arrows: [{ id: "a1", from: "n1", to: "n2", label: "", dashed: false, both: false }],
});

describe("architecture diagram", () => {
	test("arrows start and end at the border of the boxes", () => {
		expect(lineOf(two(300, 0), two(300, 0).arrows[0])).toEqual({ x1: 100 + BOX.width + 2, y1: 132, x2: 397, y2: 132 });
		expect(lineOf(two(0, 200), two(0, 200).arrows[0])).toEqual({ x1: 180, y1: 100 + BOX.height + 2, x2: 180, y2: 297 });
		expect(lineOf(two(0, 0), two(0, 0).arrows[0])).toBeNull();
	});

	test("arrows in both directions do not lie on each other", () => {
		const diagram = connect(two(300, 0), "n2", "n1");
		const [there, back] = diagram.arrows.map((arrow) => lineOf(diagram, arrow));
		expect(there?.y1).toBe(141);
		expect(back?.y1).toBe(123);
	});

	test("adds boxes on free places and never reuses a name", () => {
		let diagram: Diagram = { boxes: [], arrows: [] };
		for (let index = 0; index < 6; index += 1) ({ diagram } = addBox(diagram, "service"));
		expect(new Set(diagram.boxes.map((box) => `${box.x},${box.y}`)).size).toBe(6);
		diagram = removeBox(connect(diagram, "n1", "n2"), "n2");
		expect(diagram.arrows).toEqual([]);
		expect(addBox(diagram, "cache").box.id).toBe("n7");
	});

	test("ignores a second arrow between the same boxes and arrows to itself", () => {
		const diagram = two(300, 0);
		expect(connect(diagram, "n1", "n2")).toBe(diagram);
		expect(connect(diagram, "n1", "n1")).toBe(diagram);
	});

	test("arranges from left to right, also with a circle", () => {
		const diagram = arrange(connect(two(0, 0), "n2", "n1"));
		expect(diagram.boxes[0].x).not.toBe(diagram.boxes[1].x);
		for (const { diagram: template } of TEMPLATES) for (const [index, box] of template.boxes.entries()) for (const other of template.boxes.slice(index + 1)) expect(Math.abs(box.x - other.x) >= BOX.width || Math.abs(box.y - other.y) >= BOX.height).toBe(true);
	});

	test("escapes names in SVG and Mermaid", () => {
		const diagram = changeArrow(changeBox(two(300, 0), "n1", { name: '<b>"A" & B</b>' }), "a1", { label: "x|y", dashed: true, both: true });
		expect(toSvg(diagram)).toContain("&lt;b&gt;&quot;A&quot; &amp; B&lt;/b&gt;");
		expect(toMermaid(diagram)).toBe('flowchart LR\n    n1["#lt;b#gt;\'A\' #amp; B#lt;/b#gt;"]\n    n2[("B")]\n    n1 <-.->|"x|y"| n2');
	});

	test("saves and opens a diagram, and drops what does not fit", () => {
		const { diagram } = TEMPLATES[0];
		expect(fromJson(toJson(diagram))).toEqual(diagram);
		const odd = fromJson(JSON.stringify({ boxes: [{ id: "n1", x: "a", kind: "constructor" }, { id: "\"><script>" }, null], arrows: [{ from: "n1", to: "n9" }, null] }));
		expect(odd).toEqual({ boxes: [{ id: "n1", name: "", kind: "service", x: 30, y: 30 }], arrows: [] });
		expect(() => fromJson("{}")).toThrow("no boxes");
	});

	test("breaks long names into two lines", () => {
		expect(nameLines("Orders database")).toEqual(["Orders database"]);
		expect(nameLines("Customer notification preferences service")).toEqual(["Customer", "notification prefer…"]);
	});
});
