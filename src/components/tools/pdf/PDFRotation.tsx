"use client";

import { useState } from "react";
import { RotateCcw, RotateCw, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";
import PdfThumbs from "./PdfThumbs";
import { usePdfView } from "./usePdfView";

const GROUPS = [
	{ label: "All pages", test: () => true },
	{ label: "Odd pages", test: (index: number) => index % 2 === 0 },
	{ label: "Even pages", test: (index: number) => index % 2 === 1 },
];

export default function PDFRotation() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const { view } = usePdfView(pageCount ? file : null);
	/** Extra clockwise turn per page. Not reduced to 0-360, so the picture always turns the short way. */
	const [turns, setTurns] = useState<Record<number, number>>({});
	const changed = Object.values(turns).filter((turn) => turn % 360 !== 0).length;

	const turn = (test: (index: number) => boolean, by: number) => {
		clear();
		setTurns((previous) => {
			const next = { ...previous };
			for (let index = 0; index < pageCount; index++) if (test(index)) next[index] = (next[index] ?? 0) + by;
			return next;
		});
	};

	const run = () =>
		start(async () => {
			const [{ openPdf, pagesWord, PdfFileError, fileStem }, { degrees }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("pdf-lib")]);
			const pdf = await openPdf(file ?? undefined);
			if (!changed) throw new PdfFileError("Turn at least one page first. The pictures show how each page will look.");
			let first = 0;
			pdf.getPages().forEach((page, index) => {
				const by = turns[index] ?? 0;
				if (by % 360 === 0) return;
				first ||= index + 1;
				page.setRotation(degrees((((page.getRotation().angle + by) % 360) + 360) % 360));
			});
			const bytes = await pdf.save();
			return {
				blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
				name: `${fileStem(file?.name)}-rotated.pdf`,
				summary: `${pagesWord(changed)} of ${pageCount} turned. The turn is saved in the file, so every reader shows it.`,
				startPage: first,
			};
		}, "The pages could not be turned.");

	return (
		<ToolShell>
			<PdfFilePanel refused={refused}
				file={file}
				pageCount={pageCount}
				onFiles={(files) => {
					setTurns({});
					choose(files);
				}}
				onRemove={remove}
			/>
			{file && pageCount > 0 && (
				<ToolPanel>
					<ToolSectionTitle title="Turn pages" />
					<div className="flex flex-wrap items-end gap-4">
						{GROUPS.filter((_, i) => pageCount > 1 || i === 0).map(({ label, test }) => (
							<div key={label} role="group" aria-label={label} className="space-y-1.5">
								<p className="text-sm font-medium">{label}</p>
								<div className="flex gap-2">
									<Button type="button" variant="outline" size="sm" onClick={() => turn(test, -90)} aria-label={`Turn ${label.toLowerCase()} left`}>
										<RotateCcw className="h-4 w-4" aria-hidden="true" /> Left
									</Button>
									<Button type="button" variant="outline" size="sm" onClick={() => turn(test, 90)} aria-label={`Turn ${label.toLowerCase()} right`}>
										<RotateCw className="h-4 w-4" aria-hidden="true" /> Right
									</Button>
								</div>
							</div>
						))}
						{changed > 0 && (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={() => {
									clear();
									setTurns({});
								}}
							>
								<Undo2 className="h-4 w-4" aria-hidden="true" /> Undo all turns
							</Button>
						)}
					</div>
					{view && (
						<PdfThumbs view={view} turnOf={(index) => turns[index] ?? 0}>
							{(index) => (
								<span className="mt-1 flex items-center justify-center gap-1">
									<Button type="button" variant="ghost" size="sm" onClick={() => turn((i) => i === index, -90)} aria-label={`Turn page ${index + 1} left`}>
										<RotateCcw className="h-4 w-4" aria-hidden="true" />
									</Button>
									<Button type="button" variant="ghost" size="sm" onClick={() => turn((i) => i === index, 90)} aria-label={`Turn page ${index + 1} right`}>
										<RotateCw className="h-4 w-4" aria-hidden="true" />
									</Button>
								</span>
							)}
						</PdfThumbs>
					)}
				</ToolPanel>
			)}
			<RunButton busy={busy} busyLabel="Turning pages..." disabled={!file} icon={<RotateCw className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Save rotated PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Rotated PDF" result={result} />
		</ToolShell>
	);
}
