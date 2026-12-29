// Turns the "related" lists of tool reviews into src/data/related-overrides.json,
// which getRelatedTools (src/lib/tools.ts) reads before anything else.
//
// Usage: node scripts/build-related-overrides.mjs <file-or-folder> [...more]
//
// Input: JSON files of the form
//   { "tools": { "<tool-id>": { "related": ["/route", ...], "verdict": "keep",
//                               "mergeInto": "/route" } } }
// Entries are merged into the existing file; a tool that is named again is
// replaced. Every route must belong to a registry tool. A route that is
// redirected, or that the same input merges into another page, is replaced by
// its target. Routes that cannot be resolved, noindex verdicts, repeats and
// links to the page itself are left out and listed. Existing entries go through
// the same check, so a tool that was removed later disappears here as well.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const MAX_RELATED = 6;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const clean = (route) => {
	const value = String(route).trim().replace(/^https?:\/\/[^/]+/, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
	return value.startsWith("/") ? value : `/${value}`;
};

/**
 * @param {Record<string, {related?: string[], verdict?: string, mergeInto?: string}>} reviews
 * @param {{id: string, route: string}[]} tools registry tools
 * @param {Record<string, string>} redirects route to route
 * @param {Record<string, string[]>} existing current overrides, by tool id
 */
export function buildOverrides(reviews, tools, redirects, existing = {}) {
	const idByRoute = new Map(tools.map((tool) => [clean(tool.route), tool.id]));
	const routeById = new Map(tools.map((tool) => [tool.id, clean(tool.route)]));
	const moved = new Map(Object.entries(redirects).map(([from, to]) => [clean(from), clean(to)]));
	const hidden = new Set();
	for (const [id, review] of Object.entries(reviews)) {
		const route = routeById.get(id);
		if (!route) continue;
		if (review.verdict === "merge" && review.mergeInto) moved.set(route, clean(review.mergeInto));
		if (review.verdict === "noindex") hidden.add(route);
	}

	const problems = [];
	const resolve = (owner, raw) => {
		let route = clean(raw);
		for (let hops = 0; moved.has(route) && hops < 5; hops++) route = moved.get(route);
		if (moved.has(route)) problems.push(`${owner}: ${raw} redirects in a loop`);
		else if (!idByRoute.has(route)) problems.push(`${owner}: ${raw} is not a registry route`);
		else if (hidden.has(route)) problems.push(`${owner}: ${raw} was judged noindex`);
		else return idByRoute.get(route);
		return null;
	};

	const wanted = { ...existing };
	for (const [id, review] of Object.entries(reviews)) {
		if (!routeById.has(id)) problems.push(`${id}: not a registry tool, list ignored`);
		else if (review.verdict === "merge") delete wanted[id];
		else if (review.related?.length) wanted[id] = review.related;
	}

	const overrides = {};
	for (const id of Object.keys(wanted).sort()) {
		if (!routeById.has(id)) continue;
		// Existing lists hold tool ids, reviews hold routes; both resolve here.
		const ids = wanted[id].map((entry) => resolve(id, routeById.get(entry) ?? entry)).filter((entry) => entry && entry !== id);
		const unique = [...new Set(ids)].slice(0, MAX_RELATED);
		if (unique.length) overrides[id] = unique;
	}
	return { overrides, problems };
}

function main() {
	const inputs = process.argv.slice(2).flatMap((input) =>
		fs.statSync(input).isDirectory()
			? fs.readdirSync(input).filter((name) => name.endsWith(".json")).sort().map((name) => path.join(input, name))
			: [input],
	);
	if (inputs.length === 0) {
		console.error("Usage: node scripts/build-related-overrides.mjs <file-or-folder> [...more]");
		process.exit(1);
	}

	const reviews = {};
	for (const file of inputs) {
		const { tools = {} } = readJson(file);
		for (const [id, review] of Object.entries(tools)) {
			if (reviews[id]) console.warn(`${id} is reviewed twice; ${path.basename(file)} wins`);
			reviews[id] = review;
		}
	}

	const registry = readJson(path.join(root, "src/constants/tools.json"));
	const tools = Object.values(registry.categories).flatMap((category) => category.tools ?? []);
	const redirectDir = path.join(root, "src/seo/redirects");
	const redirects = Object.fromEntries(
		fs.readdirSync(redirectDir)
			.filter((name) => name.endsWith(".json"))
			.flatMap((name) => readJson(path.join(redirectDir, name)).map(({ from, to }) => [from, to])),
	);
	const output = path.join(root, "src/data/related-overrides.json");
	const existing = fs.existsSync(output) ? readJson(output) : {};

	const { overrides, problems } = buildOverrides(reviews, tools, redirects, existing);
	fs.writeFileSync(output, `${JSON.stringify(overrides, null, "\t")}\n`);

	const links = Object.values(overrides).reduce((sum, list) => sum + list.length, 0);
	console.log(`Read ${inputs.length} files with ${Object.keys(reviews).length} tools.`);
	console.log(`Wrote ${path.relative(root, output)}: ${Object.keys(overrides).length} tools, ${links} links.`);
	if (problems.length) console.warn(`Left out ${problems.length}:\n  ${problems.join("\n  ")}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
