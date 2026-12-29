"use client";

import { useMemo, useState } from "react";
import { Check, Hash, Plus } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import {
	PLATFORMS,
	phrasesFromText,
	phrasesFromTopic,
	toHashtag,
	type Platform,
	type PostFormat,
	type TagCase,
	type TopicInput,
} from "@/lib/writers/hashtags";
import { AreaRow, ChoiceRow, CopyButton, TextRow } from "./writer-kit";

type Mode = "text" | "topic";

const SAMPLE_TEXT =
	"Three weeks of loose-leash walking and Biscuit finally walks past the bakery without pulling. Loose-leash walking took ten minutes a day, a front-clip harness and a lot of cheese. Puppy training is mostly patience.";

const SAMPLE_TOPIC: TopicInput = { topic: "puppy training", audience: "first-time owners", place: "Pune", brand: "", format: "tips" };

const FORMATS: { value: PostFormat; label: string }[] = [
	{ value: "general", label: "Anything" },
	{ value: "tips", label: "Tips" },
	{ value: "howto", label: "How-to or tutorial" },
	{ value: "behind", label: "Behind the scenes" },
	{ value: "event", label: "Event" },
	{ value: "offer", label: "Something for sale" },
	{ value: "review", label: "Review" },
];

export default function HashtagGeneratorTool() {
	const [mode, setMode] = useState<Mode>("text");
	const [text, setText] = useState(SAMPLE_TEXT);
	const [topic, setTopic] = useState<TopicInput>(SAMPLE_TOPIC);
	const [platform, setPlatform] = useState<Platform>("instagram");
	const [tagCase, setTagCase] = useState<TagCase>("capitals");
	const [added, setAdded] = useState<string[]>([]);
	const [draftTag, setDraftTag] = useState("");
	/** The visitor's own choices; every other tag follows the default pick. */
	const [choices, setChoices] = useState<Record<string, boolean>>({});

	const rule = PLATFORMS.find((item) => item.id === platform) ?? PLATFORMS[0];
	const suggestions = useMemo(
		() => (mode === "text" ? phrasesFromText(text).map((item) => ({ phrase: item.phrase, uses: item.uses })) : phrasesFromTopic(topic).map((phrase) => ({ phrase, uses: 1 }))),
		[mode, text, topic],
	);

	const tags = useMemo(() => {
		const out: { key: string; tag: string; uses: number }[] = [];
		for (const item of [...added.map((phrase) => ({ phrase, uses: 1 })), ...suggestions]) {
			const key = toHashtag(item.phrase, "lower");
			if (!key || out.some((existing) => existing.key === key)) continue;
			out.push({ key, tag: toHashtag(item.phrase, tagCase), uses: item.uses });
		}
		return out;
	}, [added, suggestions, tagCase]);

	const selected = useMemo(() => {
		const keys = new Set(tags.filter((item) => choices[item.key] === true).map((item) => item.key));
		for (const item of tags) {
			if (keys.size >= rule.pick) break;
			if (choices[item.key] === undefined) keys.add(item.key);
		}
		return keys;
	}, [tags, choices, rule.pick]);

	const chosen = tags.filter((item) => selected.has(item.key)).map((item) => item.tag);
	const over = rule.max !== null && chosen.length > rule.max ? chosen.length - rule.max : 0;

	const toggle = (key: string) => {
		// Freeze the current selection first, so turning one tag off does not pull in the next.
		const frozen: Record<string, boolean> = {};
		for (const item of tags) frozen[item.key] = selected.has(item.key);
		frozen[key] = !frozen[key];
		setChoices(frozen);
	};

	const reset = () => setChoices({});
	const addTag = () => {
		const key = toHashtag(draftTag, "lower");
		if (!key) return;
		setAdded((current) => [...current.filter((phrase) => toHashtag(phrase, "lower") !== key), draftTag.trim()]);
		setChoices((current) => ({ ...current, [key]: true }));
		setDraftTag("");
	};

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Where the hashtags come from"
				tabs={[
					{ value: "text", label: "From my text" },
					{ value: "topic", label: "From a topic" },
				]}
				value={mode}
				onChange={(value) => {
					setMode(value as Mode);
					reset();
				}}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						{mode === "text" ? (
							<AreaRow
								label="Caption, script or article"
								value={text}
								onChange={(value) => {
									setText(value);
									reset();
								}}
								rows="tall"
								hint="Repeated phrases come first, then names, then single words. Links and @handles are skipped."
							/>
						) : (
							<>
								<TextRow label="What the post is about" value={topic.topic} onChange={(value) => setTopic((c) => ({ ...c, topic: value }))} hint="Separate several topics with commas" />
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<TextRow label="Who it is for (optional)" value={topic.audience} onChange={(value) => setTopic((c) => ({ ...c, audience: value }))} />
									<TextRow label="Place (optional)" value={topic.place} onChange={(value) => setTopic((c) => ({ ...c, place: value }))} />
									<TextRow label="Your brand or series (optional)" value={topic.brand} onChange={(value) => setTopic((c) => ({ ...c, brand: value }))} />
									<ChoiceRow label="Kind of post" value={topic.format} onChange={(value) => setTopic((c) => ({ ...c, format: value }))} options={FORMATS} />
								</div>
							</>
						)}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle icon={<Hash className="h-4 w-4" aria-hidden="true" />} title="Pick the ones that fit" />
						{tags.length === 0 ? (
							<p role="alert" className="text-sm">
								{mode === "text" ? "No usable words yet. Paste a caption with a few nouns in it." : "Type what the post is about."}
							</p>
						) : (
							<ul className="flex flex-wrap gap-2">
								{tags.map((item) => {
									const on = selected.has(item.key);
									return (
										<li key={item.key} className="max-w-full">
											<Button type="button" size="sm" variant={on ? "default" : "outline"} aria-pressed={on} onClick={() => toggle(item.key)} className="max-w-full">
												{on ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
												<span className="truncate">{item.tag}</span>
												{item.uses > 1 ? <span className="text-xs opacity-80">used {item.uses} times</span> : null}
											</Button>
										</li>
									);
								})}
							</ul>
						)}
						<form
							className="flex flex-wrap items-end gap-2"
							onSubmit={(event) => {
								event.preventDefault();
								addTag();
							}}
						>
							<div className="min-w-0 flex-1">
								<TextRow label="Add your own" value={draftTag} onChange={setDraftTag} placeholder="loose leash club" />
							</div>
							<Button type="submit" variant="outline" className="h-11" disabled={!toHashtag(draftTag)}>
								Add
							</Button>
						</form>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Copy" />
						<ChoiceRow
							label="Platform"
							value={platform}
							onChange={(value) => {
								setPlatform(value);
								reset();
							}}
							options={PLATFORMS.map((item) => ({ value: item.id, label: item.name }))}
							hint={rule.note}
						/>
						<ChoiceRow<TagCase>
							label="Letters"
							value={tagCase}
							onChange={setTagCase}
							options={[
								{ value: "capitals", label: "#CapitalEachWord" },
								{ value: "lower", label: "#alllowercase" },
							]}
							hint="Capitals make no difference to search and let screen readers say each word."
						/>
						<ToolPreviewFrame>
							<p className="text-sm break-words">{chosen.length > 0 ? chosen.join(" ") : "Nothing picked yet."}</p>
						</ToolPreviewFrame>
						<div role="status" className="text-sm">
							{over > 0 ? (
								<p className="font-medium text-(--color-text-error)">
									{over} more than {rule.name} allows. Turn {over === 1 ? "one" : over} off.
								</p>
							) : (
								<p className="text-(--color-text-secondary)">
									{chosen.length} picked{rule.max !== null ? `, limit ${rule.max}` : ""}
								</p>
							)}
						</div>
						<div className="flex flex-wrap gap-2">
							<CopyButton text={chosen.join(" ")} label="Copy on one line" disabled={chosen.length === 0} />
							<CopyButton text={chosen.join("\n")} label="Copy as a list" disabled={chosen.length === 0} />
							<Button type="button" variant="ghost" size="sm" onClick={reset}>
								Reset picks
							</Button>
						</div>
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">
							These come from your words, not from live data, so nothing here is marked as trending. Tap a tag in the app to see what else is posted under it before you use it.
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
