import { describe, expect, test } from "bun:test";
import { sequenceError } from "../../src/lib/engines/diagrams.js";

describe("sequence diagram errors", () => {
	test("names the line as the writer sees it, comments and leading blank lines included", () => {
		const input = "\n%% payment flow\nsequenceDiagram\n  A->>B: Hello\n  A->>B Missing colon";
		// Mermaid counts from the first real line, so its line 3 is line 5 of the text box.
		expect(sequenceError("Parse error on line 3:\n...B Missing colon", input)).toStartWith("Line 5 could not be read: A->>B Missing colon\n");
	});
	test("a missing end is reported as such", () => {
		expect(sequenceError("Parse error on line 4:\n...", "sequenceDiagram\nloop daily\nA->>B: hi")).toContain("ends too early");
	});
	test("other messages pass through", () => {
		expect(sequenceError("Start with sequenceDiagram.", "flowchart TD")).toBe("Start with sequenceDiagram.");
	});
});
