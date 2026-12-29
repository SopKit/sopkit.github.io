#!/usr/bin/env node
/**
 * Wraps the body of every exported page in Cloudflare's `email_off` markers.
 *
 * Cloudflare Email Obfuscation rewrites anything shaped like an address in the
 * served HTML. It turned `@sopkit/base64@1.0.2` into "[email protected]",
 * pointed mailto links at a URL that 404s for crawlers, and made React report
 * hydration errors because the markup no longer matched.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OFF = "<!--email_off-->";
const ON = "<!--/email_off-->";

export function disableEmailObfuscation(html) {
	if (html.includes(OFF)) return html;
	const open = /<body\b[^>]*>/.exec(html);
	const close = html.lastIndexOf("</body>");
	if (!open || close === -1) return html;
	const start = open.index + open[0].length;
	return html.slice(0, start) + OFF + html.slice(start, close) + ON + html.slice(close);
}

function main() {
	const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
	let changed = 0;
	for (const entry of readdirSync(outDir, { recursive: true, withFileTypes: true })) {
		if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
		const file = path.join(entry.parentPath, entry.name);
		const html = readFileSync(file, "utf8");
		const next = disableEmailObfuscation(html);
		if (next !== html) {
			writeFileSync(file, next);
			changed++;
		}
	}
	if (changed === 0) throw new Error("disable-email-obfuscation: no exported HTML was updated");
	console.log(`Disabled Cloudflare email obfuscation on ${changed} pages.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
