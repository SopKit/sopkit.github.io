"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolPreviewFrame } from "@/components/tools/shared/design-system";
import { loadPdfJs } from "@/lib/pdfjs";

interface PdfPagePeekProps {
	/** The finished PDF. */
	file: Blob;
	/** 1-based page to open first. */
	startPage?: number;
	/** What the pictures show, used as the canvas label. */
	label: string;
}

/** Shows one page of a finished PDF at a time, so the result can be checked before saving. */
export default function PdfPagePeek({ file, startPage = 1, label }: PdfPagePeekProps) {
	const holder = useRef<HTMLDivElement>(null);
	const [page, setPage] = useState(startPage);
	const [total, setTotal] = useState(0);
	const [failed, setFailed] = useState(false);

	useEffect(() => setPage(startPage), [file, startPage]);

	useEffect(() => {
		let cancelled = false;
		let close: (() => Promise<void>) | undefined;
		(async () => {
			try {
				setFailed(false);
				const pdfjs = await loadPdfJs();
				const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), useSystemFonts: true, useWasm: false, useWorkerFetch: false });
				close = () => task.destroy();
				const pdf = await task.promise;
				if (cancelled) return;
				setTotal(pdf.numPages);
				const sheet = await pdf.getPage(Math.min(page, pdf.numPages));
				const natural = sheet.getViewport({ scale: 1 });
				const scale = Math.min(1100 / natural.width, 1400 / natural.height, 3);
				const viewport = sheet.getViewport({ scale });
				const canvas = document.createElement("canvas");
				canvas.width = Math.floor(viewport.width);
				canvas.height = Math.floor(viewport.height);
				const context = canvas.getContext("2d");
				if (!context) throw new Error("No canvas");
				await sheet.render({ canvas, canvasContext: context, viewport }).promise;
				if (cancelled || !holder.current) return;
				canvas.className = "mx-auto block h-auto max-h-[34rem] w-auto max-w-full bg-white shadow-(--shadow-low)";
				canvas.setAttribute("role", "img");
				canvas.setAttribute("aria-label", `${label}, page ${page}`);
				holder.current.replaceChildren(canvas);
			} catch {
				if (!cancelled) setFailed(true);
			} finally {
				await close?.().catch(() => {});
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [file, page, label]);

	return (
		<div className="space-y-3">
			<ToolPreviewFrame className="bg-(--color-background-muted) p-3">
				<div ref={holder} className="min-h-40" />
				{failed && <p className="p-3 text-sm text-(--color-text-secondary)">The preview could not be drawn. The finished PDF can still be downloaded.</p>}
			</ToolPreviewFrame>
			{total > 1 && (
				<div className="flex items-center justify-center gap-3 text-sm">
					<Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page">
						<ChevronLeft className="h-4 w-4" aria-hidden="true" />
					</Button>
					<span aria-live="polite">
						Page {page} of {total}
					</span>
					<Button type="button" variant="outline" size="sm" disabled={page >= total} onClick={() => setPage(page + 1)} aria-label="Next page">
						<ChevronRight className="h-4 w-4" aria-hidden="true" />
					</Button>
				</div>
			)}
		</div>
	);
}
