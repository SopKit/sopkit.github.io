"use client";

/**
 * @file src/components/tools/exam/PdfCompressor200kb.tsx
 * @description Brings a PDF under a KB limit and says what it had to give up.
 */

import { Download, FileText, Trash2 } from "lucide-react";
import * as React from "react";

import {
	ToolDropzone,
	ToolField,
	ToolFileBar,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { byteRange, formatKb, rangeProblem } from "@/lib/exam/file-size";
import { type ShrinkMethod, type ShrunkPdf, shrinkPdf } from "@/lib/exam/pdf-pictures";
import { baseName, saveBlob } from "@/lib/image/print-render";

import { CheckList, Message } from "./parts";

const LIMITS = [100, 200, 300, 500];

const METHODS: Record<ShrinkMethod, { title: string; text: string }> = {
	untouched: { title: "Your file already fits", text: "It is inside the limit, so it was left exactly as it is." },
	cleaned: { title: "Repacked, nothing lost", text: "The file was written again without waste. Text and pictures are the same as before." },
	pictures: { title: "Pictures inside the PDF were compressed", text: "Typed text is still text: you can select and search it. Scanned pages are a little softer." },
	pages: {
		title: "Every page is now a picture",
		text: "This was the only way to reach the limit. The page looks the same, but text can no longer be selected, searched or clicked.",
	},
};

export default function PdfCompressor200kb() {
	const id = React.useId();
	const [file, setFile] = React.useState<File | null>(null);
	const [max, setMax] = React.useState("200");
	const [min, setMin] = React.useState("");
	const [allowPages, setAllowPages] = React.useState(true);
	const [busy, setBusy] = React.useState<string | null>(null);
	const [error, setError] = React.useState<string | null>(null);
	const [done, setDone] = React.useState<(ShrunkPdf & { maxKb: number; minKb: number }) | null>(null);
	const runs = React.useRef(0);
	React.useEffect(
		() => () => {
			runs.current++;
		},
		[],
	);

	const minKb = Number(min || "0");
	const maxKb = Number(max);
	const problem = rangeProblem(minKb, maxKb);

	const run = async (source: File, limits: { minKb: number; maxKb: number }, pages: boolean) => {
		const now = ++runs.current;
		setError(null);
		setDone(null);
		setBusy("Starting");
		try {
			const { minBytes, maxBytes } = byteRange(limits.minKb, limits.maxKb);
			const result = await shrinkPdf(source, minBytes, maxBytes, {
				allowPages: pages,
				progress: (text) => now === runs.current && setBusy(text),
			});
			if (now === runs.current) setDone({ ...result, ...limits });
		} catch (reason) {
			if (now === runs.current) setError(reason instanceof Error ? reason.message : "The PDF could not be compressed.");
		} finally {
			if (now === runs.current) setBusy(null);
		}
	};

	const open = (files: File[]) => {
		if (!files[0]) return;
		setFile(files[0]);
		if (!problem) void run(files[0], { minKb, maxKb }, allowPages);
	};
	const change = () => {
		runs.current++;
		setDone(null);
		setBusy(null);
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolDropzone
						title={file ? "Choose another PDF" : `Choose a PDF to bring under ${problem ? "your limit" : `${maxKb} KB`}`}
						subtitle="Certificates, mark sheets and other scans"
						accept="application/pdf,.pdf"
						icon={<FileText aria-hidden="true" className="h-7 w-7 text-(--color-text-primary)" />}
						disabled={busy !== null}
						onFiles={open}
					/>
					{file && (
						<ToolPanel>
							<ToolSectionTitle>Result</ToolSectionTitle>
							<ToolFileBar>
								<span className="min-w-0 [overflow-wrap:anywhere]">
									{file.name} · {formatKb(file.size)}
								</span>
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={() => {
										change();
										setFile(null);
										setError(null);
									}}
								>
									<Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
									Remove
								</Button>
							</ToolFileBar>
							{busy && (
								<p role="status" className="text-sm text-(--color-text-secondary)">
									{busy}…
								</p>
							)}
							{error && <Message tone="error">{error}</Message>}
							<div aria-live="polite" className="space-y-4">
								{done && (
									<>
										<CheckList
											items={[
												{ label: "File size", value: `${formatKb(file.size)} to ${formatKb(done.bytes.length)}`, ok: !done.over },
												{ label: "Pages", value: String(done.pages), ok: null },
											]}
										/>
										{done.over ? (
											<Message tone="error" title={`${done.maxKb} KB cannot be reached`}>
												The smallest version is {formatKb(done.bytes.length)}
												{done.pages > 1 ? `, about ${formatKb(done.bytes.length / done.pages)} a page. Upload fewer pages, or` : ". Scan the page in black and white, or"}{" "}
												{allowPages ? "ask whether the form takes a larger file." : "switch on “Turn pages into pictures if needed”."}
											</Message>
										) : (
											<Message tone={done.method === "pages" ? "warn" : "ok"} title={METHODS[done.method].title}>
												{METHODS[done.method].text}
												{done.setting && done.method === "pages" && ` Pages were saved at ${done.setting.step} DPI. Zoom in and check the small print.`}
											</Message>
										)}
										{done.filler > 0 && (
											<p className="text-xs text-(--color-text-secondary)">
												The content is {formatKb(done.bytes.length - done.filler)}. An unused block was added inside the file to reach your {done.minKb} KB minimum.
											</p>
										)}
										{done.signed && done.method !== "untouched" && (
											<Message tone="warn" title="This PDF was digitally signed">
												Rewriting it breaks the signature, so a DigiLocker or other e-signed document can no longer be verified. Keep the original as well.
											</Message>
										)}
										{!done.over && (
											<Button
												type="button"
												className="w-full"
												onClick={() =>
													saveBlob(
														new Blob([done.bytes as BlobPart], { type: "application/pdf" }),
														done.method === "untouched" ? file.name : `${baseName(file.name)}-${done.maxKb}kb.pdf`,
													)
												}
											>
												<Download aria-hidden="true" className="h-4 w-4" />
												Download PDF ({formatKb(done.bytes.length)})
											</Button>
										)}
									</>
								)}
							</div>
						</ToolPanel>
					)}
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle>Limit</ToolSectionTitle>
						<div className="flex flex-wrap gap-2">
							{LIMITS.map((limit) => (
								<Button
									key={limit}
									type="button"
									size="sm"
									variant={maxKb === limit ? "default" : "outline"}
									aria-pressed={maxKb === limit}
									onClick={() => {
										setMax(String(limit));
										change();
									}}
								>
									{limit} KB
								</Button>
							))}
						</div>
						<div className="grid grid-cols-2 gap-4">
							<ToolField
								label="Maximum (KB)"
								fieldId={`${id}-max`}
								type="number"
								inputMode="decimal"
								value={max}
								onChange={(event) => {
									setMax(event.target.value);
									change();
								}}
							/>
							<ToolField
								label="Minimum (KB)"
								fieldId={`${id}-min`}
								type="number"
								inputMode="decimal"
								placeholder="none"
								value={min}
								onChange={(event) => {
									setMin(event.target.value);
									change();
								}}
							/>
						</div>
						<p className="text-xs text-(--color-text-secondary)">
							NTA and UPSC certificates have a floor as well: 50 KB to 300 KB. A PDF that is too small is refused too.
						</p>
						<div className="flex items-start justify-between gap-4">
							<div>
								<p className="text-sm font-medium text-(--color-text-primary)">Turn pages into pictures if needed</p>
								<p className="text-xs text-(--color-text-secondary)">Used only when nothing gentler reaches the limit.</p>
							</div>
							<Switch
								aria-label="Turn pages into pictures if needed"
								checked={allowPages}
								onCheckedChange={(on) => {
									setAllowPages(on);
									change();
								}}
							/>
						</div>
						{problem && <Message tone="error">{problem}</Message>}
						<Button
							type="button"
							className="w-full"
							disabled={!file || busy !== null || problem !== null}
							onClick={() => file && run(file, { minKb, maxKb }, allowPages)}
						>
							Compress
						</Button>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
