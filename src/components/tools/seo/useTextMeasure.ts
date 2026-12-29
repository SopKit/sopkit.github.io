"use client";

import { useEffect, useState } from "react";
import { arialWidth, DESCRIPTION_SIZE, TITLE_SIZE, type Measure } from "@/lib/seo-tools/text-width";

/**
 * Title and description widths. Latin text uses Arial's published widths, so it
 * renders the same on the server. Other scripts are measured by the browser
 * once the page is running.
 */
export function useTextMeasure(): { title: Measure; description: Measure } {
	const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);
	useEffect(() => setContext(document.createElement("canvas").getContext("2d")), []);
	const at = (size: number): Measure => {
		const other: Measure | undefined = context
			? (text) => {
					context.font = `${size}px Arial, sans-serif`;
					return context.measureText(text).width;
				}
			: undefined;
		return (text) => arialWidth(text, size, other);
	};
	return { title: at(TITLE_SIZE), description: at(DESCRIPTION_SIZE) };
}
