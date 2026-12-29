import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

// The SopKit GitHub organisation has a repository named "icons" with Pages
// enabled. A project site owns its /<repo>/ path on sopkit.space, so files we
// put in public/icons deploy fine but every /icons/* URL returns 404.
describe("site icons", () => {
	test("no public/icons folder, because the SopKit/icons project site owns /icons/", () => {
		expect(existsSync(join(ROOT, "public/icons"))).toBe(false);
	});

	test("every icon the site references exists in public/", () => {
		const sources = [
			"src/app/layout.tsx",
			"src/app/(content)/blog/[slug]/page.tsx",
			"public/manifest.json",
			"public/browserconfig.xml",
			"public/opensearch.xml",
		];
		const missing: string[] = [];
		let checked = 0;
		for (const source of sources) {
			for (const [, path] of read(source).matchAll(/(\/(?:[\w-]+\/)*[\w-]*(?:icon|safari-pinned-tab)[\w-]*\.(?:png|svg|ico))/g)) {
				checked++;
				const file = path.replace(/^.*?(\/(?:app-icons|icons)\/)/, "$1");
				if (!existsSync(join(ROOT, "public", file))) missing.push(`${source}: ${path}`);
			}
		}
		expect(checked).toBeGreaterThan(15);
		expect(missing).toEqual([]);
	});
});
