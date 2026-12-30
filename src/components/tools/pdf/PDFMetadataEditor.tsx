"use client";

import { useCallback, useEffect, useState } from "react";
import { Eraser, Save } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import type { DetailReport, PdfDetails } from "@/lib/pdf/metadata";
import { ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";

const FIELDS: { key: keyof PdfDetails; label: string; hint?: string }[] = [
	{ key: "title", label: "Title", hint: "Shown in the window or tab title of many readers." },
	{ key: "author", label: "Author" },
	{ key: "subject", label: "Subject" },
	{ key: "keywords", label: "Keywords", hint: "Separate them with commas." },
	{ key: "creator", label: "Made with (Creator)", hint: "The program the document was written in." },
	{ key: "producer", label: "PDF producer", hint: "The program that wrote the PDF." },
];

const EMPTY: PdfDetails = { title: "", author: "", subject: "", keywords: "", creator: "", producer: "" };

export default function PDFMetadataEditor() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const [details, setDetails] = useState<PdfDetails>(EMPTY);
	const [report, setReport] = useState<DetailReport | null>(null);

	const load = useCallback(async (next: File) => {
		const [{ openPdf }, { readDetails }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/metadata")]);
		return readDetails(await openPdf(next));
	}, []);

	useEffect(() => {
		setReport(null);
		setDetails(EMPTY);
		if (!file || !pageCount) return;
		let cancelled = false;
		load(file)
			.then((next) => {
				if (cancelled) return;
				setReport(next);
				// What only the XMP packet knows is offered for editing too.
				setDetails({ ...next.xmp, ...Object.fromEntries(Object.entries(next.details).filter(([key, value]) => value || !next.xmp[key as keyof PdfDetails])) } as PdfDetails);
			})
			.catch(() => {});
		return () => {
			cancelled = true;
		};
	}, [file, pageCount, load]);

	const run = (strip: boolean) =>
		start(async () => {
			const [{ openPdf, fileStem }, { removeDetails, writeDetails }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/metadata")]);
			const pdf = await openPdf(file ?? undefined);
			let summary = "";
			if (strip) {
				const done = await removeDetails(pdf);
				const parts = [
					done.details && `${done.details} ${done.details === 1 ? "entry" : "entries"} in the document details`,
					done.packets && `${done.packets} XMP ${done.packets === 1 ? "packet" : "packets"}`,
					done.photos && `camera details in ${done.photos} ${done.photos === 1 ? "photo" : "photos"}`,
				].filter(Boolean);
				summary = parts.length ? `Removed: ${parts.join(", ")}. The page content is unchanged.` : "This PDF had no metadata, so there was nothing to remove.";
			} else {
				await writeDetails(pdf, details);
				summary = `Saved the details${report?.hasXmp ? " in both places where this PDF keeps them" : ""}. Empty fields were removed.`;
			}
			const bytes = await pdf.save({ updateFieldAppearances: false });
			const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
			// Read the new file back, so the message is about what is really in it.
			const after = await load(new File([blob], "check.pdf"));
			const left = [...Object.values(after.details), ...Object.values(after.xmp), after.created, after.modified].filter(Boolean).length + after.extra.length;
			if (strip && left) throw new Error("Some details could not be removed from this PDF, so no file is offered.");
			return { blob, name: `${fileStem(file?.name)}-${strip ? "no-metadata" : "metadata"}.pdf`, summary };
		}, "The details could not be saved.");

	const differs = report ? FIELDS.filter(({ key }) => report.xmp[key] && report.details[key]) : [];

	return (
		<ToolShell>
			<PdfFilePanel refused={refused} file={file} pageCount={pageCount} onFiles={choose} onRemove={remove} />
			{report && (
				<ToolPanel>
					<ToolSectionTitle title="Document details" />
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						{FIELDS.map(({ key, label, hint }) => (
							<ToolField
								key={key}
								label={label}
								hint={hint}
								value={details[key]}
								onChange={(event) => {
									clear();
									setDetails((previous) => ({ ...previous, [key]: event.target.value }));
								}}
							/>
						))}
					</div>
					<dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
						<dt className="font-medium">Created</dt>
						<dd>{report.created || "not recorded"}</dd>
						<dt className="font-medium">Last changed</dt>
						<dd>{report.modified || "not recorded"}</dd>
						<dt className="font-medium">XMP packet</dt>
						<dd>{report.hasXmp ? "yes, a second copy of the details" : "none"}</dd>
						{report.extra.map(({ name, value }) => (
							<div key={name} className="contents">
								<dt className="break-all font-medium">{name}</dt>
								<dd className="break-all">{value}</dd>
							</div>
						))}
						{differs.map(({ key, label }) => (
							<div key={key} className="contents">
								<dt className="font-medium">{label} in the XMP packet</dt>
								<dd className="break-all">{report.xmp[key]}</dd>
							</div>
						))}
					</dl>
				</ToolPanel>
			)}
			<div className="flex flex-wrap gap-3">
				<RunButton busy={busy} busyLabel="Working..." disabled={!report} icon={<Save className="h-4 w-4" aria-hidden="true" />} onClick={() => run(false)}>
					Save details
				</RunButton>
				<RunButton busy={busy} busyLabel="Working..." disabled={!report} icon={<Eraser className="h-4 w-4" aria-hidden="true" />} onClick={() => run(true)}>
					Remove all metadata
				</RunButton>
			</div>
			<ErrorNote message={error} />
			<PdfResultPanel title="New PDF" result={result} peek={false} />
		</ToolShell>
	);
}
