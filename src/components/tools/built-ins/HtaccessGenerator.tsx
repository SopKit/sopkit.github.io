"use client";

import { useState } from "react";
import { AdviceList, CodeOutput, PickField, SwitchRow } from "@/components/tools/seo/HeadTagOutput";
import { ToolField, ToolModeTabs, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { domainRules, httpsRules, pageRules, type RedirectMode, type RuleResult, wwwRules } from "@/lib/seo-tools/redirect-rules";

const SAMPLE_PAGES = "/old-price-list /pricing\n/2019/diwali-sale.html https://example.com/offers\n/shop?id=42 /products/brass-lamp";

const STATUS_OPTIONS = [
	{ value: "301", label: "301: moved for good" },
	{ value: "302", label: "302: temporary" },
	{ value: "307", label: "307: temporary, forms keep POST" },
	{ value: "308", label: "308: moved for good, forms keep POST" },
];

export default function HtaccessGenerator() {
	const [mode, setMode] = useState<RedirectMode>("pages");
	const [status, setStatus] = useState("301");
	const [pages, setPages] = useState(SAMPLE_PAGES);
	const [wholeFolders, setWholeFolders] = useState(false);
	const [behindProxy, setBehindProxy] = useState(false);
	const [domain, setDomain] = useState("example.com");
	const [prefer, setPrefer] = useState("bare");
	const [oldDomain, setOldDomain] = useState("old-example.com");
	const [newDomain, setNewDomain] = useState("example.com");
	const [keepPath, setKeepPath] = useState(true);

	let result: RuleResult;
	if (mode === "pages") result = pageRules(pages, status, wholeFolders);
	else if (mode === "https") result = httpsRules(status, behindProxy);
	else if (mode === "www") result = wwwRules(domain, prefer === "www" ? "www" : "bare", status);
	else result = domainRules(oldDomain, newDomain, keepPath, status);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolModeTabs
					ariaLabel="Kind of redirect"
					value={mode}
					onChange={(value) => setMode(value as RedirectMode)}
					tabs={[
						{ value: "pages", label: "Pages" },
						{ value: "https", label: "HTTPS" },
						{ value: "www", label: "www" },
						{ value: "domain", label: "New domain" },
					]}
				/>
				{mode === "pages" && (
					<>
						<ToolField label="Old and new addresses, one pair on each line" hint="Old path, a space, then the new path or full address. Two columns pasted from a spreadsheet work too.">
							<Textarea rows={6} spellCheck={false} className="font-mono text-sm" value={pages} onChange={(event) => setPages(event.target.value)} />
						</ToolField>
						<SwitchRow id="ht-folders" label="Include everything below each path" checked={wholeFolders} onChange={setWholeFolders} />
						<div>
							<Button type="button" variant="outline" onClick={() => setPages("")}>
								Clear the list
							</Button>
						</div>
					</>
				)}
				{mode === "https" && <SwitchRow id="ht-proxy" label="My site is behind Cloudflare, a load balancer or another proxy" checked={behindProxy} onChange={setBehindProxy} />}
				{mode === "www" && (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<ToolField label="Your domain" inputMode="url" value={domain} onChange={(event) => setDomain(event.target.value)} />
						<PickField
							id="ht-prefer"
							label="Address to keep"
							value={prefer}
							onChange={setPrefer}
							options={[
								{ value: "bare", label: "Without www" },
								{ value: "www", label: "With www" },
							]}
						/>
					</div>
				)}
				{mode === "domain" && (
					<>
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ToolField label="Old domain" inputMode="url" value={oldDomain} onChange={(event) => setOldDomain(event.target.value)} />
							<ToolField label="New domain" inputMode="url" value={newDomain} onChange={(event) => setNewDomain(event.target.value)} />
						</div>
						<SwitchRow id="ht-keep" label="Keep the path, so /about goes to /about" checked={keepPath} onChange={setKeepPath} />
					</>
				)}
				<PickField id="ht-status" label="Redirect type" value={status} onChange={setStatus} options={STATUS_OPTIONS} hint="Test with 302 first. Browsers remember a 301, which makes mistakes slow to undo." />
			</ToolPanel>
			<ToolPanel>
				<CodeOutput title="Rules for .htaccess" subtitle="Apache and LiteSpeed only. Nginx does not read this file." code={result.rules} empty={mode === "pages" ? "Add a pair of addresses to see its rule." : "Fill in the fields above to see the rules."} copyLabel="Copy rules" />
				<AdviceList advice={{ fix: result.problems, check: result.notes }} />
			</ToolPanel>
		</ToolShell>
	);
}
