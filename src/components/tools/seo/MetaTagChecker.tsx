"use client";

import { useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/tools/seo/HeadTagOutput";
import { SearchResultPreview } from "@/components/tools/seo/SearchResultPreview";
import { useTextMeasure } from "@/components/tools/seo/useTextMeasure";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SOPKIT_MEDIA_API_URL } from "@/constants/config";
import { checkPage, countLevels, type Finding, type Level, normaliseAddress, type PageFacts, reportText } from "@/lib/seo-tools/page-check";
import { DESCRIPTION_LIMIT, TITLE_LIMIT } from "@/lib/seo-tools/text-width";

interface InspectorReply {
	error?: string;
	finalUrl?: string;
	status?: number;
	elapsedMs?: number;
	redirectChain?: { url?: string; status?: number }[];
	title?: string;
	description?: string;
	canonical?: string;
	robots?: string;
	ogTitle?: string;
	ogDescription?: string;
	ogImage?: string;
	twitterCard?: string;
	h1Count?: number;
	h2Count?: number;
	imageCount?: number;
	imgsWithAlt?: number;
	wordCount?: number;
}

interface Report {
	facts: PageFacts;
	findings: Finding[];
}

const HOST = SOPKIT_MEDIA_API_URL.replace(/^https?:\/\//, "").replace(/\/.*$/, "");

/** The inspector returns attribute text as written, such as "Fish &amp; chips". */
function decode(value: string | undefined): string {
	if (!value) return "";
	if (!value.includes("&")) return value.trim();
	return (new DOMParser().parseFromString(value.replace(/</g, "&lt;"), "text/html").documentElement.textContent ?? "").replace(/\s+/g, " ").trim();
}

function factsFromReply(url: string, data: InspectorReply): PageFacts {
	return {
		source: "live",
		url,
		finalUrl: data.finalUrl,
		status: data.status,
		elapsedMs: data.elapsedMs,
		redirects: (data.redirectChain ?? []).map((hop) => ({ url: hop.url ?? "", status: hop.status ?? 0 })),
		title: decode(data.title),
		description: decode(data.description),
		canonical: decode(data.canonical),
		robots: decode(data.robots),
		ogTitle: decode(data.ogTitle),
		ogDescription: decode(data.ogDescription),
		ogImage: decode(data.ogImage),
		twitterCard: decode(data.twitterCard),
		h1Count: data.h1Count ?? 0,
		h2Count: data.h2Count ?? 0,
		imageCount: data.imageCount ?? 0,
		imgsWithAlt: data.imgsWithAlt ?? 0,
		wordCount: data.wordCount ?? 0,
	};
}

/** Names of every @type in a JSON-LD value, looking inside arrays and @graph only. */
function typesOf(value: unknown): string[] {
	if (Array.isArray(value)) return value.flatMap(typesOf);
	if (!value || typeof value !== "object") return [];
	const node = value as Record<string, unknown>;
	const own = [node["@type"]].flat().filter((type): type is string => typeof type === "string");
	return [...own, ...typesOf(node["@graph"])];
}

function factsFromHtml(html: string, url: string): PageFacts {
	const page = new DOMParser().parseFromString(html, "text/html");
	const all = (selector: string) => Array.from(page.querySelectorAll(selector));
	const content = (selector: string) => page.querySelector(selector)?.getAttribute("content")?.trim() ?? "";
	const images = all("img");
	const titles = all("title").filter((node) => !node.closest("svg"));
	const jsonLdTypes: string[] = [];
	let jsonLdErrors = 0;
	for (const node of all('script[type="application/ld+json" i]')) {
		try {
			jsonLdTypes.push(...typesOf(JSON.parse(node.textContent ?? "")));
		} catch {
			jsonLdErrors++;
		}
	}
	const facts: PageFacts = {
		source: "paste",
		url,
		title: titles[0]?.textContent?.replace(/\s+/g, " ").trim() ?? "",
		description: content('meta[name="description" i]'),
		canonical: page.querySelector('link[rel~="canonical" i]')?.getAttribute("href")?.trim() ?? "",
		robots: all('meta[name="robots" i], meta[name="googlebot" i]')
			.map((node) => node.getAttribute("content")?.trim())
			.filter(Boolean)
			.join(", "),
		ogTitle: content('meta[property="og:title" i]'),
		ogDescription: content('meta[property="og:description" i]'),
		ogImage: content('meta[property="og:image" i], meta[property="og:image:url" i]'),
		twitterCard: content('meta[name="twitter:card" i], meta[property="twitter:card" i]'),
		h1Count: all("h1").length,
		h2Count: all("h2").length,
		imageCount: images.length,
		imgsWithAlt: images.filter((image) => image.getAttribute("alt")?.trim()).length,
		imgsDecorative: images.filter((image) => image.hasAttribute("alt") && !image.getAttribute("alt")?.trim()).length,
		wordCount: 0,
		viewport: content('meta[name="viewport" i]'),
		lang: page.documentElement.getAttribute("lang")?.trim() ?? "",
		charset: page.querySelector("meta[charset]")?.getAttribute("charset")?.trim() ?? content('meta[http-equiv="content-type" i]'),
		titleCount: titles.length,
		descriptionCount: all('meta[name="description" i]').length,
		canonicalCount: all('link[rel~="canonical" i]').length,
		jsonLdTypes: [...new Set(jsonLdTypes)],
		jsonLdErrors,
		hreflang: all('link[rel~="alternate" i][hreflang]').length,
	};
	for (const node of all("script, style, noscript, template, svg")) node.remove();
	// Without a gap, "<h1>One</h1><p>Two</p>" would count as the single word "OneTwo".
	for (const node of all("address, article, aside, blockquote, br, dd, div, dt, footer, h1, h2, h3, h4, h5, h6, header, li, main, nav, option, p, pre, section, td, th")) node.after(" ");
	facts.wordCount = (page.body?.textContent ?? "").split(/\s+/).filter(Boolean).length;
	return facts;
}

const LEVELS: { level: Level; title: string }[] = [
	{ level: "fix", title: "Fix" },
	{ level: "look", title: "Look at" },
	{ level: "ok", title: "Fine" },
];

export default function MetaTagChecker() {
	const [mode, setMode] = useState("live");
	const [address, setAddress] = useState("");
	const [html, setHtml] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [report, setReport] = useState<Report | null>(null);
	const request = useRef<AbortController | null>(null);
	const measure = useTextMeasure();

	useEffect(() => () => request.current?.abort(), []);

	const show = (facts: PageFacts) => setReport({ facts, findings: checkPage(facts) });

	const inspect = async (typed: string) => {
		const url = normaliseAddress(typed);
		if (!url) {
			setError("Enter a full page address, such as https://example.com/about.");
			return;
		}
		request.current?.abort();
		const controller = new AbortController();
		request.current = controller;
		setAddress(url);
		setError("");
		setReport(null);
		setBusy(true);
		try {
			const response = await fetch(`${SOPKIT_MEDIA_API_URL.replace(/\/+$/, "")}/v1/net/meta?url=${encodeURIComponent(url)}`, { signal: controller.signal });
			// A page that cannot be reached comes back as plain text, not JSON.
			const data = (await response.json().catch(() => null)) as InspectorReply | null;
			if (response.status === 429) throw new Error("Too many checks in one minute. Wait a minute, then try again.");
			if (!data || (!response.ok && !data.error)) throw new Error("That page could not be read. It may be offline, block automated visits, or not be an HTML page. Open it in your browser, view its source and use the “Paste HTML” tab.");
			if (data.error) throw new Error(`${data.error.replace(/\.?$/, ".")} You can still use the “Paste HTML” tab.`);
			show(factsFromReply(url, data));
		} catch (problem) {
			if (controller.signal.aborted) return;
			setError(problem instanceof TypeError ? "The checking server did not answer. Check your connection, or use the “Paste HTML” tab, which needs no server." : problem instanceof Error ? problem.message : "The check failed.");
		} finally {
			if (request.current === controller) setBusy(false);
		}
	};

	const checkPasted = () => {
		if (!/<\w/.test(html)) {
			setReport(null);
			setError("No HTML tags were found. In your browser choose View page source, select all, copy, and paste it here.");
			return;
		}
		setError("");
		show(factsFromHtml(html, normaliseAddress(address) ?? ""));
	};

	const counts = report ? countLevels(report.findings) : null;
	const name = report ? report.facts.finalUrl || report.facts.url || "pasted HTML" : "";

	return (
		<ToolShell>
			<ToolPanel>
				<ToolModeTabs
					ariaLabel="Where the page comes from"
					value={mode}
					onChange={(value) => {
						request.current?.abort();
						setBusy(false);
						setMode(value);
						setError("");
						setReport(null);
					}}
					tabs={[
						{ value: "live", label: "Live address" },
						{ value: "paste", label: "Paste HTML" },
					]}
				/>
				<form
					className="space-y-4"
					onSubmit={(event) => {
						event.preventDefault();
						if (mode === "live") void inspect(address);
						else checkPasted();
					}}
				>
					{mode === "live" ? (
						<ToolField
							label="Page address"
							inputMode="url"
							autoComplete="url"
							placeholder="https://example.com/about"
							value={address}
							error={error || undefined}
							hint={`The address is sent to our server, ${HOST}, which fetches the page for you.`}
							onChange={(event) => setAddress(event.target.value)}
						/>
					) : (
						<>
							<ToolField label="Page source" error={error || undefined} hint="Read in this tab. Nothing is sent anywhere.">
								<Textarea rows={8} spellCheck={false} className="font-mono text-sm" placeholder="<!doctype html> …" value={html} onChange={(event) => setHtml(event.target.value)} />
							</ToolField>
							<ToolField label="Its address (optional, to compare with the canonical)" inputMode="url" value={address} onChange={(event) => setAddress(event.target.value)} />
						</>
					)}
					<div className="flex flex-wrap gap-3">
						<Button type="submit" disabled={busy}>
							{busy ? "Checking" : "Check tags"}
						</Button>
						{mode === "live" && (
							<Button type="button" variant="outline" disabled={busy} onClick={() => void inspect("https://example.com/")}>
								Try example.com
							</Button>
						)}
					</div>
				</form>
			</ToolPanel>

			{report && counts ? (
				<>
					<ToolPanel>
						<ToolSectionTitle title="Result" subtitle={name} />
						<p role="status" className="font-semibold">
							{counts.fix} to fix, {counts.look} to look at, {counts.ok} fine
						</p>
						{report.facts.status !== undefined && report.facts.elapsedMs !== undefined && <p className="text-sm text-(--color-text-secondary)">Our server read the page in {report.facts.elapsedMs} ms. Your own visit may be faster or slower.</p>}
						{(report.facts.title || report.facts.description) && <SearchResultPreview title={report.facts.title} address={report.facts.canonical || name} description={report.facts.description} titleLimit={TITLE_LIMIT} descriptionLimit={DESCRIPTION_LIMIT} measure={measure} />}
						<div className="flex flex-wrap gap-3">
							<CopyButton text={reportText(report.findings, name, false)} label="Copy report" />
							<CopyButton text={reportText(report.findings, name, true)} label="Copy as Markdown" />
						</div>
					</ToolPanel>
					{LEVELS.map(({ level, title }) => {
						const items = report.findings.filter((finding) => finding.level === level);
						if (!items.length) return null;
						return (
							<ToolPanel key={level}>
								<ToolSectionTitle title={`${title} (${items.length})`} />
								<dl className="divide-y divide-(--color-border)">
									{items.map((item) => (
										<div key={item.name} className="space-y-1 py-3 text-sm first:pt-0 last:pb-0">
											<dt className="font-semibold">{item.name}</dt>
											<dd className="whitespace-pre-line break-words [overflow-wrap:anywhere]">{item.value}</dd>
											{item.note && <dd className="text-(--color-text-secondary)">{item.note}</dd>}
										</div>
									))}
								</dl>
							</ToolPanel>
						);
					})}
				</>
			) : (
				<ToolPanel>
					<ToolSectionTitle title="What gets checked" />
					<ul className="ml-5 list-disc space-y-1 text-sm">
						<li>Title and meta description, with their width in a search result</li>
						<li>Canonical address and robots tag</li>
						<li>Open Graph and X card tags used for shared links</li>
						<li>H1 and H2 count, image alt text, words in the HTML</li>
						<li>With pasted HTML only: viewport, language, character set, JSON-LD, hreflang and tags that appear twice</li>
					</ul>
					<p className="text-sm text-(--color-text-secondary)">This tool reads one page. It does not look up your position in Google.</p>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
