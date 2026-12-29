"use client";

import { useEffect, useRef } from "react";
import { STAGE } from "@/lib/css/lab/core";

interface CssPreviewProps {
	/** The code the visitor copies. */
	css: string;
	/** Rules for the demo around it. */
	stage?: string;
	html: string;
	label: string;
	children?: React.ReactNode;
}

/**
 * Runs the generated CSS on its own markup inside a shadow root. The site's
 * styles stop at that border and `all: initial` resets what is inherited, so
 * the code meets the same defaults as in an empty page.
 */
export function CssPreview({ css, stage = "", html, label, children }: CssPreviewProps) {
	const host = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const element = host.current;
		if (!element) return;
		const root = element.shadowRoot ?? element.attachShadow({ mode: "open" });
		let style = root.querySelector("style");
		let demo = root.querySelector<HTMLElement>(".demo");
		if (!style || !demo) {
			root.innerHTML = '<style></style><div class="stage"><div class="demo"></div></div>';
			style = root.querySelector("style") as HTMLStyleElement;
			demo = root.querySelector(".demo") as HTMLElement;
		}
		style.textContent = `:host { all: initial; display: block; }\n${STAGE}\n${stage}\n${css}`;
		// Rewriting equal markup would drop the focus and restart animations.
		if (demo.dataset.html !== html) {
			demo.innerHTML = html;
			demo.dataset.html = html;
		}
	}, [css, stage, html]);

	return (
		<div role="group" aria-label={label} className="relative overflow-hidden rounded-(--radius-container) border border-(--color-border)">
			<div ref={host} className="min-h-[160px]" />
			{children}
		</div>
	);
}
