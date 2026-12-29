/** Builds the preview page for an HTML email and lists code that Gmail drops. */

export interface PreviewOptions {
	html: string;
	dark: boolean;
	/** Remote pictures are off by default, as in many mail programs. They are also what tells a sender that a mail was opened. */
	images: boolean;
}

export const isHtml = (text: string) => /<\/?[a-z][^>]*>/i.test(text);

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function previewDocument({ html, dark, images }: PreviewOptions): string {
	const policy = `default-src 'none'; style-src 'unsafe-inline'${images ? " https:" : ""}; img-src data:${images ? " https: http:" : ""}; font-src data:${images ? " https:" : ""}`;
	const head = `<meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="${dark ? "dark" : "light"}"><style>body{margin:0;padding:12px;font:15px/1.5 Arial,sans-serif;${dark ? "background:#1f1f1f;color:#e8eaed" : "background:#fff;color:#202124"};overflow-wrap:anywhere}${dark ? "a{color:#8ab4f8}" : ""}img{max-width:100%}</style>`;
	const body = isHtml(html) ? html.replace(/<script[\s\S]*?<\/script>/gi, "") : `<div style="white-space:pre-wrap">${escapeHtml(html)}</div>`;
	return `<!doctype html><html><head>${head}</head><body>${body}</body></html>`;
}

export interface HtmlNote {
	title: string;
	detail: string;
}

/** Gmail's documented rules: developers.google.com/workspace/gmail/design/css */
export function gmailNotes(html: string): HtmlNote[] {
	if (!isHtml(html)) return [];
	const notes: HtmlNote[] = [];
	const add = (title: string, detail: string) => notes.push({ title, detail });
	const bytes = new TextEncoder().encode(html).length;
	const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
	const css = styles.map((m) => m[1]).join("\n");
	const bodyAt = html.search(/<body\b/i);
	if (bytes > 100_000) add(`${Math.round(bytes / 1024)} KB of code`, "Gmail cuts long messages and hides the rest behind a link. Senders report the limit at about 102 KB of HTML.");
	if (css.length > 16_384) add(`${css.length.toLocaleString("en-US")} characters in style blocks`, "Gmail reads at most 16,384 and drops the block that goes over.");
	if (styles.some((m) => bodyAt >= 0 && (m.index ?? 0) > bodyAt)) add("A <style> block inside <body>", "Gmail removes it. Move it into <head>.");
	if (/<link\b[^>]*stylesheet/i.test(html) || /@import\b/i.test(css)) add("External style sheet", "Gmail removes <link> and @import. Write the styles into the message.");
	if (/@font-face/i.test(css)) add("@font-face", "Gmail removes web fonts. Name a common font as the fallback.");
	if (/prefers-color-scheme/i.test(css)) add("prefers-color-scheme", "Gmail removes these rules and uses its own dark theme.");
	if (/@media[^{]*[<>]=?/i.test(css)) add("Media query with < or >", "Gmail drops the whole style block. Write (max-width: 600px).");
	if (/<script\b/i.test(html)) add("<script>", "Mail programs do not run scripts.");
	if (/<form\b/i.test(html)) add("<form>", "Many programs block forms in email. Link to a page with the form.");
	const imgs = html.match(/<img\b[^>]*>/gi) ?? [];
	const noAlt = imgs.filter((t) => !/\balt\s*=/i.test(t)).length;
	if (noAlt > 0) add(`${noAlt} of ${imgs.length} pictures without alt text`, "While pictures are blocked, the reader sees only that text.");
	const sources = imgs.map((t) => t.match(/\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)).map((m) => (m?.[1] ?? m?.[2] ?? m?.[3] ?? "").trim());
	if (sources.some((s) => s && !/^(?:https?:|data:|cid:|\{)/i.test(s))) add("A picture with a relative address", "It works on your computer only. Use a full https:// address.");
	return notes;
}
