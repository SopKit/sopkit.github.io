"use client";

import { Trash2 } from "lucide-react";
import { useMemo } from "react";
import { CopyButton, NoteList, ResultHeader, SaveButton, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToolStorage } from "@/hooks/useToolStorage";
import { makeSlug, type SlugOptions } from "@/lib/text/slug";

const SAMPLE = "10 Tips for Better Chai & Coffee in 2026\nCrème brûlée: don’t burn it!\nहिंदी में लिखें";

export default function SlugTool() {
	const [text, setText] = useToolStorage<string>("slug-tool", "text", SAMPLE);
	const [separator, setSeparator] = useToolStorage<string>("slug-tool", "separator", "-");
	const [lowercase, setLowercase] = useToolStorage<boolean>("slug-tool", "lowercase", true);
	const [latinOnly, setLatinOnly] = useToolStorage<boolean>("slug-tool", "latin", true);
	const [german, setGerman] = useToolStorage<boolean>("slug-tool", "german", false);
	const [dropSmallWords, setDropSmallWords] = useToolStorage<boolean>("slug-tool", "small-words", false);
	const [limit, setLimit] = useToolStorage<string>("slug-tool", "limit", "");

	const { slugs, notes } = useMemo(() => {
		const titles = text.split(/\r?\n/).filter((line) => line.trim());
		const options: SlugOptions = { separator: separator === "_" || separator === "." ? separator : "-", lowercase, latinOnly, german, dropSmallWords, maxLength: Math.max(0, Math.floor(Number(limit) || 0)) };
		const made = titles.map((title) => makeSlug(title, options));
		const found: string[] = [];
		const empty = titles.filter((_, i) => !made[i]);
		if (empty.length) found.push(`No slug for: ${empty.slice(0, 3).join("; ")}. There is no letter table for this script. Turn off "Only letters a to z" to keep the letters as they are.`);
		const seen = new Set<string>();
		const twice = [...new Set(made.filter((slug) => slug && (seen.has(slug) || !seen.add(slug))))];
		if (twice.length) found.push(`Made more than once: ${twice.slice(0, 5).join(", ")}. Every page needs its own address.`);
		return { slugs: made.filter(Boolean), notes: found };
	}, [text, separator, lowercase, latinOnly, german, dropSmallWords, limit]);
	const list = slugs.join("\n");

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Titles, one on each line" fieldId="slug-text">
					<Textarea id="slug-text" value={text} onChange={(event) => setText(event.target.value)} className="min-h-28" placeholder="Paste a headline or a list of product names" />
				</ToolField>
				<div>
					<Button type="button" size="sm" variant="ghost" onClick={() => setText("")} disabled={!text}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title={<span role="status">{slugs.length === 1 ? `Slug, ${slugs[0].length} characters` : `${slugs.length} slugs`}</span>}>
					<CopyButton text={list} label={slugs.length > 1 ? "Copy all" : "Copy slug"} variant="default" />
					{slugs.length > 1 && <SaveButton content={list} name="slugs.txt" label="Download .txt" />}
				</ResultHeader>
				{slugs.length ? (
					<ul className="max-h-96 divide-y divide-(--color-border) overflow-auto" aria-label="Slugs">
						{slugs.slice(0, 300).map((slug, i) => (
							<li key={`${slug}-${i}`} className="flex items-center justify-between gap-3 py-1.5">
								<span className="min-w-0 font-mono text-sm break-all text-(--color-text-primary)">{slug}</span>
								<CopyButton text={slug} ariaLabel={`Copy ${slug}`} iconOnly variant="ghost" />
							</li>
						))}
					</ul>
				) : (
					<p className="text-sm text-(--color-text-secondary)">Type a title to get its slug.</p>
				)}
				<NoteList notes={notes} />
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle>Options</ToolSectionTitle>
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Between words" value={separator} onChange={setSeparator} options={[{ value: "-", label: "Hyphen -" }, { value: "_", label: "Underscore _" }, { value: ".", label: "Dot ." }]} />
					<ToolField label="Longest slug" fieldId="slug-limit" hint="In characters. Cuts after a whole word. Empty means no limit.">
						<Input id="slug-limit" type="number" inputMode="numeric" min={1} value={limit} onChange={(event) => setLimit(event.target.value)} placeholder="60" />
					</ToolField>
					<SwitchRow id="slug-lower" label="Small letters" checked={lowercase} onChange={setLowercase} />
					<SwitchRow id="slug-latin" label="Only letters a to z" hint="é becomes e, Hindi, Russian and Greek are written in Latin letters" checked={latinOnly} onChange={setLatinOnly} />
					<SwitchRow id="slug-small" label="Leave out a, the, of and similar" checked={dropSmallWords} onChange={setDropSmallWords} />
					{latinOnly && <SwitchRow id="slug-german" label="German umlauts as two letters" hint="ü becomes ue, not u" checked={german} onChange={setGerman} />}
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
