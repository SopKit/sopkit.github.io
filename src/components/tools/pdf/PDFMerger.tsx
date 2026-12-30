"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowDown, ArrowDownAZ, ArrowUp, Combine, GripVertical, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolDropzone, ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { sortFilesByName } from "@/components/tools/shared/design-system/folder-files";
import { moveItem } from "@/components/tools/shared/design-system/reorder";
import { cn } from "@/lib/utils";
import PdfFirstPage from "./PdfFirstPage";
import { ErrorNote, fileSize, PdfResultPanel, RunButton, usePdfJob } from "./pdf-parts";

interface MergeFile {
	id: number;
	file: File;
	pageCount: number;
	pages: string;
}

export default function PdfMerger() {
	const { busy, error, result, clear, start } = usePdfJob();
	const [files, setFiles] = useState<MergeFile[]>([]);
	const [refused, setRefused] = useState<string[]>([]);
	const [reading, setReading] = useState(false);
	const next = useRef(0);
	const [dragFrom, setDragFrom] = useState<number | null>(null);
	const [dropAt, setDropAt] = useState<number | null>(null);
	const [announcement, setAnnouncement] = useState("");

	const add = useCallback(
		async (chosen: File[]) => {
			clear();
			setRefused([]);
			setReading(true);
			const { openPdf } = await import("@/lib/pdf/open-pdf");
			const problems: string[] = [];
			for (const file of chosen) {
				try {
					const pageCount = (await openPdf(file)).getPageCount();
					const id = next.current++;
					setFiles((previous) => [...previous, { id, file, pageCount, pages: "" }]);
				} catch (cause) {
					problems.push(cause instanceof Error ? cause.message : `"${file.name}" could not be opened.`);
				}
			}
			setRefused(problems);
			setReading(false);
		},
		[clear],
	);
	const change = (edit: (files: MergeFile[]) => MergeFile[]) => {
		clear();
		setFiles(edit);
	};
	const move = (from: number, to: number) => {
		if (from === to || to < 0 || to >= files.length) return;
		setAnnouncement(`${files[from].file.name} moved to position ${to + 1} of ${files.length}`);
		change((previous) => moveItem(previous, from, to));
	};
	const sortByName = () => {
		const order = sortFilesByName(files.map(({ file }) => file));
		setAnnouncement("Files sorted by name");
		change((previous) => [...previous].sort((a, b) => order.indexOf(a.file) - order.indexOf(b.file)));
	};
	const endDrag = () => {
		setDragFrom(null);
		setDropAt(null);
	};

	const run = () =>
		start(async () => {
			const [{ openPdf, pagesWord, PdfFileError }, { joinPages }, { pagesAsTyped }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/keep-pages"), import("@/lib/pdf/split-plan")]);
			const parts = [];
			for (const { file, pageCount, pages } of files) {
				try {
					parts.push({ source: await openPdf(file), pages: pagesAsTyped(pages, pageCount) });
				} catch (cause) {
					throw cause instanceof PdfFileError ? new PdfFileError(`${file.name}: ${cause.message}`) : cause;
				}
			}
			const bytes = await (await joinPages(parts)).save({ updateFieldAppearances: false });
			const total = parts.reduce((sum, { pages }) => sum + pages.length, 0);
			return {
				blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
				name: "merged-document.pdf",
				summary: `${files.length} files, ${pagesWord(total)} in all.`,
			};
		}, "The files could not be merged.");

	const total = files.reduce((sum, { file }) => sum + file.size, 0);
	const pageTotal = files.reduce((sum, { pageCount }) => sum + pageCount, 0);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="PDF files" />
				<ToolDropzone title={files.length ? "Add more PDF files" : "Drop PDF files here or click to choose"} subtitle="They are joined in the order of the list" accept=".pdf,application/pdf" multiple onFiles={add} />
				{reading && <p className="text-sm">Reading files...</p>}
				<ErrorNote message={refused.join("\n")} />
				{files.length > 0 && (
					<>
						<div className="flex flex-wrap items-center justify-between gap-2 text-sm">
							<span>
								{files.length} {files.length === 1 ? "file" : "files"}, {pageTotal.toLocaleString("en-US")} {pageTotal === 1 ? "page" : "pages"}, {fileSize(total)}
							</span>
							<span className="flex flex-wrap gap-1">
								{files.length > 1 && (
									<Button type="button" variant="ghost" size="sm" onClick={sortByName}>
										<ArrowDownAZ className="h-4 w-4" aria-hidden="true" /> Sort by name
									</Button>
								)}
								<Button type="button" variant="ghost" size="sm" onClick={() => change(() => [])}>
									Remove all
								</Button>
							</span>
						</div>
						{files.length > 1 && (
							<p className="text-sm text-(--color-text-secondary)">
								The first file comes first in the result. <span className="pointer-coarse:hidden">Drag a file, or use its arrows, to move it.</span>
								<span className="hidden pointer-coarse:inline">Use the arrows to move a file.</span>
							</p>
						)}
						<ol className="space-y-3">
							{files.map(({ id, file, pageCount, pages }, index) => (
								<li
									key={id}
									onDragOver={(event) => {
										if (dragFrom === null) return;
										event.preventDefault();
										setDropAt(index);
									}}
									onDrop={(event) => {
										if (dragFrom === null) return;
										event.preventDefault();
										move(dragFrom, index);
										endDrag();
									}}
									className={cn(
										"space-y-3 rounded-(--radius-container) border border-(--color-border) p-3",
										dragFrom === index && "opacity-50",
										dropAt === index && dragFrom !== null && dragFrom !== index && "border-(--color-accent)",
									)}
								>
									{/* Only this part can be dragged, so text in the page box below can still be selected. */}
									<div
										draggable={files.length > 1}
										onDragStart={(event) => {
											event.dataTransfer.effectAllowed = "move";
											event.dataTransfer.setData("text/plain", file.name);
											setDragFrom(index);
										}}
										onDragEnd={endDrag}
										className={cn("flex items-start gap-2", files.length > 1 && "cursor-grab")}
									>
										{files.length > 1 && <GripVertical className="mt-0.5 hidden h-4 w-4 shrink-0 text-(--color-text-secondary) sm:block" aria-hidden="true" />}
										<PdfFirstPage file={file} />
										{/* On a phone the buttons sit under the name, so a long name has the whole width. */}
										<div className="min-w-0 flex-1 sm:flex sm:items-start sm:justify-between sm:gap-2">
											<p className="min-w-0 text-sm">
												<span className="block break-all font-medium">
													{index + 1}. {file.name}
												</span>
												<span className="text-(--color-text-secondary)">
													{fileSize(file.size)} · {pageCount} {pageCount === 1 ? "page" : "pages"}
												</span>
											</p>
											<div className="-ml-3 flex shrink-0 sm:ml-0">
												<Button type="button" variant="ghost" size="sm" disabled={index === 0} onClick={() => move(index, index - 1)} aria-label={`Move ${file.name} up`}>
													<ArrowUp className="h-4 w-4" aria-hidden="true" />
												</Button>
												<Button type="button" variant="ghost" size="sm" disabled={index === files.length - 1} onClick={() => move(index, index + 1)} aria-label={`Move ${file.name} down`}>
													<ArrowDown className="h-4 w-4" aria-hidden="true" />
												</Button>
												<Button type="button" variant="ghost" size="sm" onClick={() => change((previous) => previous.filter((entry) => entry.id !== id))} aria-label={`Remove ${file.name}`}>
													<Trash2 className="h-4 w-4" aria-hidden="true" />
												</Button>
											</div>
										</div>
									</div>
									<ToolField
										label="Pages to use"
										placeholder="All pages"
										hint="For example 5, 1-3. The order you type is kept."
										value={pages}
										onChange={(event) => {
											const { value } = event.target;
											change((previous) => previous.map((entry) => (entry.id === id ? { ...entry, pages: value } : entry)));
										}}
									/>
								</li>
							))}
						</ol>
						<p role="status" aria-live="polite" className="sr-only">
							{announcement}
						</p>
					</>
				)}
			</ToolPanel>
			<RunButton busy={busy} busyLabel="Merging..." disabled={files.length < 2 || reading} icon={<Combine className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				{files.length > 1 ? `Merge ${files.length} PDF files` : "Merge PDF files"}
			</RunButton>
			{files.length === 1 && <p className="text-sm text-(--color-text-secondary)">Add at least one more file.</p>}
			<ErrorNote message={error} />
			<PdfResultPanel title="Merged PDF" result={result} />
		</ToolShell>
	);
}
