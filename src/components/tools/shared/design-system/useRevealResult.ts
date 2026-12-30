"use client";

import { type RefObject, useEffect, useRef } from "react";

/**
 * Brings a finished result into view when it appears below the screen, which
 * on a phone is nearly always. Pass a new `result` for each finished job, and
 * null while there is none.
 */
export function useRevealResult<T extends HTMLElement>(result: unknown): RefObject<T | null> {
	const place = useRef<T>(null);
	useEffect(() => {
		if (!result) return;
		const frame = requestAnimationFrame(() => {
			const box = place.current?.getBoundingClientRect();
			// In view means that the first lines of the result can be read.
			if (!box || (box.top >= 0 && box.top + Math.min(box.height, 160) <= window.innerHeight)) return;
			const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			place.current?.scrollIntoView({ block: "start", behavior: isCalm ? "auto" : "smooth" });
		});
		return () => cancelAnimationFrame(frame);
	}, [result]);
	return place;
}
