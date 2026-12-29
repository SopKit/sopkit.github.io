"use client";

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { FileText, Gauge, Trash2, Wand2 } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { PausedStatus, TextStatGrid } from "@/components/tools/text/TextStatGrid";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { countWords } from "@/lib/text/count";
import { X_LIMIT, countLengths, countSms, simplifyForSms, xLength, type LengthCounts } from "@/lib/text/platform-length";
import { cn } from "@/lib/utils";

const SAMPLE = "Doors open at 7 — don’t be late! 🎉 Menu and map: https://example.com/spring-supper-2026/menu-and-directions";

const META_TITLE_GUIDE = 60;
const META_DESCRIPTION_GUIDE = 155;
const INSTAGRAM_BIO_LIMIT = 150;
const MAX_OWN_LIMIT = 1_000_000;

type OwnUnit = "visible" | "visibleNoSpaces" | "utf16" | "utf8";
const OWN_UNITS: { value: OwnUnit; label: string }[] = [
	{ value: "visible", label: "Characters with spaces" },
	{ value: "visibleNoSpaces", label: "Characters without spaces" },
	{ value: "utf16", label: "UTF-16 units (web form maxlength)" },
	{ value: "utf8", label: "UTF-8 bytes" },
];

const plain = new Intl.NumberFormat("en-US");

function LimitRow({ name, used, limit, unit = "", note, isGuide = false }: { name: string; used: number; limit: number; unit?: string; note: ReactNode; isGuide?: boolean }) {
	const left = limit - used;
	const isOver = left < 0;
	return (
		<li className="space-y-1.5 border-t border-(--color-border) pt-4 first:border-t-0 first:pt-0">
			<div className="flex flex-wrap items-baseline justify-between gap-x-4">
				<h3 className="text-sm font-semibold">{name}</h3>
				<p className="text-sm tabular-nums">
					{plain.format(used)} / {plain.format(limit)}
					{unit}{" "}
					<span className={cn("font-semibold", isOver && "text-(--color-text-error)")}>
						{isOver ? `${plain.format(-left)} ${isGuide ? "past the guide" : "over"}` : `${plain.format(left)} left`}
					</span>
				</p>
			</div>
			<div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-(--color-background-muted)">
				<div
					className={cn("h-full rounded-full", isOver ? "bg-(--color-error)" : "bg-(--color-accent)")}
					style={{ width: `${Math.min(100, (used / limit) * 100)}%` }}
				/>
			</div>
			<div className="text-xs leading-relaxed text-(--color-text-secondary)">{note}</div>
		</li>
	);
}

/** Names a character that would be invisible on its own. */
function showCharacter(character: string): string {
	const names: Record<string, string> = { "\t": "tab", "\u00a0": "no-break space", "\u200b": "zero-width space", "\u200d": "joiner", "\ufe0f": "emoji selector", "\u2009": "thin space", "\u202f": "narrow space" };
	return names[character] ?? character;
}

export default function CharacterCounter() {
	const [text, setText] = useState("");
	const [ownLimit, setOwnLimit] = useState("500");
	const [ownUnit, setOwnUnit] = useState<OwnUnit>("visible");

	const deferred = useDeferredValue(text);
	const lengths: LengthCounts = useMemo(() => countLengths(deferred), [deferred]);
	const words = useMemo(() => countWords(deferred), [deferred]);
	const x = useMemo(() => xLength(deferred), [deferred]);
	const sms = useMemo(() => countSms(deferred), [deferred]);
	const simplified = useMemo(() => simplifyForSms(deferred), [deferred]);

	const parsedLimit = Number(ownLimit);
	const isLimitValid = Number.isInteger(parsedLimit) && parsedLimit >= 1 && parsedLimit <= MAX_OWN_LIMIT;
	const shownNonGsm = sms.nonGsm.slice(0, 12).map(showCharacter);

	const smsCapacity = sms.segments <= 1 ? sms.perSegment : sms.segments * sms.perSegment;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Your text" fieldId="character-counter-text">
					<Textarea
						id="character-counter-text"
						value={text}
						onChange={(event) => setText(event.target.value)}
						className="min-h-44"
						placeholder="Type or paste a post, text message, title or bio."
					/>
				</ToolField>
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="outline" size="sm" onClick={() => setText(SAMPLE)}>
						<FileText className="h-4 w-4" aria-hidden="true" /> Try a sample
					</Button>
					<Button type="button" variant="ghost" size="sm" onClick={() => setText("")} disabled={text === ""}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
				<TextStatGrid
					className="lg:grid-cols-6"
					stats={[
						{ label: "Characters with spaces", value: lengths.visible },
						{ label: "Without spaces", value: lengths.visibleNoSpaces },
						{ label: "Letters only", value: lengths.letters },
						{ label: "Words", value: words },
						{ label: "UTF-16 units", value: lengths.utf16 },
						{ label: "UTF-8 bytes", value: lengths.utf8 },
					]}
				/>
				<PausedStatus
					message={text === "" ? "" : `${lengths.visible} characters. X post ${x} of ${X_LIMIT}. Text message ${sms.segments} ${sms.segments === 1 ? "part" : "parts"}.`}
				/>
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle
					icon={<Gauge className="h-4 w-4" aria-hidden="true" />}
					title="Limits"
					subtitle="Each line counts the way that service does, so the numbers can differ for the same text."
				/>
				<ul className="space-y-4">
					<LimitRow
						name="X post"
						used={x}
						limit={X_LIMIT}
						note="Any link counts as 23 and any emoji as 2. Chinese, Japanese and Korean characters count as 2 each."
					/>
					<LimitRow
						name={`Text message (SMS): ${sms.segments} ${sms.segments === 1 ? "part" : "parts"}`}
						used={sms.segments <= 1 ? sms.units : smsCapacity - sms.remaining}
						limit={smsCapacity}
						note={
							<>
								{sms.encoding === "GSM-7"
									? `Standard GSM-7 letters: 160 in a single message, 153 in each part of a longer one.${sms.doubled.length > 0 ? ` These count twice: ${sms.doubled.join(" ")}` : ""}`
									: `Unicode (UCS-2): 70 in a single message, 67 in each part of a longer one. Caused by: ${shownNonGsm.join(" ")}${sms.nonGsm.length > shownNonGsm.length ? " and more" : ""}`}
								{sms.encoding === "UCS-2" && simplified !== deferred && (
									<span className="mt-2 block">
										<Button type="button" variant="outline" size="sm" onClick={() => setText(simplified)}>
											<Wand2 className="h-4 w-4" aria-hidden="true" /> Replace curly quotes and long dashes
										</Button>
									</span>
								)}
							</>
						}
					/>
					<LimitRow
						name="Page title for Google"
						used={lengths.visible}
						limit={META_TITLE_GUIDE}
						isGuide
						note="A rule of thumb. Google sets no limit and cuts long titles to fit the screen."
					/>
					<LimitRow
						name="Meta description"
						used={lengths.visible}
						limit={META_DESCRIPTION_GUIDE}
						isGuide
						note="Also a rule of thumb. Google shortens snippets to fit and often writes its own."
					/>
					<LimitRow
						name="Instagram bio"
						used={lengths.utf16}
						limit={INSTAGRAM_BIO_LIMIT}
						note="Instagram does not publish how it counts emoji, so this uses the longer count: most emoji are 2, combined ones more."
					/>
					{isLimitValid && (
						<LimitRow
							name="Your own limit"
							used={lengths[ownUnit]}
							limit={parsedLimit}
							note="For an essay, an application form or a database column. Set it below."
						/>
					)}
				</ul>
				<div className="grid gap-4 border-t border-(--color-border) pt-4 sm:grid-cols-2">
					<ToolField
						label="Your own limit"
						type="number"
						inputMode="numeric"
						min={1}
						max={MAX_OWN_LIMIT}
						value={ownLimit}
						onChange={(event) => setOwnLimit(event.target.value)}
						error={isLimitValid ? undefined : "Enter a whole number from 1 to 1,000,000."}
					/>
					<ToolField label="Count it in" fieldId="character-counter-unit">
						<Select value={ownUnit} onValueChange={(value: OwnUnit) => setOwnUnit(value)}>
							<SelectTrigger id="character-counter-unit" className="w-full" aria-label="Count it in">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{OWN_UNITS.map((unit) => (
									<SelectItem key={unit.value} value={unit.value}>
										{unit.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</ToolField>
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
