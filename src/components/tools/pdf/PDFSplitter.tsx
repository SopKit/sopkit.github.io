"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FolderArchive, Scissors } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import type { SplitMode } from "@/lib/pdf/split-plan";
import { Choice, ErrorNote, fileSize, PdfFilePanel, RunButton, usePdfFile } from "./pdf-parts";

const MODES = [
	{ value: "ranges", label: "Page ranges" },
	{ value: "every", label: "Every few pages" },
	{ value: "single", label: "Single pages" },
];
const TOGETHER = "One file with all these pages";
const RESULTS = ["One file for each range", TOGETHER];

interface Part {
	name: string;
	url: string;
	size: number;
	pages: number;
}

export default function PDFSplitter() {
	const [mode, setMode] = useState<SplitMode>("ranges");
	const [ranges, setRanges] = useState("");
	const [result, setResult] = useState(RESULTS[0]);
	const [every, setEvery] = useState("2");
	const [progress, setProgress] = useState("");
	const [error, setError] = useState("");
	const [parts, setParts] = useState<Part[]>([]);
	const [archive, setArchive] = useState<{ url: string; size: number } | null>(null);
	const run = useRef(0);
	const urls = useRef<string[]>([]);

	const drop = () => {
		for (const url of urls.current) URL.revokeObjectURL(url);
		urls.current = [];
	};
	const clear = useRef((message = "") => {
		run.current++;
		drop();
		setParts([]);
		setArchive(null);
		setProgress("");
		setError(message);
	}).current;
	useEffect(() => () => {
		run.current++;
		for (const url of urls.current) URL.revokeObjectURL(url);
	}, []);
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);

	const split = async () => {
		clear();
		const id = run.current;
		setProgress("Reading the PDF...");
		try {
			const [{ openPdf, fileStem }, { keepPages }, { planSplit }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/keep-pages"), import("@/lib/pdf/split-plan")]);
			const pdf = await openPdf(file ?? undefined);
			const plan = planSplit({ mode, ranges, together: result === TOGETHER, every }, pdf.getPageCount());
			const files: { name: string; bytes: Uint8Array; pages: number }[] = [];
			for (const [index, { label, pages }] of plan.entries()) {
				if (index % 5 === 0) {
					setProgress(`Writing file ${index + 1} of ${plan.length}...`);
					// Lets the page show the progress between files.
					await new Promise((resolve) => setTimeout(resolve));
				}
				const bytes = await (await keepPages(pdf, pages)).save();
				if (run.current !== id) return;
				files.push({ name: `${fileStem(file?.name)}-${label}.pdf`, bytes, pages: pages.length });
			}
			const link = (bytes: Uint8Array, type: string) => {
				const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }));
				urls.current.push(url);
				return url;
			};
			if (files.length > 1) {
				const { zipSync } = await import("fflate");
				const zip = zipSync(Object.fromEntries(files.map((part) => [part.name, part.bytes])), { level: 0 });
				if (run.current !== id) return;
				setArchive({ url: link(zip, "application/zip"), size: zip.length });
			}
			setParts(files.map(({ name, bytes, pages }) => ({ name, pages, size: bytes.length, url: link(bytes, "application/pdf") })));
		} catch (cause) {
			if (run.current === id) setError(cause instanceof Error && cause.message ? cause.message : "The PDF could not be split.");
		} finally {
			if (run.current === id) setProgress("");
		}
	};

	return (
		<ToolShell>
			<PdfFilePanel refused={refused} file={file} pageCount={pageCount} onFiles={choose} onRemove={remove} />
			<ToolPanel>
				<ToolSectionTitle title="How to split" />
				<ToolModeTabs
					tabs={MODES}
					value={mode}
					ariaLabel="How to split"
					onChange={(value) => {
						clear();
						setMode(value as SplitMode);
					}}
				/>
				{mode === "ranges" && (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<ToolField
							label="Page ranges"
							placeholder="1-3, 4-10, 11-"
							hint={`Separate ranges with commas. 11- means page 11 to the end${pageCount ? `, page ${pageCount}` : ""}.`}
							value={ranges}
							onChange={(event) => {
								clear();
								setRanges(event.target.value);
							}}
						/>
						<Choice
							id="split-result"
							label="Result"
							value={result}
							options={RESULTS}
							onChange={(value) => {
								clear();
								setResult(value);
							}}
						/>
					</div>
				)}
				{mode === "every" && (
					<ToolField
						label="Pages per file"
						type="number"
						min="1"
						inputMode="numeric"
						hint={pageCount > 0 && Number(every) > 0 && Number(every) < pageCount ? `Gives ${Math.ceil(pageCount / Number(every))} files.` : "The last file holds the pages that are left over."}
						value={every}
						onChange={(event) => {
							clear();
							setEvery(event.target.value);
						}}
					/>
				)}
				{mode === "single" && <p className="text-sm text-(--color-text-secondary)">Every page becomes a PDF of its own{pageCount > 1 ? `: ${pageCount} files` : ""}.</p>}
			</ToolPanel>
			<RunButton busy={progress !== ""} busyLabel={progress} disabled={!file} icon={<Scissors className="h-4 w-4" aria-hidden="true" />} onClick={split}>
				Split PDF
			</RunButton>
			<ErrorNote message={error} />
			<div aria-live="polite">
				{parts.length > 0 && (
					<ToolPanel>
						<ToolSectionTitle title={parts.length === 1 ? "New PDF" : `${parts.length} new PDFs`} />
						{archive && (
							<Button asChild size="lg">
								<a href={archive.url} download={`${file?.name.replace(/\.pdf$/i, "") ?? "document"}-split.zip`}>
									<FolderArchive className="h-4 w-4" aria-hidden="true" /> Download all as ZIP ({fileSize(archive.size)})
								</a>
							</Button>
						)}
						<ul className="max-h-96 divide-y divide-(--color-border) overflow-y-auto">
							{parts.map((part) => (
								<li key={part.name} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
									<span className="min-w-0 break-all">
										{part.name}
										<span className="text-(--color-text-secondary)">
											{" "}
											· {part.pages} {part.pages === 1 ? "page" : "pages"} · {fileSize(part.size)}
										</span>
									</span>
									<Button asChild variant="outline" size="sm">
										<a href={part.url} download={part.name} aria-label={`Download ${part.name}`}>
											<Download className="h-4 w-4" aria-hidden="true" /> Download
										</a>
									</Button>
								</li>
							))}
						</ul>
					</ToolPanel>
				)}
			</div>
		</ToolShell>
	);
}
