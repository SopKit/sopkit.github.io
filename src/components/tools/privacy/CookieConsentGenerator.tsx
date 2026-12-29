"use client";

import { useMemo, useState } from "react";
import { Cookie } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, ErrorText, SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { bannerCode, CATEGORIES, checkOptions, DEFAULT_OPTIONS, exampleTags, type BannerOptions } from "@/lib/privacy/consent-snippet";
import { TextField, TextOutput } from "./parts";

export default function CookieConsentGenerator() {
	const [options, setOptions] = useState<BannerOptions>(DEFAULT_OPTIONS);
	const [round, setRound] = useState(0);
	const set = <K extends keyof BannerOptions>(key: K, value: BannerOptions[K]) => setOptions((o) => ({ ...o, [key]: value }));
	const problem = checkOptions(options);
	const code = useMemo(() => (problem ? "" : bannerCode(options)), [options, problem]);
	const preview = useMemo(() => `<!doctype html><html><head><meta name="viewport" content="width=device-width">${code}</head><body style="margin:0;padding:20px;font:15px/1.6 system-ui,sans-serif;background:#f3f4f6;color:#374151"><p>Your page is here.</p><p><a href="#cookie-settings">Cookie settings</a></p></body></html>`, [code]);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<Cookie className="h-4 w-4" aria-hidden="true" />} title="Banner" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Website or company name" value={options.company} onChange={(e) => set("company", e.target.value)} autoComplete="off" />
					<ToolField label="Address of your privacy policy" value={options.policyUrl} onChange={(e) => set("policyUrl", e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
				</div>
				<TextField id="consent-message" label="Text" value={options.message} onChange={(v) => set("message", v)} />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Choice
						id="consent-layout"
						label="Position"
						value={options.layout}
						onChange={(v) => set("layout", v)}
						options={[
							{ value: "bottom", label: "Bar at the bottom" },
							{ value: "top", label: "Bar at the top" },
							{ value: "corner", label: "Box in the corner" },
							{ value: "center", label: "Box in the middle" },
						]}
					/>
					<Choice
						id="consent-theme"
						label="Colours"
						value={options.theme}
						onChange={(v) => set("theme", v)}
						options={[
							{ value: "auto", label: "Same as the visitor's system" },
							{ value: "light", label: "Light" },
							{ value: "dark", label: "Dark" },
						]}
					/>
					<ToolField label="Button colour" value={options.accent} onChange={(e) => set("accent", e.target.value.trim())} autoComplete="off" spellCheck={false} hint="As # and six hex digits. The label turns black or white by itself." />
					<Choice
						id="consent-months"
						label="Ask again after"
						value={String(options.months)}
						onChange={(v) => set("months", Number(v))}
						options={["3", "6", "12"].map((m) => ({ value: m, label: `${m} months` }))}
					/>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="What needs permission" subtitle="List only what your site really uses. Each one starts switched off for the visitor." />
				{CATEGORIES.map((c) => (
					<SwitchRow
						key={c.id}
						id={`consent-${c.id}`}
						label={c.label}
						hint={`To ${c.purpose}.`}
						checked={options.categories.includes(c.id)}
						onChange={(on) => set("categories", CATEGORIES.filter((x) => (x.id === c.id ? on : options.categories.includes(x.id))).map((x) => x.id))}
					/>
				))}
				<SwitchRow id="consent-gpc" label="Respect Global Privacy Control" hint="Keeps marketing off for returning visitors whose browser sends this signal. Privacy laws in California and some other US states require it." checked={options.gpc} onChange={(v) => set("gpc", v)} />
				<SwitchRow id="consent-google" label="Google Consent Mode v2" hint="Also tells Google tags whether they may use cookies. Switch it on only if you use Google Analytics or Google Ads." checked={options.googleConsentMode} onChange={(v) => set("googleConsentMode", v)} />
				{problem && <ErrorText>{problem}</ErrorText>}
			</ToolPanel>
			{!problem && (
				<>
					<ToolPanel>
						<div className="flex flex-wrap items-start justify-between gap-2">
							<ToolSectionTitle title="Try it" subtitle="This is the generated code at work. Press its buttons, then Cookie settings." />
							<Button type="button" variant="outline" size="sm" className="min-h-9" onClick={() => setRound((n) => n + 1)}>
								Show banner again
							</Button>
						</div>
						{/* Without allow-same-origin the code cannot reach this page or its storage. */}
						<iframe key={round} title="Banner preview" srcDoc={preview} sandbox="allow-scripts" className="block h-[420px] w-full rounded-(--radius-container) border border-(--color-border) bg-white" />
					</ToolPanel>
					<ToolPanel>
						<TextOutput label="1. Banner code for the start of head" text={code} fileName="cookie-banner.html" what="the banner code" mono />
						<TextOutput label="2. Changes to your own page" text={exampleTags(options.categories)} fileName="cookie-tags.html" what="the example tags" mono />
						<p className="text-sm text-(--color-text-secondary)">The banner cannot stop code that it does not know. Every statistics, advertising, video or map script must be changed as in step 2, or it runs before anybody has agreed.</p>
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
