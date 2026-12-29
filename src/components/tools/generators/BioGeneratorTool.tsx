"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/tools/developer/dev-ui";
import { ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolPreviewFrame, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { BIO_SERVICES, type BioInput, buildBios } from "@/lib/social/bios";
import type { StyleId } from "@/lib/text/unicode-styles";
import { ChoiceRow, ExampleButtons, TextRow } from "./writer-kit";

const EMPTY: BioInput = { does: "", who: "", proof: "", fun: "", place: "", action: "" };
const EXAMPLE: BioInput = { does: "Wedding photographer", who: "couples who hate posing", proof: "80 weddings since 2019", fun: "Runs on filter coffee", place: "Goa, India", action: "2027 dates in the link" };

type FirstLine = "plain" | "bold-sans" | "italic-sans" | "bold-script" | "all-small-caps";
const STYLES: { value: FirstLine; label: string }[] = [
	{ value: "plain", label: "Normal letters" },
	{ value: "bold-sans", label: "𝗕𝗼𝗹𝗱" },
	{ value: "italic-sans", label: "𝘐𝘵𝘢𝘭𝘪𝘤" },
	{ value: "bold-script", label: "𝓒𝓾𝓻𝓼𝓲𝓿𝓮" },
	{ value: "all-small-caps", label: "ꜱᴍᴀʟʟ ᴄᴀᴘɪᴛᴀʟꜱ" },
];

const PART_NAMES: Record<keyof BioInput, string> = { does: "what you do", who: "who it is for", proof: "the proof", fun: "the personal detail", place: "the place", action: "the next step" };

export default function BioGeneratorTool() {
	const [form, setForm] = useState<BioInput>(EXAMPLE);
	const [service, setService] = useState("instagram");
	const [firstLine, setFirstLine] = useState<FirstLine>("plain");
	const set = (key: keyof BioInput) => (value: string) => setForm((current) => ({ ...current, [key]: value }));
	const rule = BIO_SERVICES.find((item) => item.id === service) ?? BIO_SERVICES[0];
	const bios = useMemo(() => buildBios(form, rule.limit, firstLine === "plain" ? null : (firstLine satisfies StyleId)), [form, rule.limit, firstLine]);

	return (
		<ToolShell>
			<ToolModeTabs ariaLabel="Where the bio goes" value={service} onChange={setService} tabs={BIO_SERVICES.map((item) => ({ value: item.id, label: item.name }))} />
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="About you" subtitle="Short facts, not sentences. The boxes start with an example." />
						<ExampleButtons onExample={() => setForm(EXAMPLE)} onClear={() => setForm(EMPTY)} />
						<TextRow label="What you do or are" value={form.does} onChange={set("does")} hint="Wedding photographer, second-year law student, cat with opinions" />
						<TextRow label="Who it is for (optional)" value={form.who} onChange={set("who")} />
						<TextRow label="Something that proves it (optional)" value={form.proof} onChange={set("proof")} hint="A number, a client, a year" />
						<TextRow label="Something personal (optional)" value={form.fun} onChange={set("fun")} />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<TextRow label="Place (optional)" value={form.place} onChange={set("place")} />
							<TextRow label="What to do next (optional)" value={form.action} onChange={set("action")} />
						</div>
						<ChoiceRow label="Letters of the first line" value={firstLine} onChange={(next) => setFirstLine(next)} options={STYLES} />
						{firstLine !== "plain" && (
							<p role="status" className="text-sm">
								These are look-alike signs, not a font. A screen reader skips them or spells out each sign, and a search for your job title will not find them. Leave the words people search for in normal letters.
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title={`${rule.name} bios (${bios.length})`} subtitle={rule.note} />
						{bios.length === 0 ? (
							<p className="text-sm">Write what you do or are, and the bios appear here.</p>
						) : (
							<ul className="space-y-5">
								{bios.map((bio) => (
									<li key={bio.id} className="space-y-2">
										<div className="flex flex-wrap items-center justify-between gap-2">
											<p className="text-sm font-semibold">{bio.name}</p>
											<CopyButton text={bio.text} ariaLabel={`Copy the bio: ${bio.name}`} />
										</div>
										<ToolPreviewFrame>
											<p className="w-full text-left text-sm break-words whitespace-pre-line">{bio.text}</p>
										</ToolPreviewFrame>
										<p className={`text-xs tabular-nums ${bio.length > rule.limit ? "font-medium text-(--color-text-error)" : "text-(--color-text-secondary)"}`}>
											{bio.length} of {rule.limit}
											{bio.length > rule.limit ? ", too long. Shorten what you do." : ""}
											{bio.leftOut.length > 0 ? `. Left out to fit: ${bio.leftOut.map((part) => PART_NAMES[part]).join(", ")}` : ""}
										</p>
									</li>
								))}
							</ul>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
