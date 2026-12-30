"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowDownUp, Check, Copy, Download, Trash2 } from "lucide-react";
import { DS, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { englishWordsIn, hasUnicodeHindi, krutiDevKey, krutiDevToUnicode, unicodeToKrutiDev } from "@/lib/hindi/kruti-dev";

/** /hinglish-to-hindi does the same job as the phonetic typing tool, so it shows that tool. */
const HindiTypingTool = dynamic(() => import("@/components/tools/text/HindiTypingTool"));

type Direction = "kruti-to-uni" | "uni-to-kruti";

const HINDI_FONT =
	'Mangal, "Nirmala UI", "Noto Sans Devanagari", "Kohinoor Devanagari", "Devanagari Sangam MN", "Lohit Devanagari", sans-serif';

const EXAMPLES: Record<Direction, string> = {
	"kruti-to-uni": "Hkkjr ljdkj dh vf/klwpuk ds vuqlkj fo|ky; 15 vxLr dks cUn jgsxkA",
	"uni-to-kruti": "भारत सरकार की अधिसूचना के अनुसार विद्यालय 15 अगस्त को बन्द रहेगा।",
};

const COPY: Record<Direction, { from: string; to: string; placeholder: string; empty: string }> = {
	"kruti-to-uni": {
		from: "Kruti Dev 010 text",
		to: "Unicode Hindi",
		placeholder: "Hkkjr fdrkc fgUnh",
		empty: "भारत किताब हिन्दी",
	},
	"uni-to-kruti": {
		from: "Unicode Hindi text",
		to: "Kruti Dev 010 codes",
		placeholder: "भारत किताब हिन्दी",
		empty: "Hkkjr fdrkc fgUnh",
	},
};

const KEY_ROWS = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];
const SHIFTED_ROWS = ["~!@#$%^&*()_+", "QWERTYUIOP{}|", 'ASDFGHJKL:"', "ZXCVBNM<>?"];

function KeyFace({ char }: { char: string }) {
	const drawn = krutiDevKey(char);
	return (
		<span className="flex flex-col items-center">
			<span lang="hi" style={{ fontFamily: HINDI_FONT }} className="text-lg leading-normal text-(--color-text-primary)">
				{/^[\u0901-\u0903\u093C\u093E-\u094D]/.test(drawn) ? `◌${drawn}` : drawn}
			</span>
			<span className="font-mono text-[11px] text-(--color-text-secondary)">{char}</span>
		</span>
	);
}

function Converter({ start }: { start: Direction }) {
	const [direction, setDirection] = useState<Direction>(start);
	const [text, setText] = useState("");
	const [copied, setCopied] = useState(false);
	const [error, setError] = useState("");

	const fromKruti = direction === "kruti-to-uni";
	const { output, unsupported } = useMemo(() => {
		if (fromKruti) return { output: krutiDevToUnicode(text), unsupported: [] as string[] };
		const result = unicodeToKrutiDev(text);
		return { output: result.text, unsupported: result.unsupported };
	}, [fromKruti, text]);

	const hindiFound = hasUnicodeHindi(text);
	const wrongWay = text.trim() !== "" && (fromKruti ? hindiFound && !/[A-Za-z]{2}/.test(text) : !hindiFound && /[A-Za-z]/.test(text));
	const english = fromKruti ? englishWordsIn(text) : [];

	useEffect(() => {
		if (!copied) return;
		const id = window.setTimeout(() => setCopied(false), 2000);
		return () => window.clearTimeout(id);
	}, [copied]);

	const turn = (next: Direction, nextText: string) => {
		setDirection(next);
		setText(nextText);
		setError("");
		setCopied(false);
	};

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(output);
			setCopied(true);
			setError("");
		} catch {
			setError("The browser did not allow copying. Select the result and copy it yourself.");
		}
	};

	const download = () => {
		const url = URL.createObjectURL(new Blob([output], { type: "text/plain;charset=utf-8" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = fromKruti ? "unicode-hindi.txt" : "kruti-dev-010.txt";
		document.body.append(link);
		link.click();
		link.remove();
		window.setTimeout(() => URL.revokeObjectURL(url), 1000);
	};

	const labels = COPY[direction];
	const hindiBox = { fontFamily: HINDI_FONT };
	const codeBox = "h-44 md:h-64 font-mono text-base leading-relaxed";
	const hindiBoxClass = "h-44 md:h-64 text-lg leading-loose";

	return (
		<ToolShell data-clarity-mask="true">
			<ToolModeTabs
				ariaLabel="Direction"
				tabs={[
					{ value: "kruti-to-uni", label: "Kruti Dev to Unicode" },
					{ value: "uni-to-kruti", label: "Unicode to Kruti Dev" },
				]}
				value={direction}
				onChange={(value) => {
					if (value !== direction) turn(value as Direction, "");
				}}
			/>
			<ToolPanel>
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
					<div className={DS.field.wrapper}>
						<Label htmlFor="kruti-in">{labels.from}</Label>
						<Textarea
							id="kruti-in"
							lang={fromKruti ? undefined : "hi"}
							value={text}
							onChange={(e) => {
								turn(direction, e.target.value);
							}}
							placeholder={labels.placeholder}
							autoCapitalize="off"
							autoCorrect="off"
							autoComplete="off"
							spellCheck={false}
							style={fromKruti ? undefined : hindiBox}
							className={fromKruti ? codeBox : hindiBoxClass}
						/>
					</div>
					<div className={DS.field.wrapper}>
						<Label htmlFor="kruti-out">{labels.to}</Label>
						<Textarea
							id="kruti-out"
							lang={fromKruti ? "hi" : undefined}
							value={output}
							readOnly
							placeholder={labels.empty}
							spellCheck={false}
							style={fromKruti ? hindiBox : undefined}
							className={fromKruti ? hindiBoxClass : codeBox}
						/>
					</div>
				</div>

				{wrongWay && (
					<div role="alert" className="flex flex-wrap items-center gap-3 rounded-(--radius-container) border border-(--color-border-emphasized) p-3 text-sm">
						<p className="flex-1 basis-64">
							{fromKruti
								? "This is already Unicode Hindi, so there is nothing to convert. Did you want Kruti Dev codes?"
								: "There is no Unicode Hindi here. If these letters are Kruti Dev codes, convert them the other way."}
						</p>
						<Button type="button" size="sm" variant="outline" className="min-h-10" onClick={() => turn(fromKruti ? "uni-to-kruti" : "kruti-to-uni", text)}>
							<ArrowDownUp className="h-4 w-4" aria-hidden="true" />
							{fromKruti ? "Convert to Kruti Dev" : "Convert to Unicode"}
						</Button>
					</div>
				)}
				<div role="status" className="space-y-2 text-sm text-(--color-text-secondary) empty:hidden">
					{english.length > 0 && (
						<p>
							Some of this looks like English ({english.slice(0, 5).join(", ")}). Kruti Dev codes are ordinary English letters, so English words turn into meaningless Hindi. Convert the
							Hindi parts alone.
						</p>
					)}
					{!wrongWay && unsupported.length > 0 && (
						<p>
							Kruti Dev 010 has no glyph for {unsupported.slice(0, 12).join(" ")}. They are copied as they are and will look like something else in that font. Set them in another font, such
							as Arial.
						</p>
					)}
					{!fromKruti && !wrongWay && output !== "" && <p>It looks like random letters until you paste it and set the font to Kruti Dev 010.</p>}
				</div>

				<div className={DS.actionRow}>
					{text === "" ? (
						<Button type="button" size="sm" variant="outline" className="min-h-10" onClick={() => setText(EXAMPLES[direction])}>
							Try an example
						</Button>
					) : (
						<Button type="button" size="sm" variant="outline" className="min-h-10" onClick={() => turn(direction, "")}>
							<Trash2 className="h-4 w-4" aria-hidden="true" />
							Clear
						</Button>
					)}
					<div className="flex flex-wrap gap-2">
						<Button type="button" size="sm" className="min-h-10" onClick={copy} disabled={output === ""}>
							{copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
							{copied ? "Copied" : "Copy result"}
						</Button>
						<Button type="button" size="sm" variant="outline" className="min-h-10" onClick={download} disabled={output === ""}>
							<Download className="h-4 w-4" aria-hidden="true" />
							Download .txt
						</Button>
						<Button
							type="button"
							size="sm"
							variant="outline"
							className="min-h-10"
							disabled={output === ""}
							onClick={() => turn(fromKruti ? "uni-to-kruti" : "kruti-to-uni", output)}
						>
							<ArrowDownUp className="h-4 w-4" aria-hidden="true" />
							Convert back
						</Button>
					</div>
				</div>
				{error && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle
					title="What each key draws in Kruti Dev 010"
					subtitle="Use it to check a letter that came out wrong. Each box shows the plain key first, then the same key with Shift."
				/>
				<div className="space-y-2">
					{KEY_ROWS.map((row, r) => (
						<ul key={row} className="flex flex-wrap gap-1.5">
							{[...row].map((char, c) => (
								<li key={char} className="flex min-w-16 justify-around gap-2 rounded-(--radius-element) border border-(--color-border) px-2 py-1 lg:min-w-14 lg:px-1">
									<KeyFace char={char} />
									<KeyFace char={SHIFTED_ROWS[r][c]} />
								</li>
							))}
						</ul>
					))}
				</div>
			</ToolPanel>
		</ToolShell>
	);
}

export default function KrutiDevConverter({ defaultMode = "kruti-to-uni" }: { defaultMode?: string }) {
	if (defaultMode === "hinglish-to-hindi") return <HindiTypingTool />;
	return <Converter start={defaultMode === "uni-to-kruti" ? "uni-to-kruti" : "kruti-to-uni"} />;
}
