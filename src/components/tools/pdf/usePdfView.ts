"use client";

import { useEffect, useState } from "react";
import { loadPdfJs } from "@/lib/pdfjs";

type PdfJs = Awaited<ReturnType<typeof loadPdfJs>>;
export type PdfView = Awaited<ReturnType<PdfJs["getDocument"]>["promise"]>;

/** Keeps one PDF open for drawing pages, and closes it when the file changes. */
export function usePdfView(file: Blob | null, password = ""): { view: PdfView | null; failed: unknown } {
	const [state, setState] = useState<{ view: PdfView | null; failed: unknown }>({ view: null, failed: null });
	useEffect(() => {
		setState({ view: null, failed: null });
		if (!file) return;
		let cancelled = false;
		let close: (() => Promise<void>) | undefined;
		(async () => {
			try {
				const pdfjs = await loadPdfJs();
				const data = new Uint8Array(await file.arrayBuffer());
				if (cancelled) return;
				const task = pdfjs.getDocument({ data, password: password || undefined });
				close = () => task.destroy();
				const view = await task.promise;
				if (!cancelled) setState({ view, failed: null });
			} catch (cause) {
				let failed = cause;
				if (file instanceof File && (cause as { name?: string } | null)?.name === "InvalidPDFException") {
					failed = new Error(await (await import("@/lib/pdf/open-pdf")).unreadableMessage(file));
				}
				if (!cancelled) setState({ view: null, failed });
			}
		})();
		return () => {
			cancelled = true;
			close?.().catch(() => {});
		};
	}, [file, password]);
	return state;
}

/** Draws one page into a new canvas that fits the given box, in device pixels. `blankFields` leaves form fields out. */
export async function drawPage(view: PdfView, index: number, maxWidth: number, maxHeight: number, turn = 0, blankFields = false): Promise<HTMLCanvasElement> {
	const page = await view.getPage(index + 1);
	const rotation = (page.rotate + turn) % 360;
	const natural = page.getViewport({ scale: 1, rotation });
	const scale = Math.min(maxWidth / natural.width, maxHeight / natural.height, 6);
	const viewport = page.getViewport({ scale, rotation });
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.floor(viewport.width));
	canvas.height = Math.max(1, Math.floor(viewport.height));
	const context = canvas.getContext("2d");
	if (!context) throw new Error("This browser cannot draw the page.");
	// 2 is AnnotationMode.ENABLE_FORMS: fields are left to the page around the canvas.
	await page.render({ canvas, canvasContext: context, viewport, annotationMode: blankFields ? 2 : 1 }).promise;
	return canvas;
}
