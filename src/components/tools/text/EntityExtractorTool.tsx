"use client";

import { Trash2 } from "lucide-react";
import { type ReactNode, useDeferredValue, useMemo, useState } from "react";
import { CopyButton, ErrorNote, ResultHeader, SaveButton, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { decodeCsv, writeCsv } from "@/lib/csv/table";
import { type Found, type FoundOrder, findDomains, findEmails, findIps, findLinks, findPhones, sortFound } from "@/lib/text/extract";

export type EntityMode = "email" | "phone" | "ip" | "domain" | "url";

interface Definition {
	one: string;
	many: string;
	column: string;
	file: string;
	sample: string;
	none: string;
}

const MODES: Record<EntityMode, Definition> = {
	email: {
		one: "e-mail address",
		many: "e-mail addresses",
		column: "email",
		file: "email-addresses",
		sample: 'Order questions: sales@example.com or Sales@Example.com\n<a href="mailto:press@example.org?subject=Hello">Press office</a>\nAnn Lee <ann.lee+news@mail.example.net>, banner@2x.png',
		none: "No e-mail address was found. An address needs an @ sign and a domain with a dot, such as ann@example.com.",
	},
	phone: {
		one: "phone number",
		many: "phone numbers",
		column: "phone",
		file: "phone-numbers",
		sample: "Priya: +91 98765 43210\nFront desk (415) 555-0137, ext. 12 is billing\nMumbai office 022-2345 6789\nInvoice of 2026-03-14, paid from 192.168.10.120",
		none: "No phone number was found. Lower the shortest length if you expect short local numbers.",
	},
	ip: {
		one: "IP address",
		many: "IP addresses",
		column: "ip",
		file: "ip-addresses",
		sample: '192.168.1.22 - - [14/Mar/2026:10:15:32] "GET / HTTP/1.1" 200\n8.8.8.8:53 answered in 12 ms\nClient [2606:4700:4700::1111]:443, gateway fe80::1%eth0\nProxy 10.0.0.10, proxy 10.0.0.2',
		none: "No IP address was found. An IPv4 address has four numbers from 0 to 255.",
	},
	domain: {
		one: "domain",
		many: "domains",
		column: "domain",
		file: "domains",
		sample: "https://www.example.com/search?q=test\nhelp@example.com\nDocs: https://docs.example.org/en and status.example.net\nShop: https://shop.example.co.uk/cart\nSee notes.txt",
		none: "No domain was found.",
	},
	url: {
		one: "link",
		many: "links",
		column: "url",
		file: "links",
		sample: "Read the guide (https://example.com/guide), then [sign up](https://example.org/join?ref=mail).\nMirror: www.example.net/files. Full list at https://example.com/guide\nOpen report.pdf from the mail of info@example.com",
		none: "No link was found. Links start with https:// or look like example.com/page.",
	},
};

const MAX_FILE = 20 * 1024 * 1024;
const SHOWN = 500;

export default function EntityExtractorTool({ mode }: { mode: EntityMode }) {
	const definition = MODES[mode];
	const [text, setText] = useState(definition.sample);
	const [order, setOrder] = useState<FoundOrder>("found");
	const [minimum, setMinimum] = useState<"7" | "8" | "10">("8");
	const [digitsOnly, setDigitsOnly] = useState(false);
	const [kind, setKind] = useState<"all" | "v4" | "v6">("all");
	const [publicOnly, setPublicOnly] = useState(false);
	const [keepWww, setKeepWww] = useState(false);
	const [emails, setEmails] = useState(true);
	const [mainOnly, setMainOnly] = useState(false);
	const [bare, setBare] = useState(true);
	const [fileError, setFileError] = useState("");
	const settled = useDeferredValue(text);

	const found = useMemo<Found[]>(() => {
		switch (mode) {
			case "email":
				return findEmails(settled);
			case "phone":
				return findPhones(settled, { minimum: Number(minimum), digitsOnly });
			case "ip":
				return findIps(settled, { kind, publicOnly });
			case "domain":
				return findDomains(settled, { keepWww, emails, main: mainOnly });
			case "url":
				return findLinks(settled, { bare });
		}
	}, [mode, settled, minimum, digitsOnly, kind, publicOnly, keepWww, emails, mainOnly, bare]);
	const items = useMemo(() => sortFound(found, order), [found, order]);
	const list = useMemo(() => items.map((item) => item.value).join("\n"), [items]);
	const csv = useMemo(
		() => writeCsv([[definition.column, "details", "times found"], ...items.map((item) => [item.value, item.detail, String(item.count)])], { delimiter: ",", newline: "\r\n", bom: true }),
		[items, definition.column],
	);
	const total = items.reduce((sum, item) => sum + item.count, 0);

	const open = async (file: File | undefined) => {
		if (!file) return;
		if (file.size > MAX_FILE) {
			setFileError(`${file.name} is larger than 20 MB.`);
			return;
		}
		try {
			setText(decodeCsv(new Uint8Array(await file.arrayBuffer())).text.replace(/^\ufeff/, ""));
			setFileError("");
		} catch {
			setFileError(`${file.name} is not a text file. Copy the text out of it and paste it here.`);
		}
	};

	const options: Record<EntityMode, ReactNode> = {
		email: null,
		phone: (
			<>
				<SelectField label="Shortest number" value={minimum} onChange={setMinimum} options={[{ value: "7", label: "7 digits" }, { value: "8", label: "8 digits" }, { value: "10", label: "10 digits" }]} />
				<SwitchRow id="extract-digits" label="Digits only" hint="+1 (415) 555-0137 becomes +14155550137" checked={digitsOnly} onChange={setDigitsOnly} />
			</>
		),
		ip: (
			<>
				<SelectField label="Version" value={kind} onChange={setKind} options={[{ value: "all", label: "IPv4 and IPv6" }, { value: "v4", label: "IPv4 only" }, { value: "v6", label: "IPv6 only" }]} />
				<SwitchRow id="extract-public" label="Public addresses only" hint="Leaves out home, office and test ranges" checked={publicOnly} onChange={setPublicOnly} />
			</>
		),
		domain: (
			<>
				<SwitchRow id="extract-main" label="Main domain only" hint="shop.example.co.uk becomes example.co.uk" checked={mainOnly} onChange={setMainOnly} />
				{!mainOnly && <SwitchRow id="extract-www" label="Keep www." checked={keepWww} onChange={setKeepWww} />}
				<SwitchRow id="extract-emails" label="Include domains of e-mail addresses" checked={emails} onChange={setEmails} />
			</>
		),
		url: <SwitchRow id="extract-bare" label="Links without https://" hint="Also finds example.com and www.example.com/page" checked={bare} onChange={setBare} />,
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ResultHeader title="Your text">
					<Button type="button" size="sm" variant="ghost" disabled={!text} onClick={() => { setText(""); setFileError(""); }}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</ResultHeader>
				<ToolField label="Text to search" fieldId="extract-input">
					<Textarea id="extract-input" value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} className="min-h-44 text-sm" placeholder="Paste a message, a web page, a log or a list" />
				</ToolField>
				{(text === definition.sample || !text.trim()) && (
					<ToolDropzone title="Open a text file" subtitle="TXT, CSV, HTML, LOG or another text file, up to 20 MB" accept="text/*,.csv,.log,.md,.html,.htm,.json,.xml,.eml,.vcf,.ics" onFiles={(files) => void open(files[0])} enablePaste={false} />
				)}
				{fileError && <ErrorNote>{fileError}</ErrorNote>}
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Order" value={order} onChange={setOrder} options={[{ value: "found", label: "As found in the text" }, { value: "alphabet", label: "A to Z" }, { value: "count", label: "Most frequent first" }]} />
					{options[mode]}
				</div>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title={<span role="status">{items.length.toLocaleString("en-US")} {items.length === 1 ? definition.one : definition.many}</span>}>
					<CopyButton text={list} label="Copy list" variant="default" />
					<SaveButton content={list} name={`${definition.file}.txt`} label="Download .txt" disabled={!items.length} />
					<SaveButton content={csv} name={`${definition.file}.csv`} type="text/csv;charset=utf-8" label="Download .csv" disabled={!items.length} />
				</ResultHeader>
				{items.length > 0 && total > items.length && (
					<p className="text-sm text-(--color-text-secondary)">
						Found {total.toLocaleString("en-US")} times in total. Repeats are listed once.
					</p>
				)}
				{!items.length && <p className="text-sm text-(--color-text-secondary)">{settled.trim() ? definition.none : "Paste some text to start."}</p>}
				{items.length > 0 && (
					<ul className="max-h-[32rem] divide-y divide-(--color-border) overflow-auto" aria-label={`Found ${definition.many}`} tabIndex={0}>
						{items.slice(0, SHOWN).map((item) => (
							<li key={item.value} className="flex items-center justify-between gap-3 py-2">
								<div className="min-w-0">
									<p className="font-mono text-sm break-all text-(--color-text-primary)">{item.value}</p>
									<p className="text-xs text-(--color-text-secondary)">
										{item.detail}
										{item.count > 1 && `, found ${item.count.toLocaleString("en-US")} times`}
									</p>
								</div>
								<CopyButton text={item.value} ariaLabel={`Copy ${item.value}`} iconOnly variant="ghost" />
							</li>
						))}
					</ul>
				)}
				{items.length > SHOWN && <p className="text-sm text-(--color-text-secondary)">The first {SHOWN} are shown. Copy and download include all {items.length.toLocaleString("en-US")}.</p>}
			</ToolPanel>
		</ToolShell>
	);
}
