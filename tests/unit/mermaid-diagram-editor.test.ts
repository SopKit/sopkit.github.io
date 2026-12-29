import { describe, expect, test } from "bun:test";
import { packText, unpackText } from "@/lib/dev/pack-text";
import { EXAMPLES, explainError, prepareMermaid, withBackground } from "@/lib/diagram/mermaid";

describe("mermaid editor", () => {
	test("leaves out settings and links but keeps the line numbers", () => {
		const code = "---\ntitle: T\n---\n%%{init: {\n'theme': 'dark'}\n}%%\nflowchart LR\n  A --> B\n  click A \"https://example.com\"\n  linkStyle 0 stroke:red";
		const { source, notes } = prepareMermaid(code);
		expect(source.split("\n")).toEqual(["%%", "%%", "%%", "%%", "%%", "%%", "flowchart LR", "  A --> B", "%%", "  linkStyle 0 stroke:red"]);
		expect(notes).toHaveLength(3);
	});

	test("changes nothing in the examples", () => {
		for (const { code } of EXAMPLES) expect(prepareMermaid(code)).toEqual({ source: code, notes: [] });
	});

	test("names the line that Mermaid could not read", () => {
		// Mermaid does not count the comment line, so its line 2 is line 3 on screen.
		expect(explainError("Parse error on line 2:\n...A ->> \n---^\nExpecting 'X', got 'Y'", "flowchart LR\n%% note\n  A ->> ")).toEqual({ text: "Line 3 could not be read: A ->>", line: 3 });
		expect(explainError("Parse error on line 3:\n...", "flowchart LR\n  B --> C[broken\n").line).toBe(2);
		expect(explainError("Maximum text size", "x")).toEqual({ text: "Maximum text size", line: null });
	});

	test("puts the background behind the whole drawing", () => {
		expect(withBackground('<svg id="a" viewBox="-8 -8.5 100 50"><g/></svg>', "#ffffff")).toBe('<svg id="a" viewBox="-8 -8.5 100 50"><rect x="-8" y="-8.5" width="100" height="50" fill="#ffffff"/><g/></svg>');
	});

	test("packs text for a link and back", () => {
		const text = "flowchart LR\n  A[नमस्ते ✨] --> B";
		expect(unpackText(packText(text))).toBe(text);
		expect(packText(text)).toMatch(/^[\w-]+$/);
		expect(() => unpackText(packText(text).slice(0, 10))).toThrow();
	});
});
