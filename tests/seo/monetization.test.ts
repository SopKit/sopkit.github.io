import { describe, expect, it } from "bun:test";
import { getMonetizationDecision, monetizationRules } from "@/data/monetization";
import { constructToolMetadata } from "@/seo/metadata";
import { getAllTools, isIndexableTool } from "@/lib/tools";

const tools = getAllTools();
const byId = new Map(tools.map((tool) => [tool.id, tool]));
const decide = (id: string) => getMonetizationDecision({ slug: id, category: byId.get(id)?.category });

describe("which tools search engines may list", () => {
	it("lists tools that only work on the visitor's own files or text, without ads", () => {
		for (const id of [
			"file-hash", "hash-generator", "key-pair-generator", "rsa-key-generator", "ssh-key-generator", "passphrase-generator",
			"pin-generator", "random-hex", "random-string", "secret-generator", "password-generator",
			"og-image-maker", "social-image-maker", "social-image-resizer", "profile-picture-maker", "instagram-post-image",
			"instagram-story-image", "x-post-image", "x-header-image", "linkedin-post-image", "linkedin-banner-image",
			"youtube-thumbnail-image", "youtube-banner-image",
			"social-character-counter", "line-break-formatter", "hashtag-formatter", "thread-splitter",
			"youtube-embed-code-generator", "youtube-money-calculator", "youtube-subscribe-link-generator",
			"youtube-timestamp-link-generator", "youtube-title-length-checker", "youtube-title-generator", "youtube-description-generator",
			"ai-token-counter",
		]) {
			expect(byId.has(id), id).toBe(true);
			expect(decide(id), id).toMatchObject({ indexable: true, adsAllowed: false });
		}
	});

	it("keeps downloaders and tools that ask for a secret out", () => {
		for (const { id } of tools) {
			if (/downloader|api-key-tester|credit-card|encrypt|decrypt|totp|change-password|password-strength|jwt/.test(id) && !/^(bcrypt|encryption-)/.test(id)) {
				expect(decide(id).indexable, id).toBe(false);
			}
		}
	});

	it("allows no slug that names a downloader or a secret", () => {
		const forbidden = /download|saver|api-key|credit-card|encrypt|decrypt|aes-|totp|otp-|breach|strength|jwt|change-password/;
		expect(monetizationRules.indexableAdFreeSlugs.filter((slug) => forbidden.test(slug))).toEqual([]);
	});

	it("keeps the tools on the noindex list out of search results and out of the sitemap rule", () => {
		for (const id of monetizationRules.noindexSlugs) {
			const tool = byId.get(id);
			expect(tool, id).toBeDefined();
			expect(decide(id), id).toMatchObject({ indexable: false, adsAllowed: false });
			// The sitemap, the feed, the hubs and the robots tag all ask one of these two.
			expect(isIndexableTool(tool!), id).toBe(false);
			expect(constructToolMetadata({ id, name: tool!.name, description: tool!.description, route: tool!.route, category: tool!.category }).robots, id).toEqual({ index: false, follow: true });
		}
	});

	it("names each slug once and only tools that exist", () => {
		const listed = [...monetizationRules.indexableAdFreeSlugs, ...monetizationRules.noindexSlugs];
		expect(listed.filter((slug, i) => listed.indexOf(slug) !== i || !byId.has(slug))).toEqual([]);
	});

	it("leaves ordinary tools alone", () => {
		expect(getMonetizationDecision({ slug: "word-counter", category: "text" })).toMatchObject({ safety: "safe", indexable: true, adsAllowed: true });
		expect(getMonetizationDecision({ slug: "og-image-maker", category: "social", overrideSafety: "risky" }).indexable).toBe(false);
	});
});
