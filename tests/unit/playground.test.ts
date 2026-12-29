import { expect, test } from "bun:test";
import { playgroundPage, savedPage } from "@/lib/text/dev/playground";

test("a fragment becomes a page with the parts in order", () => {
	const page = playgroundPage({ html: "<p>a</p>", css: "p{}</style><b>", js: 'x("</script>")\ny()' }, "c1", false);
	expect(page).toStartWith("<!doctype html><html><head>");
	expect(page.indexOf('"c1"')).toBeLessThan(page.indexOf("<p>a</p>"));
	expect(page).toContain("p{}<\\/style><b>");
	expect(page).toContain('x("<\\/script>")');
	expect(page).not.toContain("https:");
	const first = Number(/__firstLine=(\d+)/.exec(page)?.[1]);
	expect(page.split("\n")[first]).toBe('x("<\\/script>")');
	expect(playgroundPage({ html: "", css: "", js: "" }, "c", true)).toContain("script-src 'unsafe-inline' 'unsafe-eval' blob: https: http:");
});

test("a whole page keeps its own head and body", () => {
	const page = playgroundPage({ html: '<!DOCTYPE html><html lang="hi"><head><title>$& t</title></head><body class="x">b</body></html>', css: "a{}", js: "z('$&')" }, "c", false);
	expect(page).toStartWith('<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8">');
	expect(page).toContain("<title>$& t</title><style>\na{}\n</style></head>");
	expect(page).toMatch(/z\('\$&'\)\n<\/script><\/body><\/html>$/);
	expect(page.match(/<head/g)).toHaveLength(1);
});

test("the saved page has no reporter and no policy", () => {
	const page = savedPage({ html: "<p>a</p>", css: "p{}", js: "" }, "My page");
	expect(page).toContain("<title>My page</title>\n<style>\np{}\n</style>\n</head>\n<body>\n<p>a</p>");
	expect(page).not.toContain("Security-Policy");
	expect(savedPage({ html: "<html><body>a</body></html>", css: "", js: "b()" }, "t")).toBe("<html><body>a<script>\nb()\n</script>\n</body></html>");
});
