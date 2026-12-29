import { describe, expect, it } from "bun:test";
import { DIRECTED_LINKS, HUB_EXTRA_LINKS, RELATED_CLUSTERS } from "@/data/related-clusters";
import { UTILITY_HUB_GROUPS } from "@/data/utility-hub-groups";
import { getAllTools, getRelatedTools, getToolById, isIndexableTool } from "@/lib/tools";
import { generateCollectionPageSchema } from "@/lib/seo";
import { buildCanonicalUrl } from "@/seo/canonical";
import { buildOverrides } from "../../scripts/build-related-overrides.mjs";

const TOOLS = ["a", "b", "c", "d"].map((id) => ({ id, route: `/${id}` }));

describe("related overrides builder", () => {
	it("turns routes into tool ids and accepts full URLs and trailing slashes", () => {
		const { overrides, problems } = buildOverrides({ a: { related: ["/b/", "https://sopkit.space/c/?x=1"] } }, TOOLS, {});
		expect(overrides).toEqual({ a: ["b", "c"] });
		expect(problems).toEqual([]);
	});

	it("follows redirects and merges, and drops what does not resolve", () => {
		const { overrides, problems } = buildOverrides(
			{
				a: { related: ["/old", "/d", "/missing", "/a", "/b", "/c"] },
				c: { verdict: "noindex" },
				d: { verdict: "merge", mergeInto: "/b", related: ["/a"] },
			},
			TOOLS,
			{ "/old": "/b" },
		);
		expect(overrides).toEqual({ a: ["b"] });
		expect(problems).toEqual(["a: /missing is not a registry route", "a: /c was judged noindex"]);
	});

	it("keeps earlier entries, replaces a tool that is named again and forgets removed tools", () => {
		const { overrides } = buildOverrides({ a: { related: ["/d"] } }, TOOLS, {}, { a: ["b"], b: ["c"], gone: ["a"] });
		expect(overrides).toEqual({ a: ["d"], b: ["c"] });
	});

	it("reports a redirect loop instead of hanging", () => {
		const { overrides, problems } = buildOverrides({ a: { related: ["/x"] } }, TOOLS, { "/x": "/y", "/y": "/x" });
		expect(overrides).toEqual({});
		expect(problems).toHaveLength(1);
	});
});

describe("related tools", () => {
	it("only names registry tools in the hand-written link lists", () => {
		const ids = [
			...RELATED_CLUSTERS.flat(),
			...Object.entries(DIRECTED_LINKS).flat(2),
			...Object.values(HUB_EXTRA_LINKS).flat(),
			...UTILITY_HUB_GROUPS.flatMap((group) => group.toolIds),
		];
		expect([...new Set(ids)].filter((id) => !getToolById(id))).toEqual([]);
	});

	it("gives every directed link a place among the six shown", () => {
		for (const [id, targets] of Object.entries(DIRECTED_LINKS)) {
			const shown = getRelatedTools(getToolById(id)!, 6).map((tool) => tool.id);
			expect(shown).toEqual(expect.arrayContaining([...targets]));
		}
	});

	it("never lists the page itself or a tool twice", () => {
		for (const tool of getAllTools()) {
			const ids = getRelatedTools(tool, 6).map((related) => related.id);
			expect(ids).not.toContain(tool.id);
			expect(new Set(ids).size).toBe(ids.length);
		}
	});
});

describe("hub ItemList JSON-LD", () => {
	it("names only tools that are offered to search engines", () => {
		const indexable = new Set(getAllTools().filter(isIndexableTool).map((tool) => buildCanonicalUrl(tool.route)));
		let listed = 0;
		for (const key of ["pdf", "image", "text", "audio", "video", "seo", "developer", "calculators", "utilities", "youtube"]) {
			const { mainEntity } = generateCollectionPageSchema(key);
			if (!mainEntity) continue;
			expect(mainEntity.numberOfItems).toBe(mainEntity.itemListElement.length);
			for (const item of mainEntity.itemListElement) expect(indexable.has(item.url)).toBe(true);
			listed += mainEntity.itemListElement.length;
		}
		expect(listed).toBeGreaterThan(0);
	});
});
