"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { CopyButton, NoteList } from "@/components/tools/developer/dev-ui";
import { ChoiceRow } from "@/components/tools/generators/writer-kit";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { PausedStatus, TextStatGrid } from "@/components/tools/text/TextStatGrid";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FIELD_LIMITS, INSTAGRAM_HASHTAGS, INSTAGRAM_MENTIONS, SERVICES, type FieldLimit, findHashtags, findLinks, findMentions } from "@/lib/social/limits";
import { countWords } from "@/lib/text/count";
import { splitGraphemes } from "@/lib/text/platform-length";

const SAMPLE = "We are open again! 🎉 New hours, same coffee. The full menu is here: https://example.com/spring-menu-2027 #coffee #lisbon";
const EVERY = "all";
const plain = new Intl.NumberFormat("en-US");

function Row({ item, text }: { item: FieldLimit; text: string }) {
	const used = item.measure(text);
	const left = item.limit - used;
	const isOver = left < 0;
	return (
		<li className="space-y-1.5 border-t border-(--color-border) pt-4 first:border-t-0 first:pt-0">
			<div className="flex flex-wrap items-baseline justify-between gap-x-4">
				<h3 className="text-sm font-semibold">
					{item.service} <span className="font-normal">{item.field.toLowerCase()}</span>
				</h3>
				<p className="text-sm tabular-nums">
					{plain.format(used)} / {plain.format(item.limit)}{" "}
					<span className={`font-semibold ${isOver ? "text-(--color-text-error)" : ""}`}>{isOver ? `${plain.format(-left)} over` : `${plain.format(left)} left`}</span>
				</p>
			</div>
			<div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-(--color-background-muted)">
				<div className={`h-full rounded-full ${isOver ? "bg-(--color-error)" : "bg-(--color-accent)"}`} style={{ width: `${Math.min(100, (used / item.limit) * 100)}%` }} />
			</div>
			{item.note && <p className="text-xs leading-relaxed text-(--color-text-secondary)">{item.note}</p>}
		</li>
	);
}

export default function SocialCharacterCounter() {
	const [text, setText] = useState(SAMPLE);
	const [service, setService] = useState(EVERY);
	const shown = useDeferredValue(text);
	const facts = useMemo(() => ({ visible: splitGraphemes(shown).length, words: countWords(shown), hashtags: findHashtags(shown).length, mentions: findMentions(shown).length, links: findLinks(shown).length }), [shown]);
	const rows = useMemo(() => FIELD_LIMITS.filter((item) => service === EVERY || item.service === service), [service]);
	const over = useMemo(() => rows.filter((item) => item.measure(shown) > item.limit), [rows, shown]);
	const warnings = [
		(service === EVERY || service === "Instagram") && facts.hashtags > INSTAGRAM_HASHTAGS ? `Instagram: ${facts.hashtags} hashtags. A post or reel takes ${INSTAGRAM_HASHTAGS} since December 2025.` : "",
		(service === EVERY || service === "Instagram") && facts.mentions > INSTAGRAM_MENTIONS ? `Instagram: ${facts.mentions} mentions. The limit is ${INSTAGRAM_MENTIONS}.` : "",
		(service === EVERY || service === "Threads") && facts.links > 5 ? `Threads: ${facts.links} links. A post with more than 5 is refused.` : "",
		(service === EVERY || service === "YouTube" || service === "X") && /[<>]/.test(shown) ? "The signs < and > are refused in YouTube titles and descriptions and in an X bio." : "",
	].filter(Boolean);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Your post, caption or bio">
					<Textarea value={text} onChange={(event) => setText(event.target.value)} className="min-h-40" placeholder="Type or paste your text" />
				</ToolField>
				<div className="flex flex-wrap items-center gap-2">
					<CopyButton text={text} label="Copy text" />
					<Button type="button" variant="ghost" size="sm" disabled={text === ""} onClick={() => setText("")}>
						Clear
					</Button>
				</div>
				<TextStatGrid
					className="lg:grid-cols-5"
					stats={[
						{ label: "Characters", value: facts.visible },
						{ label: "Words", value: facts.words },
						{ label: "Hashtags", value: facts.hashtags },
						{ label: "Mentions", value: facts.mentions },
						{ label: "Links", value: facts.links },
					]}
				/>
				<NoteList notes={warnings} className="text-(--color-text-primary)" />
				<PausedStatus message={shown.trim() ? `${facts.visible} characters. ${over.length ? `Too long for ${over.map((item) => `${item.service} ${item.field.toLowerCase()}`).join(", ")}.` : "Fits everywhere in the list."}` : ""} />
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Space left" subtitle="Every line counts the way that service counts, so the same text has different lengths." />
				<ChoiceRow label="Show" value={service} onChange={(next) => setService(next)} options={[{ value: EVERY, label: "All services" }, ...SERVICES.map((name) => ({ value: name, label: name }))]} />
				<ul className="grid gap-4">
					{rows.map((item) => (
						<Row key={item.id} item={item} text={shown} />
					))}
				</ul>
			</ToolPanel>
		</ToolShell>
	);
}
