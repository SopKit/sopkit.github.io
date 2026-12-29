import { describe, expect, it } from "bun:test";
import { TOOL_EXAMPLES, getToolExample } from "@/data/tool-examples";
import { getAllTools } from "@/lib/tools";

describe("Tool examples (issue #14)", () => {
	it("covers at least 10 tools", () => {
		expect(Object.keys(TOOL_EXAMPLES).length).toBeGreaterThanOrEqual(10);
	});

	it("only references registry tool ids", () => {
		const toolIds = new Set(getAllTools().map((tool) => tool.id));
		const orphans = Object.keys(TOOL_EXAMPLES).filter((id) => !toolIds.has(id));
		expect(orphans).toEqual([]);
	});

	it("gives every example a non-empty input and output", () => {
		for (const [id, example] of Object.entries(TOOL_EXAMPLES)) {
			expect(example.input.trim().length, id).toBeGreaterThan(0);
			expect(example.output.trim().length, id).toBeGreaterThan(0);
		}
	});

	it("resolves through getToolExample", () => {
		expect(getToolExample("case-converter")?.output).toContain("Hello Sopkit Tools");
		expect(getToolExample("this-id-does-not-exist")).toBeUndefined();
	});
});
