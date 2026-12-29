"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Small copy button that says what happened, also when the browser refuses. */
export default function CopyResult({ text, label = "Copy" }: { text: string; label?: string }) {
	const [state, setState] = useState<"idle" | "done" | "failed">("idle");
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	useEffect(() => () => clearTimeout(timer.current), []);

	const copy = async () => {
		clearTimeout(timer.current);
		try {
			await navigator.clipboard.writeText(text);
			setState("done");
		} catch {
			setState("failed");
		}
		timer.current = setTimeout(() => setState("idle"), 2500);
	};
	const shown = state === "done" ? "Copied" : state === "failed" ? "Select and copy by hand" : label;

	return (
		<Button type="button" variant="outline" size="sm" onClick={() => void copy()} disabled={!text} aria-label={shown} className="min-h-10 shrink-0">
			{state === "done" ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
			{shown}
		</Button>
	);
}
