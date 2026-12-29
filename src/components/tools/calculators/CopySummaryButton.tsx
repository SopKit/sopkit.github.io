"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CopySummaryButtonProps {
	/** Plain text to copy; the button is disabled when null. */
	text: string | null;
	label: string;
}

/** Copy button that says what happened, including when the browser refuses clipboard access. */
export function CopySummaryButton({ text, label }: CopySummaryButtonProps) {
	const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(
		() => () => {
			if (timer.current) clearTimeout(timer.current);
		},
		[],
	);

	const copy = async () => {
		if (text === null) return;
		let next: "copied" | "blocked" = "copied";
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			next = "blocked";
		}
		setState(next);
		if (timer.current) clearTimeout(timer.current);
		timer.current = setTimeout(() => setState("idle"), 2500);
	};

	return (
		<div className="space-y-1.5">
			<Button type="button" variant="outline" className="w-full" onClick={copy} disabled={text === null}>
				{state === "copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
				{state === "copied" ? "Copied" : label}
			</Button>
			<p role="status" className="text-xs text-(--color-text-secondary)">
				{state === "blocked" ? "Your browser blocked copying. Select the numbers and copy them by hand." : ""}
			</p>
		</div>
	);
}
