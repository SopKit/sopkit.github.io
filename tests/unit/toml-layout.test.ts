import { describe, expect, test } from "bun:test";
import { parse } from "smol-toml";
import { developer } from "@/lib/engines/developer.js";
import { spaceTables } from "@/lib/text/toml-layout";

describe("blank lines in TOML", () => {
	test("one before each table, none doubled", () => {
		expect(spaceTables("\na = 1\n\n\n\nb = 2\n[x]\nc = 3\n# about y\n[y]\n[y.z]\nd = 4\n\n\n")).toBe("a = 1\n\nb = 2\n\n[x]\nc = 3\n\n# about y\n[y]\n[y.z]\nd = 4\n");
	});
	test("a comment at the top stays with the first table", () => {
		expect(spaceTables("# Project\n[project]\nname = 1")).toBe("# Project\n[project]\nname = 1\n");
	});
	test("texts and lists over several lines are left alone", () => {
		const source = 'a = """\none\n\n\n[not a table]\nq \\""" still """\nb = [\n  [1, 2],\n  [3, 4],\n]\nc = \'\'\'\n\n\n[x]\'\'\'\n';
		expect(spaceTables(source)).toBe(source);
	});
	test("brackets in quoted keys and values", () => {
		expect(spaceTables('k = "[" # [\n["a.b"]\nx = 1\n')).toBe('k = "[" # [\n\n["a.b"]\nx = 1\n');
	});
	test("the tool keeps the data and the comments", async () => {
		const source = 'title="x"   # note\n\n\n\n[a]\nk   =  [1,\n  [2], # two\n]\n[[b]]\ns = \'\'\'\n\n\n= [z]\n\'\'\'\n[b.c]\nd=1979-05-27\n';
		const [{ text }] = await (developer as unknown as Record<string, { run: (values: object) => Promise<{ text: string }[]> }>)["toml-formatter"].run({ input: source });
		expect(parse(text)).toEqual(parse(source));
		expect(text).toStartWith('title = "x"   # note\n\n[a]\nk = [1,\n  [2], # two\n]\n\n[[b]]\n');
	});
});
