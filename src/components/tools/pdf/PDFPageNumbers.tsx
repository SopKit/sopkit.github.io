"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Hash, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToolDropzone, ToolField, ToolFileBar, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import type { NumberStyle } from "@/lib/pdf/page-marks";
import PdfPagePeek from "./PdfPagePeek";

const POSITIONS = ["Bottom center", "Bottom right", "Bottom left", "Top center", "Top right", "Top left"];
const STYLES: NumberStyle[] = ["1, 2, 3", "i, ii, iii", "I, II, III", "a, b, c", "A, B, C"];
const FORMATS = ["{page}", "Page {page}", "Page {page} of {total}", "{page} / {total}", "- {page} -"];

const DEFAULTS = {
	pages: "",
	start: "1",
	style: "1, 2, 3" as NumberStyle,
	format: "Page {page} of {total}",
	position: "Bottom center",
	size: "10",
	margin: "24",
	color: "#000000",
};

interface Result {
	blob: Blob;
	url: string;
	summary: string;
	firstPage: number;
}

function Choice({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: string[]; onChange: (value: string) => void }) {
	return (
		<ToolField label={label} htmlFor={id}>
			<Select value={value} onValueChange={onChange}>
				<SelectTrigger id={id} className="w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{options.map((option) => (
						<SelectItem key={option} value={option}>
							{option}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</ToolField>
	);
}

export default function PDFPageNumbers() {
	const [file, setFile] = useState<File | null>(null);
	const [pageCount, setPageCount] = useState(0);
	const [options, setOptions] = useState(DEFAULTS);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [result, setResult] = useState<Result | null>(null);
	const run = useRef(0);

	useEffect(() => () => {
		if (result) URL.revokeObjectURL(result.url);
	}, [result]);
	useEffect(() => () => {
		run.current++;
	}, []);

	const set = (name: keyof typeof DEFAULTS) => (value: string) => {
		run.current++;
		setBusy(false);
		setError("");
		setResult(null);
		setOptions((previous) => ({ ...previous, [name]: value }));
	};
	const field = (name: keyof typeof DEFAULTS) => ({ value: options[name], onChange: (event: React.ChangeEvent<HTMLInputElement>) => set(name)(event.target.value) });

	const chooseFile = async ([next]: File[]) => {
		if (!next) return;
		const id = ++run.current;
		setBusy(false);
		setResult(null);
		setError("");
		setFile(next);
		setPageCount(0);
		try {
			const { openPdf } = await import("@/lib/pdf/open-pdf");
			const pdf = await openPdf(next);
			if (run.current === id) setPageCount(pdf.getPageCount());
		} catch (cause) {
			if (run.current !== id) return;
			setFile(null);
			setError(cause instanceof Error ? cause.message : "The PDF could not be opened.");
		}
	};

	const addNumbers = async () => {
		if (!file) {
			setError("Choose a PDF first.");
			return;
		}
		const id = ++run.current;
		setBusy(true);
		setError("");
		setResult(null);
		try {
			const [{ openPdf, pagesWord }, { addPageNumbers, pdfBlob }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/page-marks")]);
			const pdf = await openPdf(file);
			const total = pdf.getPageCount();
			const done = await addPageNumbers(pdf, {
				...options,
				start: options.start.trim() ? Number(options.start) : Number.NaN,
				size: options.size.trim() ? Number(options.size) : Number.NaN,
				margin: options.margin.trim() ? Number(options.margin) : Number.NaN,
			});
			if (run.current !== id) return;
			const blob = pdfBlob(done.bytes);
			setResult({
				blob,
				url: URL.createObjectURL(blob),
				firstPage: done.numbered[0] + 1,
				summary: `${done.numbered.length} of ${pagesWord(total)} numbered, from "${done.first}" to "${done.last}".${done.shrunk ? " The text was too wide for some pages and was made smaller there." : ""}`,
			});
		} catch (cause) {
			if (run.current === id) setError(cause instanceof Error ? cause.message : "The page numbers could not be added.");
		} finally {
			if (run.current === id) setBusy(false);
		}
	};

	const outputName = `${file?.name.replace(/\.pdf$/i, "") ?? "document"}-numbered.pdf`;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="PDF file" />
				{file ? (
					<ToolFileBar className="flex flex-wrap items-center justify-between gap-2">
						<span className="min-w-0 break-all">
							{file.name}
							{pageCount > 0 && ` · ${pageCount} ${pageCount === 1 ? "page" : "pages"}`}
						</span>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => {
								run.current++;
								setBusy(false);
								setFile(null);
								setResult(null);
								setError("");
							}}
						>
							<Trash2 className="h-4 w-4" aria-hidden="true" /> Remove file
						</Button>
					</ToolFileBar>
				) : (
					<ToolDropzone title="Drop a PDF here or click to choose" subtitle="One PDF, also one with a password" accept=".pdf,application/pdf" onFiles={chooseFile} />
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="Numbering" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Pages to number" placeholder="All pages" hint="For example 2- to skip a cover, or 3-10, 12." {...field("pages")} />
					<ToolField label="First number" type="number" min="0" step="1" inputMode="numeric" {...field("start")} />
					<ToolField label="Text" list="page-number-formats" hint="{page} is the number, {total} the last number." {...field("format")} />
					<Choice id="number-style" label="Number style" value={options.style} options={STYLES} onChange={set("style")} />
				</div>
				<datalist id="page-number-formats">
					{FORMATS.map((format) => (
						<option key={format} value={format} />
					))}
				</datalist>
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="Place and look" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<Choice id="number-position" label="Position" value={options.position} options={POSITIONS} onChange={set("position")} />
					<ToolField label="Distance from the edge (pt)" type="number" min="0" max="300" inputMode="decimal" hint="72 pt is one inch, 28 pt is 1 cm." {...field("margin")} />
					<ToolField label="Text size (pt)" type="number" min="4" max="72" inputMode="decimal" {...field("size")} />
					<ToolField label="Color" htmlFor="number-color">
						<input
							id="number-color"
							type="color"
							value={options.color}
							onChange={(event) => set("color")(event.target.value)}
							className="h-10 w-16 cursor-pointer rounded-(--radius-container) border border-(--color-border) bg-(--color-background-card) p-1"
						/>
					</ToolField>
				</div>
			</ToolPanel>

			<Button type="button" size="lg" onClick={addNumbers} disabled={busy}>
				{busy ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Hash className="h-4 w-4" aria-hidden="true" />}
				{busy ? "Adding numbers..." : "Add page numbers"}
			</Button>

			{error && (
				<p role="alert" className="text-sm text-(--color-text-error)">
					{error}
				</p>
			)}

			<div aria-live="polite">
				{result && (
					<ToolPanel>
						<ToolSectionTitle title="Numbered PDF" subtitle={result.summary} />
						<Button asChild size="lg">
							<a href={result.url} download={outputName}>
								<Download className="h-4 w-4" aria-hidden="true" /> Download PDF
							</a>
						</Button>
						<PdfPagePeek file={result.blob} startPage={result.firstPage} label="Numbered PDF" />
					</ToolPanel>
				)}
			</div>
		</ToolShell>
	);
}
