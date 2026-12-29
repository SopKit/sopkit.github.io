import { describe, expect, test } from "bun:test";
import { CODE_FAMILIES, colourCode, guessFamily } from "@/lib/text/highlight";

const SAMPLES: Record<string, string> = {
	"JavaScript, TypeScript": "const a = `x\n${1}`; // note\nfunction hi(name: string) {\n\treturn \"a \\\" b\" + 0xff;\n}",
	"Java, C, C++, C#, Go": "#include <stdio.h>\nint main() { /* a\n b */ return 0; }",
	Python: "def f(x):\n    \"\"\"Doc\n    text\"\"\"\n    return None  # end",
	"HTML, XML": "<!-- c --><a href=\"x\">T &amp; b</a>",
	CSS: ".a > b { color: #fff; margin: 0 1.5rem !important; }",
	JSON: '{"a": [1, -2.5e3, true], "b": "x"}',
	SQL: "SELECT id FROM t WHERE name = 'x' -- note",
	"Shell, YAML": "npm run build --silent # go",
};
const tones = (source: string, family?: (typeof CODE_FAMILIES)[number]) => colourCode(source, family).flat().filter((piece) => piece.tone !== "plain").map((piece) => `${piece.tone}:${piece.text}`);

describe("coloured code", () => {
	test("finds the language and loses no character", () => {
		for (const [family, source] of Object.entries(SAMPLES)) {
			expect([family, guessFamily(source)]).toEqual([family, family as never]);
			for (const choice of CODE_FAMILIES) expect(colourCode(source, choice).map((line) => line.map((piece) => piece.text).join("")).join("\n")).toBe(source);
		}
	});
	test("tones", () => {
		expect(tones(SAMPLES.SQL)).toEqual(["keyword:SELECT", "keyword:FROM", "keyword:WHERE", "string:'x'", "comment:-- note"]);
		expect(tones(SAMPLES.JSON)).toEqual(['name:"a"', "number:1", "number:-2.5e3", "keyword:true", 'name:"b"', 'string:"x"']);
		expect(tones(SAMPLES.CSS)).toEqual(["name:color", "number:#fff", "name:margin", "number:0", "number:1.5rem", "keyword:!important"]);
		expect(tones(SAMPLES["HTML, XML"])).toEqual(["comment:<!-- c -->", "keyword:<a", "name:href", 'string:"x"', "keyword:>", "number:&amp;", "keyword:</a", "keyword:>"]);
		expect(tones(SAMPLES.Python)).toEqual(["keyword:def", "name:f", 'string:"""Doc', 'string:    text"""', "keyword:return", "keyword:None", "comment:# end"]);
	});
	test("plain text stays plain", () => {
		expect(tones("Just a sentence, without code.")).toEqual([]);
	});
});
