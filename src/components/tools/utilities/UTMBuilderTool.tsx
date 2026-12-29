"use client";

import { RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton, ErrorNote, NoteList, ResultHeader, SaveButton, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { writeCsv } from "@/lib/csv/table";
import { analyticsChannel, tagAddress, tidyValue, UTM_NAMES, utmNotes, type UtmValues } from "@/lib/text/utm";
import { QrPanel } from "./QrPanel";

const EMPTY: UtmValues = { source: "", medium: "", campaign: "", id: "", term: "", content: "" };
const START: UtmValues = { ...EMPTY, source: "newsletter", medium: "email", campaign: "spring_sale" };
const START_ADDRESS = "https://example.com/spring";

const PRESETS: { name: string; source: string; medium: string }[] = [
	{ name: "Newsletter", source: "newsletter", medium: "email" },
	{ name: "Instagram bio", source: "instagram", medium: "social" },
	{ name: "WhatsApp message", source: "whatsapp", medium: "social" },
	{ name: "Google Ads", source: "google", medium: "cpc" },
	{ name: "Printed QR code", source: "flyer", medium: "qr" },
];

const FIELDS: { key: keyof UtmValues; label: string; hint: string; placeholder: string }[] = [
	{ key: "source", label: "Source", hint: "utm_source: the site or list that sends the visitor", placeholder: "newsletter" },
	{ key: "medium", label: "Medium", hint: "utm_medium: the kind of traffic", placeholder: "email" },
	{ key: "campaign", label: "Campaign", hint: "utm_campaign: the promotion", placeholder: "spring_sale" },
	{ key: "content", label: "Content (optional)", hint: "utm_content: which button or picture was pressed", placeholder: "top_button" },
	{ key: "term", label: "Term (optional)", hint: "utm_term: the keyword of a paid search ad", placeholder: "running shoes" },
	{ key: "id", label: "Campaign ID (optional)", hint: "utm_id: needed to import costs into Google Analytics", placeholder: "abc123" },
];

export default function UTMBuilderTool() {
	const [addresses, setAddresses] = useState(START_ADDRESS);
	const [values, setValues] = useState<UtmValues>(START);
	const [tidy, setTidy] = useState(false);

	const lines = useMemo(() => addresses.split(/\r?\n/).map((line) => line.trim()).filter(Boolean), [addresses]);
	const { links, problems } = useMemo(() => {
		const links: { from: string; to: string }[] = [];
		const problems: string[] = [];
		for (const line of lines) {
			try {
				links.push({ from: line, to: tagAddress(line, values, { tidy }) });
			} catch (error) {
				problems.push(error instanceof Error ? error.message : String(error));
			}
		}
		return { links, problems };
	}, [lines, values, tidy]);
	const notes = lines.length ? utmNotes(values, lines, tidy) : [];
	const [source, medium] = tidy ? [tidyValue(values.source), tidyValue(values.medium)] : [values.source, values.medium];
	const channel = analyticsChannel(source, medium);
	const set = (changes: Partial<UtmValues>) => setValues((current) => ({ ...current, ...changes }));
	const all = links.map((link) => link.to).join("\n");

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Address of your page" fieldId="utm-address" hint="One on each line tags several pages at once.">
					<Textarea id="utm-address" value={addresses} onChange={(event) => setAddresses(event.target.value)} spellCheck={false} autoCapitalize="off" className="min-h-16 break-all font-mono text-sm" placeholder="https://example.com/spring" />
				</ToolField>
				{problems.length > 0 && <ErrorNote>{problems.slice(0, 5).join(" ")}</ErrorNote>}
				<div className="space-y-2">
					<p className="text-sm text-(--color-text-secondary)">Where will you share it?</p>
					<div className="flex flex-wrap gap-2">
						{PRESETS.map((preset) => (
							<Button key={preset.name} type="button" size="sm" variant="outline" aria-pressed={values.source === preset.source && values.medium === preset.medium} onClick={() => set({ source: preset.source, medium: preset.medium })}>
								{preset.name}
							</Button>
						))}
					</div>
				</div>
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{FIELDS.map((field) => (
						<ToolField key={field.key} label={field.label} fieldId={`utm-${field.key}`} hint={field.hint} value={values[field.key]} onChange={(event) => set({ [field.key]: event.target.value })} placeholder={field.placeholder} autoComplete="off" autoCapitalize="off" spellCheck={false} />
					))}
				</div>
				<SwitchRow id="utm-tidy" label="Write values in lower case, with _ for spaces" checked={tidy} onChange={setTidy} />
				<div>
					<Button type="button" size="sm" variant="ghost" onClick={() => { setAddresses(""); setValues(EMPTY); }}>
						<RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear all
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title={<span role="status">{links.length === 1 ? "Your campaign link" : `${links.length} campaign links`}</span>}>
					<CopyButton text={all} label={links.length > 1 ? "Copy all" : "Copy link"} variant="default" />
					{links.length > 1 && <SaveButton content={writeCsv([["page", ...Object.values(UTM_NAMES), "link"], ...links.map((link) => [link.from, ...(Object.keys(UTM_NAMES) as (keyof UtmValues)[]).map((key) => (tidy ? tidyValue(values[key]) : values[key].trim())), link.to])], { delimiter: ",", newline: "\r\n", bom: true })} name="campaign-links.csv" type="text/csv;charset=utf-8" label="Download .csv" />}
				</ResultHeader>
				<Textarea readOnly aria-label="Campaign links" value={all} spellCheck={false} className="min-h-24 bg-(--color-background-muted) font-mono text-sm break-all" placeholder="Enter the address of your page to get the link" />
				{channel && links.length > 0 && <p className="text-sm text-(--color-text-primary)">Google Analytics 4 channel for this medium: {channel}.</p>}
				<NoteList notes={notes} />
			</ToolPanel>
			{links.length === 1 && (
				<ToolPanel>
					<ToolSectionTitle>QR code of the link</ToolSectionTitle>
					<QrPanel link={links[0].to} fileName="campaign-link-qr.png" />
				</ToolPanel>
			)}
		</ToolShell>
	);
}
