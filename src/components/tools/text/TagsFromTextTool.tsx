"use client";

import { Plus, Trash2 } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { CopyButton, ResultHeader, SaveButton, SelectField } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatTag, joinTags, type TagJoin, type TagLetters, type TagSeparator, uniqueTags } from "@/lib/text/tag-list";
import { phrasesFromText } from "@/lib/writers/hashtags";

const SAMPLE = `Sourdough bread needs only flour, water and salt. A sourdough starter takes about a week to become active, and the starter works best with whole wheat flour. Bake the sourdough bread in a Dutch oven for a crisp crust. A Dutch oven keeps the steam close to the loaf.`;

const COUNTS = ["5", "10", "15", "20", "30"].map((value) => ({ value, label: `Up to ${value}` }));

export default function TagsFromTextTool({ prefix = "" }: { prefix?: string }) {
	const [text, setText] = useState(SAMPLE);
	const [count, setCount] = useState("15");
	const [join, setJoin] = useState<TagJoin>("space");
	const [letters, setLetters] = useState<TagLetters>("lower");
	const [separator, setSeparator] = useState<TagSeparator>("comma");
	const [mark, setMark] = useState(prefix);
	const [own, setOwn] = useState("");
	const [added, setAdded] = useState<string[]>([]);
	const [off, setOff] = useState<ReadonlySet<string>>(new Set());

	const settled = useDeferredValue(text);
	const found = useMemo(() => phrasesFromText(settled, Number(count)), [settled, count]);
	const candidates = useMemo(
		() => [...added.map((phrase) => ({ phrase, uses: 0 })), ...found.filter((item) => !added.some((phrase) => phrase.toLowerCase() === item.phrase.toLowerCase()))],
		[added, found],
	);
	const tags = uniqueTags(candidates.filter((item) => !off.has(item.phrase.toLowerCase())).map((item) => formatTag(item.phrase, join, letters, mark)));
	const output = joinTags(tags, separator);

	const toggle = (phrase: string) =>
		setOff((current) => {
			const next = new Set(current);
			const key = phrase.toLowerCase();
			if (!next.delete(key)) next.add(key);
			return next;
		});
	const addOwn = () => {
		const phrases = own.split(/[,\n]/).map((phrase) => phrase.trim()).filter((phrase) => /[\p{L}\p{N}]/u.test(phrase));
		if (!phrases.length) return;
		setAdded((current) => uniqueTags([...current, ...phrases]));
		setOwn("");
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Text" fieldId="tags-text" hint="An article, a video description or a product text.">
					<Textarea id="tags-text" value={text} onChange={(event) => setText(event.target.value)} className="min-h-40" placeholder="Paste your text" />
				</ToolField>
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					<SelectField label="Number of tags" value={count} onChange={setCount} options={COUNTS} />
					<SelectField label="Tags of two words" value={join} onChange={setJoin} options={[{ value: "space", label: "whole wheat" }, { value: "hyphen", label: "whole-wheat" }, { value: "underscore", label: "whole_wheat" }, { value: "none", label: "wholewheat" }]} />
					<SelectField label="Letters" value={letters} onChange={setLetters} options={[{ value: "lower", label: "Small letters" }, { value: "typed", label: "As in the text" }, { value: "capitals", label: "Capital On Each Word" }]} />
					<SelectField label="Between tags" value={separator} onChange={setSeparator} options={[{ value: "comma", label: "Comma" }, { value: "line", label: "New line" }, { value: "space", label: "Space" }]} />
					<ToolField label="Mark before each tag" fieldId="tags-mark" hint="Leave empty, or type # for hashtags.">
						<Input id="tags-mark" value={mark} onChange={(event) => setMark(event.target.value)} maxLength={3} autoComplete="off" />
					</ToolField>
				</div>
				<Button type="button" size="sm" variant="ghost" disabled={!text} onClick={() => { setText(""); setAdded([]); setOff(new Set()); }}>
					<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
				</Button>
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle>Tags found</ToolSectionTitle>
				<p className="text-sm text-(--color-text-secondary)">Repeated phrases come first, then single words. Press a tag to leave it out or bring it back.</p>
				{candidates.length > 0 ? (
					<div className="flex flex-wrap gap-2">
						{candidates.map((item) => {
							const on = !off.has(item.phrase.toLowerCase());
							const shown = formatTag(item.phrase, join, letters, mark);
							return (
								<Button key={item.phrase.toLowerCase()} type="button" size="sm" variant={on ? "secondary" : "outline"} aria-pressed={on} className={on ? "rounded-full" : "rounded-full line-through opacity-70"} onClick={() => toggle(item.phrase)}>
									{shown}
									{item.uses > 1 && <span className="text-xs text-(--color-text-secondary)"> ×{item.uses}</span>}
								</Button>
							);
						})}
					</div>
				) : (
					<p className="text-sm text-(--color-text-secondary)">No tags yet. Paste a few sentences above.</p>
				)}
				<div className="flex flex-wrap items-end gap-2">
					<ToolField label="Add your own tag" fieldId="tags-own" className="min-w-0 flex-1">
						<Input id="tags-own" value={own} onChange={(event) => setOwn(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addOwn(); } }} placeholder="baking for beginners" autoComplete="off" />
					</ToolField>
					<Button type="button" variant="outline" onClick={addOwn} disabled={!own.trim()}>
						<Plus className="h-4 w-4" aria-hidden="true" /> Add
					</Button>
				</div>
			</ToolPanel>

			<ToolPanel>
				<ResultHeader title="Tag list">
					<CopyButton text={output} label="Copy tags" variant="default" />
					<SaveButton content={output} name="tags.txt" label="Download .txt" disabled={!output} />
				</ResultHeader>
				<Textarea readOnly aria-label="Tag list" value={output} className="min-h-28 bg-(--color-background-muted)" placeholder="The list appears here" />
				<p className="text-sm text-(--color-text-secondary)" aria-live="polite">
					{tags.length} {tags.length === 1 ? "tag" : "tags"}, {Array.from(output).length} characters. YouTube accepts 500 characters of tags for one video.
				</p>
			</ToolPanel>
		</ToolShell>
	);
}
