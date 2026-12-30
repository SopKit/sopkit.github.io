"use client";

import { useEffect, useRef, useState } from "react";
import { Contrast, Download, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToolDropzone, ToolField, ToolFileBar, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import PdfPagePeek from "./PdfPagePeek";

type Mode = "text" | "pictures";

interface Result {
	blob: Blob;
	url: string;
	summary: string;
}

const size = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export default function PDFGrayscale() {
	const [file, setFile] = useState<File | null>(null);
	const [mode, setMode] = useState<Mode>("text");
	const [dpi, setDpi] = useState("150");
	const [progress, setProgress] = useState("");
	const [error, setError] = useState("");
	const [result, setResult] = useState<Result | null>(null);
	const run = useRef(0);

	useEffect(() => () => {
		if (result) URL.revokeObjectURL(result.url);
	}, [result]);
	useEffect(() => () => {
		run.current++;
	}, []);

	const clear = () => {
		run.current++;
		setProgress("");
		setError("");
		setResult(null);
	};

	const convert = async () => {
		clear();
		if (!file) {
			setError("Choose a PDF first.");
			return;
		}
		const id = run.current;
		const stopped = () => run.current !== id;
		setProgress("Opening the PDF...");
		try {
			const { grayscaleKeepingText, grayscaleAsPictures } = await import("@/lib/pdf/grayscale-browser");
			const done =
				mode === "text"
					? await grayscaleKeepingText(file)
					: await grayscaleAsPictures(file, Number(dpi), (page, total) => {
							if (stopped()) return false;
							setProgress(`Page ${page} of ${total}...`);
							return true;
						});
			if (stopped() || !done) return;
			const blob = new Blob([done.bytes as BlobPart], { type: "application/pdf" });
			setResult({ blob, url: URL.createObjectURL(blob), summary: `${done.note} Before: ${size(file.size)}. After: ${size(blob.size)}.` });
		} catch (cause) {
			if (!stopped()) setError(cause instanceof Error ? cause.message : "The PDF could not be converted.");
		} finally {
			if (!stopped()) setProgress("");
		}
	};

	const outputName = `${file?.name.replace(/\.pdf$/i, "") ?? "document"}-grayscale.pdf`;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="PDF file" />
				{file ? (
					<ToolFileBar className="flex flex-wrap items-center justify-between gap-2">
						<span className="min-w-0 break-all">
							{file.name} · {size(file.size)}
						</span>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => {
								clear();
								setFile(null);
							}}
						>
							<Trash2 className="h-4 w-4" aria-hidden="true" /> Remove file
						</Button>
					</ToolFileBar>
				) : (
					<ToolDropzone
						title="Drop a PDF here or click to choose"
						subtitle="One PDF, also one with a password"
						accept=".pdf,application/pdf"
						onFiles={([next]) => {
							clear();
							setFile(next ?? null);
						}}
					/>
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="Method" />
				<ToolModeTabs
					ariaLabel="Grayscale method"
					value={mode}
					tabs={[
						{ value: "text", label: "Keep the text" },
						{ value: "pictures", label: "Pages as pictures" },
					]}
					onChange={(value) => {
						clear();
						setMode(value as Mode);
					}}
				/>
				{mode === "text" ? (
					<p className="text-sm text-(--color-text-secondary)">
						Text can still be selected and searched, links work and the file size hardly changes. The color values stay in the file underneath, so also choose "Black and white" in the print dialog if color ink must not be used.
					</p>
				) : (
					<>
						<p className="text-sm text-(--color-text-secondary)">
							Every page becomes a gray picture and no color is left in the file. Text can no longer be selected or searched, and links stop working.
						</p>
						<ToolField label="Resolution" htmlFor="gray-dpi" className="max-w-xs">
							<Select
								value={dpi}
								onValueChange={(value) => {
									clear();
									setDpi(value);
								}}
							>
								<SelectTrigger id="gray-dpi" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="100">100 DPI, small file</SelectItem>
									<SelectItem value="150">150 DPI, screen and draft prints</SelectItem>
									<SelectItem value="200">200 DPI, normal prints</SelectItem>
									<SelectItem value="300">300 DPI, small print</SelectItem>
								</SelectContent>
							</Select>
						</ToolField>
					</>
				)}
			</ToolPanel>

			<div className="flex flex-wrap items-center gap-3">
				<Button type="button" size="lg" onClick={convert} disabled={Boolean(progress)}>
					{progress ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Contrast className="h-4 w-4" aria-hidden="true" />}
					{progress || "Convert to grayscale"}
				</Button>
				{progress && (
					<Button type="button" variant="outline" onClick={clear}>
						Cancel
					</Button>
				)}
			</div>

			{error && (
				<p role="alert" className="text-sm text-(--color-text-error)">
					{error}
				</p>
			)}

			<div aria-live="polite">
				{result && (
					<ToolPanel>
						<ToolSectionTitle title="Grayscale PDF" subtitle={result.summary} />
						<Button asChild size="lg">
							<a href={result.url} download={outputName}>
								<Download className="h-4 w-4" aria-hidden="true" /> Download PDF
							</a>
						</Button>
						<PdfPagePeek file={result.blob} label="Grayscale PDF" />
					</ToolPanel>
				)}
			</div>
		</ToolShell>
	);
}
