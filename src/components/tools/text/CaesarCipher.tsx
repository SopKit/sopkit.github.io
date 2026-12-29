"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight, BarChart3, Copy, KeyRound, Settings2, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import {
	DS,
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
	ALPHABET_PRESETS,
	ENGLISH_ALPHABET,
	ENGLISH_FREQUENCY,
	caesar,
	countLetters,
	lettersOutside,
	parseAlphabet,
	parseShift,
	rankShifts,
	scoreShifts,
	wrapShift,
	type CaesarDirection,
	type CipherAlphabet,
	type LetterCounts,
	type OtherCharacters,
	type ShiftScore,
} from "@/lib/text/caesar";
import { cn } from "@/lib/utils";

const CUSTOM = "custom";
/** Enough of the message to recognise the right shift in the list. */
const PREVIEW_CHARS = 140;

/** Codes are not prose. Astryx names the spell-check switch `hasSpellCheck`. */
const PLAIN_TYPING = { spellCheck: false, hasSpellCheck: false, autoCapitalize: "off", autoCorrect: "off" };

const percent = (value: number) => `${value.toFixed(1)}%`;

export default function CaesarCipher() {
	const [direction, setDirection] = useState<CaesarDirection>("encode");
	const [text, setText] = useState("Meet me at the old library at noon.");
	const [shiftText, setShiftText] = useState("3");
	const [presetId, setPresetId] = useState("english");
	const [customLetters, setCustomLetters] = useState(ENGLISH_ALPHABET);
	const [others, setOthers] = useState<OtherCharacters>("keep");
	const [shiftDigits, setShiftDigits] = useState(false);
	const [order, setOrder] = useState<"best" | "shift">("best");

	const alphabetText = presetId === CUSTOM ? customLetters : (ALPHABET_PRESETS.find((p) => p.id === presetId)?.letters ?? ENGLISH_ALPHABET);
	const alphabetResult = useMemo(() => parseAlphabet(alphabetText), [alphabetText]);
	const alphabet = alphabetResult.ok ? alphabetResult.value : null;
	const size = alphabet?.letters.length ?? 26;

	const shiftResult = parseShift(shiftText);
	const shift = shiftResult.ok ? wrapShift(shiftResult.value, size) : 0;
	const rawShift = shiftResult.ok ? shiftResult.value : null;

	const output = useMemo(
		() => (alphabet && rawShift !== null ? caesar(text, { shift: rawShift, direction, alphabet, shiftDigits, others }) : ""),
		[alphabet, rawShift, text, direction, shiftDigits, others],
	);
	const outside = useMemo(() => (alphabet ? lettersOutside(text, alphabet) : []), [alphabet, text]);

	// The analysis always looks at the cipher text: what you made when
	// encoding, what you pasted when decoding.
	const cipherText = useDeferredValue(direction === "encode" ? output : text);
	const spokenOutput = useDeferredValue(output.slice(0, 120));
	const letterCounts = useMemo(() => (alphabet ? countLetters(cipherText, alphabet) : null), [cipherText, alphabet]);
	const scores = useMemo(() => (alphabet && letterCounts ? scoreShifts(letterCounts, alphabet) : null), [letterCounts, alphabet]);
	const ranked = useMemo(() => (scores ? rankShifts(scores) : null), [scores]);
	const best = ranked?.[0];
	const looksUnshifted = Boolean(scores && best && scores[0].chiSquared < best.chiSquared);

	const isEncoding = direction === "encode";
	const digitShift = rawShift === null ? 0 : wrapShift(rawShift, 10);
	const digitsActive = shiftDigits && alphabet !== null && !alphabet.hasDigits;

	const copyOutput = async () => {
		try {
			await navigator.clipboard.writeText(output);
			toast.success(isEncoding ? "Cipher text copied" : "Plain text copied");
		} catch {
			toast.error("The browser blocked copying. Select the result and copy it by hand.");
		}
	};

	const swap = () => {
		setText(output);
		setDirection(isEncoding ? "decode" : "encode");
	};

	const applyShift = (value: number) => {
		if (isEncoding) {
			setText(output);
			setDirection("decode");
		}
		setShiftText(String(value));
	};

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Direction"
				value={direction}
				onValueChange={(value) => setDirection(value as CaesarDirection)}
				tabs={[
					{ value: "encode", label: "Encode a message" },
					{ value: "decode", label: "Decode a message" },
				]}
			/>

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolField label={isEncoding ? "Plain text to encode" : "Cipher text to decode"} fieldId="caesar-input">
							<Textarea
								id="caesar-input"
								value={text}
								onChange={(event) => setText(event.target.value)}
								className="min-h-28 font-mono"
								{...PLAIN_TYPING}
								placeholder={isEncoding ? "Type or paste the message you want to hide" : "Paste the shifted message"}
							/>
						</ToolField>

						<div className="grid grid-cols-[minmax(0,1fr)_6.5rem] items-end gap-x-4 gap-y-3">
							<div className="space-y-3 pb-3">
								<span className="block text-sm font-medium">Slide to set the shift</span>
								<Slider
									aria-label={`Shift, 0 to ${size - 1}`}
									value={[shift]}
									min={0}
									max={size - 1}
									step={1}
									onValueChange={([value]) => setShiftText(String(value))}
								/>
							</div>
							<ToolField label="Shift" type="number" step="1" value={shiftText} onChange={(event) => setShiftText(event.target.value)} aria-invalid={shiftResult.ok ? undefined : true} />
						</div>
						{shiftResult.ok === false ? (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{shiftResult.error}
							</p>
						) : (
							<ShiftNote direction={direction} rawShift={shiftResult.value} shift={shift} alphabet={alphabet} digitShift={digitsActive ? digitShift : null} />
						)}
						<div className="flex flex-wrap gap-2">
							<Button type="button" variant="outline" size="sm" onClick={() => setShiftText("3")}>
								Shift 3, Caesar&apos;s own
							</Button>
							<Button type="button" variant="outline" size="sm" onClick={() => setShiftText("13")}>
								Shift 13, ROT13
							</Button>
						</div>

						{!isEncoding && best && !looksUnshifted && best.shift !== shift && (
							<div className={cn(DS.fileBar, "text-sm")}>
								<span>No shift to go on? The most English-like reading is shift {best.shift}.</span>
								<Button type="button" size="sm" variant="outline" onClick={() => applyShift(best.shift)}>
									Use shift {best.shift}
								</Button>
							</div>
						)}

						<div className={cn(DS.panel.divider, "space-y-3")}>
							<ToolField label={isEncoding ? "Cipher text (result)" : "Plain text (result)"} fieldId="caesar-output">
								<Textarea
									id="caesar-output"
									value={output}
									readOnly
									onChange={() => undefined}
									className="min-h-28 font-mono"
									placeholder="The result appears here as you type"
								/>
							</ToolField>
							<p className="sr-only" role="status">
								{spokenOutput ? `Result: ${spokenOutput}` : "No result yet"}
							</p>
							{alphabet && outside.length > 0 && (
								<p className="text-xs text-(--color-text-secondary)">
									Not in this alphabet, so {others === "keep" ? "left as typed" : "removed"}: {outside.join(" ")}
								</p>
							)}
							<div className="flex flex-wrap gap-2">
								<Button type="button" onClick={copyOutput} disabled={output === ""}>
									<Copy className="h-4 w-4" aria-hidden="true" /> Copy result
								</Button>
								<Button type="button" variant="outline" onClick={swap} disabled={output === ""} aria-label="Swap: move the result into the input and reverse the direction">
									<ArrowLeftRight className="h-4 w-4" aria-hidden="true" /> Swap
								</Button>
								<Button type="button" variant="ghost" onClick={() => setText("")} disabled={text === ""}>
									<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
								</Button>
							</div>
						</div>
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<Settings2 className="h-4 w-4" aria-hidden="true" />} title="Options" />
						<ToolField label="Alphabet" fieldId="caesar-alphabet">
							<Select value={presetId} onValueChange={setPresetId}>
								<SelectTrigger id="caesar-alphabet" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{ALPHABET_PRESETS.map((preset) => (
										<SelectItem key={preset.id} value={preset.id}>
											{preset.label}
										</SelectItem>
									))}
									<SelectItem value={CUSTOM}>Custom alphabet</SelectItem>
								</SelectContent>
							</Select>
						</ToolField>
						{presetId === CUSTOM && (
							<ToolField
								label="Custom alphabet, in order"
								value={customLetters}
								onChange={(event) => setCustomLetters(event.target.value)}
								spellCheck={false}
								autoCapitalize="off"
								className="font-mono"
								error={alphabetResult.ok === false ? alphabetResult.error : undefined}
								hint={
									alphabet?.caseSensitive
										? "Capitals and small letters are both listed, so they are treated as different characters."
										: "Type 2 to 64 characters. Spaces are ignored and small letters follow their capitals."
								}
							/>
						)}
						<ToolField label="Spaces, punctuation and the rest" fieldId="caesar-others">
							<Select value={others} onValueChange={(value) => setOthers(value as OtherCharacters)}>
								<SelectTrigger id="caesar-others" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="keep">Keep as typed</SelectItem>
									<SelectItem value="strip">Remove</SelectItem>
									<SelectItem value="groups">Remove, then group in fives</SelectItem>
								</SelectContent>
							</Select>
						</ToolField>
						<div className="flex items-start gap-3">
							<Switch id="caesar-digits" checked={shiftDigits && !alphabet?.hasDigits} disabled={alphabet?.hasDigits} onCheckedChange={setShiftDigits} />
							<div className="min-w-0 space-y-0.5">
								<Label htmlFor="caesar-digits">Shift digits too</Label>
								<p className="text-xs text-(--color-text-secondary)">
									{alphabet?.hasDigits ? "Your alphabet already contains digits." : "0 to 9 move on their own ring of ten."}
								</p>
							</div>
						</div>
					</ToolPanel>
					{alphabet && <MappingPanel alphabet={alphabet} shift={shift} digitShift={digitsActive ? digitShift : null} />}
				</ToolGridSide>
			</ToolGrid>

			{alphabet && letterCounts && (
				<CrackPanel
					alphabet={alphabet}
					letterCounts={letterCounts}
					scores={scores}
					ranked={ranked}
					looksUnshifted={looksUnshifted}
					cipherText={cipherText}
					isEncoding={isEncoding}
					shift={shift}
					shiftDigits={shiftDigits}
					order={order}
					onOrderChange={setOrder}
					onUse={applyShift}
				/>
			)}
		</ToolShell>
	);
}

function ShiftNote({
	direction,
	rawShift,
	shift,
	alphabet,
	digitShift,
}: {
	direction: CaesarDirection;
	rawShift: number;
	shift: number;
	alphabet: CipherAlphabet | null;
	digitShift: number | null;
}) {
	if (!alphabet) return null;
	const plain = alphabet.letters[0];
	const cipher = alphabet.letters[shift];
	const parts: string[] = [];
	if (rawShift !== shift) parts.push(`${rawShift} wraps round to ${shift}.`);
	if (shift === 0) parts.push("Shift 0 leaves the letters unchanged.");
	else if (direction === "encode") parts.push(`Each letter moves ${shift} forward: ${plain} becomes ${cipher}.`);
	else parts.push(`Each letter moves ${shift} back: ${cipher} becomes ${plain}.`);
	if (digitShift !== null) parts.push(`Digits move ${digitShift}: ${direction === "encode" ? `0 becomes ${digitShift}` : `${digitShift} becomes 0`}.`);
	return <p className="text-sm">{parts.join(" ")}</p>;
}

function MappingPanel({ alphabet, shift, digitShift }: { alphabet: CipherAlphabet; shift: number; digitShift: number | null }) {
	const size = alphabet.letters.length;
	const pairs = alphabet.letters.map((plain, i) => [plain, alphabet.letters[(i + shift) % size]] as const);
	const digitPairs = digitShift === null ? [] : Array.from({ length: 10 }, (_, i) => [String(i), String((i + digitShift) % 10)] as const);
	return (
		<ToolPanel>
			<ToolSectionTitle
				icon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
				title="Letter mapping"
				subtitle="Top: plain letter. Bottom: the cipher letter that replaces it."
			/>
			<PairGrid pairs={pairs} label="Plain letter to cipher letter" />
			{digitPairs.length > 0 && <PairGrid pairs={digitPairs} label="Plain digit to cipher digit" />}
		</ToolPanel>
	);
}

function PairGrid({ pairs, label }: { pairs: readonly (readonly [string, string])[]; label: string }) {
	return (
		<ul aria-label={label} className="grid grid-cols-[repeat(auto-fill,minmax(1.6rem,1fr))] gap-1 font-mono text-sm">
			{pairs.map(([plain, cipher]) => (
				<li key={plain} className="overflow-hidden border border-(--color-border) rounded-(--radius-element) text-center leading-6">
					<span className="block text-(--color-text-secondary)">{plain}</span>
					<span className="sr-only"> becomes </span>
					<span className="block bg-(--color-background-muted) font-semibold">{cipher}</span>
				</li>
			))}
		</ul>
	);
}

function CrackPanel({
	alphabet,
	letterCounts,
	scores,
	ranked,
	looksUnshifted,
	cipherText,
	isEncoding,
	shift,
	shiftDigits,
	order,
	onOrderChange,
	onUse,
}: {
	alphabet: CipherAlphabet;
	letterCounts: LetterCounts;
	scores: ShiftScore[] | null;
	ranked: ShiftScore[] | null;
	looksUnshifted: boolean;
	cipherText: string;
	isEncoding: boolean;
	shift: number;
	shiftDigits: boolean;
	order: "best" | "shift";
	onOrderChange: (order: "best" | "shift") => void;
	onUse: (shift: number) => void;
}) {
	const size = alphabet.letters.length;
	const rows = useMemo(() => {
		const list: { shift: number; chiSquared: number | null }[] =
			ranked && order === "best" ? ranked : Array.from({ length: size - 1 }, (_, i) => ({ shift: i + 1, chiSquared: scores?.[i + 1].chiSquared ?? null }));
		const sample = [...cipherText.trimStart().slice(0, PREVIEW_CHARS * 2)].slice(0, PREVIEW_CHARS).join("");
		return list.map((row) => ({ ...row, preview: caesar(sample, { shift: row.shift, direction: "decode", alphabet, shiftDigits }) }));
	}, [ranked, scores, order, size, cipherText, alphabet, shiftDigits]);

	const total = letterCounts.total;
	const best = ranked?.[0];

	return (
		<>
			<ToolPanel>
				<ToolSectionTitle
					icon={<BarChart3 className="h-4 w-4" aria-hidden="true" />}
					title="Letter frequency"
					subtitle="How often each cipher letter appears, placed above the plain letter it stands for at the current shift."
				/>
				<FrequencyChart alphabet={alphabet} letterCounts={letterCounts} shift={shift} />
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle
					icon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
					title={`Break it: all ${size - 1} shifts`}
					subtitle={
						isEncoding
							? "What someone without the shift sees when they try every possibility on your cipher text."
							: "Do not know the shift? Every possible reading of the cipher text above is listed here."
					}
				/>
				{total === 0 ? (
					<p className="text-sm text-(--color-text-secondary)">There are no letters from this alphabet to test yet. Type or paste a message above.</p>
				) : (
					<>
						{best && scores ? (
							<div className="space-y-2">
								<p className="text-sm" role="status">
									{looksUnshifted ? (
										<>The text already scores closest to English as it stands, so it may not be shifted at all.</>
									) : (
										<>
											Most English-like: <strong>shift {best.shift}</strong>, judged on {total.toLocaleString("en-US")} {total === 1 ? "letter" : "letters"}.
										</>
									)}
								</p>
								<ReliabilityNote total={total} />
								<ToolModeTabs
									ariaLabel="Order of the list"
									value={order}
									onValueChange={(value) => onOrderChange(value as "best" | "shift")}
									tabs={[
										{ value: "best", label: "Best match first" },
										{ value: "shift", label: "Shift 1 to 25" },
									]}
								/>
							</div>
						) : (
							<p className="text-sm text-(--color-text-secondary)">
								Ranking compares the text with English, so it works only when the alphabet is A to Z. These are listed in shift order; look for the line you can read.
							</p>
						)}
						<ol
							aria-label="Decoded text for every shift"
							tabIndex={0}
							className="max-h-[30rem] divide-y divide-(--color-border) overflow-y-auto border border-(--color-border) rounded-(--radius-container) focus-visible:outline-2 focus-visible:outline-(--color-accent)"
						>
							{rows.map((row) => {
								const isCurrent = !isEncoding && row.shift === shift;
								return (
									<li key={row.shift} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2", isCurrent && "bg-(--color-background-muted)")}>
										<div className="min-w-0">
											<p className="text-xs text-(--color-text-secondary)">
												<span className="font-semibold text-(--color-text-primary)">Shift {row.shift}</span>
												{row.chiSquared !== null && ` · chi-squared ${row.chiSquared < 100 ? row.chiSquared.toFixed(1) : Math.round(row.chiSquared).toLocaleString("en-US")}`}
											</p>
											<p className="line-clamp-2 break-words font-mono text-sm">{row.preview}</p>
										</div>
										<Button type="button" size="sm" variant="outline" disabled={isCurrent} aria-label={isCurrent ? `Shift ${row.shift} is in use` : `Decode with shift ${row.shift}`} onClick={() => onUse(row.shift)}>
											{isCurrent ? "In use" : "Use"}
										</Button>
									</li>
								);
							})}
						</ol>
						{scores && (
							<p className="text-xs leading-relaxed text-(--color-text-secondary)">
								Chi-squared adds up the squared gaps between the letter counts and what English would give, so lower is closer to English. English frequencies: Robert Lewand, Cryptological Mathematics (Mathematical Association of America, 2000), pp. 36-37.
							</p>
						)}
					</>
				)}
			</ToolPanel>
		</>
	);
}

/** Thresholds come from the measured success rates quoted in the page text. */
function ReliabilityNote({ total }: { total: number }) {
	if (total >= 50) {
		return (
			<p className="text-xs text-(--color-text-secondary)">
				That is enough for ordinary English prose. Names, lists, codes and other languages can still rank wrongly, so read the line before you trust it.
			</p>
		);
	}
	return (
		<p className="flex items-start gap-2 text-sm">
			<TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-warning)" aria-hidden="true" />
			<span>
				<strong>Short text can rank wrongly.</strong>{" "}
				{total < 20 ? "With fewer than 20 letters the right answer is often not on top. Read down the list for the line that makes sense." : "With fewer than 50 letters the top line is usually right, but not always. Check that it reads as real words."}
			</span>
		</p>
	);
}

function FrequencyChart({ alphabet, letterCounts, shift }: { alphabet: CipherAlphabet; letterCounts: LetterCounts; shift: number }) {
	const [active, setActive] = useState<number | null>(null);
	const { counts, total } = letterCounts;
	const size = alphabet.letters.length;
	const columns = alphabet.letters.map((plain, i) => {
		const position = (i + shift) % size;
		return {
			plain,
			cipher: alphabet.letters[position],
			count: counts[position],
			share: total === 0 ? 0 : (counts[position] / total) * 100,
			expected: alphabet.isEnglish ? ENGLISH_FREQUENCY[plain] : null,
		};
	});
	const highest = Math.max(...columns.map((c) => c.share), alphabet.isEnglish ? 12.702 : 0, 1);
	// Round the axis up to the next 5% so the top gridline has a clean label.
	const top = Math.ceil(highest / 5) * 5;
	const shown = active !== null ? columns[active] : undefined;

	return (
		<div className="space-y-3">
			<div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-(--color-text-secondary)">
				<span className="inline-flex items-center gap-1.5">
					<span aria-hidden="true" className="inline-block h-3 w-2 rounded-t-[3px] bg-(--color-accent)" /> This cipher text
				</span>
				{alphabet.isEnglish && (
					<span className="inline-flex items-center gap-1.5">
						<span aria-hidden="true" className="inline-block h-0.5 w-3 bg-(--color-text-primary)" /> Typical English
					</span>
				)}
			</div>
			<div className="overflow-x-auto" aria-hidden="true">
				<div className={cn("flex", size > 34 && "min-w-[40rem]")} onPointerLeave={() => setActive(null)}>
					<div className="flex h-36 w-7 shrink-0 flex-col justify-between pr-1 text-right text-[10px] leading-none text-(--color-text-secondary)">
						<span>{top}%</span>
						<span>0</span>
					</div>
					<div className="grid min-w-0 flex-1" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
						{columns.map((column, i) => (
							<div key={column.plain} className={cn("text-center font-mono", active === i && "bg-(--color-background-muted)")} onPointerEnter={() => setActive(i)} onClick={() => setActive(i)}>
								<div className="relative h-36 border-b border-t border-(--color-border)">
									<div
										className="absolute inset-x-px bottom-0 mx-auto max-w-4 rounded-t-[3px] bg-(--color-accent) transition-[height] motion-reduce:transition-none"
										style={{ height: `${(column.share / top) * 100}%` }}
									/>
									{column.expected !== null && <div className="absolute inset-x-0 h-0.5 bg-(--color-text-primary)" style={{ bottom: `calc(${(column.expected / top) * 100}% - 1px)` }} />}
								</div>
								<div className="pt-1 text-[10px] leading-4 text-(--color-text-secondary) sm:text-xs">{column.plain}</div>
								<div className="text-[10px] font-semibold leading-4 sm:text-xs">{column.cipher}</div>
							</div>
						))}
					</div>
				</div>
			</div>
			<p className="min-h-10 text-xs text-(--color-text-secondary)" aria-hidden="true">
				{shown
					? `Cipher ${shown.cipher} stands for ${shown.plain}: ${shown.count} of ${total.toLocaleString("en-US")} letters, ${percent(shown.share)}.${shown.expected !== null ? ` Typical English for ${shown.plain}: ${percent(shown.expected)}.` : ""}`
					: `Letters under the bars: plain letter, then cipher letter in bold.${alphabet.isEnglish ? " At the right shift the bars roughly follow the short lines." : ""} Point at or tap a column for its numbers.`}
			</p>
			<div className="relative">
				<table className="sr-only">
					<caption>Letter frequency at shift {shift}</caption>
					<thead>
						<tr>
							<th scope="col">Cipher letter</th>
							<th scope="col">Stands for</th>
							<th scope="col">Count</th>
							<th scope="col">Share</th>
							{alphabet.isEnglish && <th scope="col">Typical English</th>}
						</tr>
					</thead>
					<tbody>
						{columns.map((column) => (
							<tr key={column.plain}>
								<th scope="row">{column.cipher}</th>
								<td>{column.plain}</td>
								<td>{column.count}</td>
								<td>{percent(column.share)}</td>
								{column.expected !== null && <td>{percent(column.expected)}</td>}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
