import { describe, expect, it } from "bun:test";
import { DATE_TIME_TOOL_GROUPS } from "@/data/date-time-tool-groups";
import { getToolById } from "@/features/tools/registry";

describe("date and time hub", () => {
	const ids = DATE_TIME_TOOL_GROUPS.flatMap((group) => group.toolIds);
	it("lists only registry tools, each once", () => {
		expect(ids.filter((id) => !getToolById(id))).toEqual([]);
		expect(new Set(ids).size).toBe(ids.length);
	});
});
