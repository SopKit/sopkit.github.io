import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ToolField } from "../../src/components/tools/shared/design-system/ToolField";

const count = (html: string, id: string) => html.split(`id="${id}"`).length - 1;

describe("ToolField gives the label's id to one element", () => {
	test("a plain control receives it", () => {
		const html = renderToStaticMarkup(<ToolField label="Size" fieldId="size"><select /></ToolField>);
		expect(html).toMatch(/<select[^>]* id="size"/);
		expect(count(html, "size")).toBe(1);
	});

	test("a wrapper does not repeat the id of the input inside it", () => {
		const html = renderToStaticMarkup(
			<ToolField label="Colour" fieldId="colour">
				<div><input type="color" /><span><input id="colour" /></span></div>
			</ToolField>,
		);
		expect(count(html, "colour")).toBe(1);
		expect(html).toMatch(/<input[^>]*id="colour"/);
	});
});
