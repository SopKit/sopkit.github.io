"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { drawPage, type PdfView } from "./usePdfView";

/** Pictures are drawn one after the other, and only for pages that come into view. */
let queue: Promise<unknown> = Promise.resolve();

function Thumb({ view, index }: { view: PdfView; index: number }) {
	const holder = useRef<HTMLSpanElement>(null);
	const [failed, setFailed] = useState(false);
	useEffect(() => {
		const element = holder.current;
		if (!element) return;
		let cancelled = false;
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				queue = queue.then(async () => {
					if (cancelled) return;
					try {
						const canvas = await drawPage(view, index, 320, 320);
						if (cancelled) return;
						canvas.className = "mx-auto block max-h-full max-w-full bg-white shadow-(--shadow-low)";
						element.replaceChildren(canvas);
					} catch {
						if (!cancelled) setFailed(true);
					}
				});
			},
			{ rootMargin: "400px" },
		);
		observer.observe(element);
		return () => {
			cancelled = true;
			observer.disconnect();
		};
	}, [view, index]);
	return (
		<span className="relative block aspect-square w-full overflow-hidden" aria-hidden="true">
			<span ref={holder} className="flex h-full w-full items-center justify-center" />
			{failed && <span className="absolute inset-0 flex items-center justify-center text-xs">No preview</span>}
		</span>
	);
}

/** A grid of page pictures. The tool decides what stands below each one. */
export default function PdfThumbs({ view, turnOf, children, onPage, stateOf }: {
	view: PdfView;
	/** Extra clockwise turn to show, in degrees. */
	turnOf?: (index: number) => number;
	children?: (index: number) => ReactNode;
	/** Makes the picture a toggle button. */
	onPage?: (index: number, shift: boolean) => void;
	stateOf?: (index: number) => { pressed: boolean; label: string; badge?: ReactNode };
}) {
	return (
		<ul className="grid max-h-[40rem] grid-cols-2 gap-3 overflow-y-auto p-1 sm:grid-cols-3 md:grid-cols-4">
			{Array.from({ length: view.numPages }, (_, index) => {
				const state = stateOf?.(index);
				const picture = (
					<span className="block transition-transform motion-reduce:transition-none" style={{ transform: turnOf ? `rotate(${turnOf(index)}deg)` : undefined }}>
						<Thumb view={view} index={index} />
					</span>
				);
				return (
					// biome-ignore lint/suspicious/noArrayIndexKey: pages have no other identity
					<li key={index} className={cn("rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-2", state?.pressed && "outline-2 outline-(--color-accent)")}>
						{onPage ? (
							<button
								type="button"
								aria-pressed={state?.pressed}
								aria-label={state?.label}
								onClick={(event) => onPage(index, event.shiftKey)}
								className="relative block w-full cursor-pointer rounded-(--radius-container) focus-visible:outline-2 focus-visible:outline-(--color-accent)"
							>
								{picture}
								{state?.badge}
							</button>
						) : (
							picture
						)}
						<div className="mt-2 text-center text-xs">
							Page {index + 1}
							{children?.(index)}
						</div>
					</li>
				);
			})}
		</ul>
	);
}
