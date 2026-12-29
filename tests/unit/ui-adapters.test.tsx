import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, textOf } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";

const Icon = () => <svg aria-hidden="true" />;

describe("textOf", () => {
	test("text pieces join as they look on screen", () => {
		const n = 20;
		expect(textOf(<>{n}%</>)).toBe("20%");
		expect(textOf(["d", 6])).toBe("d6");
		expect(textOf(["Download All (", 3, " files as ZIP)"])).toBe("Download All (3 files as ZIP)");
		expect(textOf([false, null, "Save"])).toBe("Save");
	});

	test("separate elements stay separate words", () => {
		const words = textOf([<span key="a">Copy</span>, <kbd key="b">Ctrl C</kbd>]);
		expect(words.replace(/\s+/g, " ").trim()).toBe("Copy Ctrl C");
	});
});

describe("Button name", () => {
	test("plain text needs no aria-label, however many pieces it has", () => {
		const n = 20;
		const html = renderToStaticMarkup(<Button>{n}%</Button>);
		expect(html).toContain("20%");
		expect(html).not.toContain("aria-label");
	});

	test("an icon beside text keeps the text as the name", () => {
		const n = 6;
		const html = renderToStaticMarkup(
			<Button>
				<Icon />
				Roll d{n}
			</Button>,
		);
		expect(html).toContain('aria-label="Roll d6"');
	});
});

describe("Checkbox name", () => {
	const count = (html: string, word: string) => html.split(word).length - 1;

	test("the caller's name sits on the input, not in a second label", () => {
		const html = renderToStaticMarkup(<Checkbox aria-label="Keep email" />);
		expect(html).toMatch(/<input[^>]*aria-label="Keep email"/);
		expect(count(html, "Keep email")).toBe(1);
	});

	test("inside a label only the label's own text is there", () => {
		const html = renderToStaticMarkup(
			<label>
				<Checkbox /> email
			</label>,
		);
		expect(html.replace(/<[^>]*>/g, " ").trim()).toBe("email");
	});
});

describe("Progress", () => {
	test("null means unknown, a number is a value", () => {
		expect(renderToStaticMarkup(<Progress value={null} />)).not.toContain("aria-valuenow");
		expect(renderToStaticMarkup(<Progress value={40} />)).toContain('aria-valuenow="40"');
	});
});
