import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import projectNames from "../../src/data/pages-project-names.json";
import registry from "../../src/constants/tools.json";
import blogRedirects from "../../src/seo/redirects/blog.json";

// Every other SopKit repository with GitHub Pages switched on is served at
// sopkit.space/<repository>/ and wins over a page of ours at the same path.
// Refresh the list with:
//   gh api --paginate 'orgs/SopKit/repos?per_page=100' -q '.[]|select(.has_pages)|.name'
const taken = new Set(projectNames.map((name) => name.toLowerCase()));

const routes: string[] = [];
const collect = (node: unknown) => {
	if (Array.isArray(node)) node.forEach(collect);
	else if (node && typeof node === "object") {
		const route = (node as { route?: unknown }).route;
		if (typeof route === "string") routes.push(route);
		Object.values(node).forEach(collect);
	}
};
collect(registry);

describe("paths taken by old project sites", () => {
	test("no tool route is covered by a project site", () => {
		expect(routes.length).toBeGreaterThan(900);
		expect(routes.filter((route) => taken.has(route.replace(/^\/|\/$/g, "").toLowerCase()))).toEqual([]);
	});

	test("no address in the sitemap is covered or redirected away", () => {
		if (!existsSync("public/sitemap.xml")) return;
		const paths = [...readFileSync("public/sitemap.xml", "utf8").matchAll(/<loc>https:\/\/sopkit\.space\/([^<]*)<\/loc>/g)].map((m) => m[1]);
		expect(paths.filter((path) => taken.has(path.split("/")[0].toLowerCase()))).toEqual([]);
		const moved = new Set(blogRedirects.map((entry) => entry.from.replace(/^\/|\/$/g, "")));
		expect(paths.filter((path) => moved.has(path.replace(/\/$/, "")))).toEqual([]);
	});
});
