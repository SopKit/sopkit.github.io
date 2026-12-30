"use client";

import { useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import { loadPdfJs } from "@/lib/pdfjs";
import { drawPage } from "./usePdfView";

/** Drawn one after the other, so a long list of large files does not fill the memory. */
let queue: Promise<unknown> = Promise.resolve();

/** A small picture of the first page, to tell files with similar names apart. */
export default function PdfFirstPage({ file }: { file: File }) {
	const holder = useRef<HTMLSpanElement>(null);
	const [drawnFile, setDrawnFile] = useState<File | null>(null);
	useEffect(() => {
		let cancelled = false;
		queue = queue.then(async () => {
			if (cancelled) return;
			let close: (() => Promise<void>) | undefined;
			try {
				const pdfjs = await loadPdfJs();
				const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
				close = () => task.destroy();
				const canvas = await drawPage(await task.promise, 0, 112, 144);
				if (cancelled || !holder.current) return;
				canvas.className = "block max-h-full max-w-full bg-white";
				holder.current.replaceChildren(canvas);
				setDrawnFile(file);
			} catch {
				// The file icon stays.
			} finally {
				await close?.().catch(() => {});
			}
		});
		return () => {
			cancelled = true;
		};
	}, [file]);
	return (
		<span aria-hidden="true" className="relative grid h-18 w-14 shrink-0 place-items-center overflow-hidden rounded-(--radius-element) border border-(--color-border) bg-(--color-background-muted)">
			{drawnFile !== file && <FileText className="absolute h-5 w-5 text-(--color-text-secondary)" />}
			<span ref={holder} className="grid h-full w-full place-items-center" />
		</span>
	);
}
