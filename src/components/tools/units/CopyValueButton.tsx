"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CopyValueButtonProps {
	/** What lands on the clipboard. The button is off while this is empty. */
	value: string;
	label?: string;
	className?: string;
}

/** Copies one value and says so in a live region, or says that the browser blocked it. */
export function CopyValueButton({ value, label = "Copy", className }: CopyValueButtonProps) {
	const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => () => {
		if (timer.current) clearTimeout(timer.current);
	}, []);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(value);
			setState("copied");
		} catch {
			setState("failed");
		}
		if (timer.current) clearTimeout(timer.current);
		timer.current = setTimeout(() => setState("idle"), 2500);
	};

	return (
		<Button type="button" variant="secondary" className={`min-h-11 ${className ?? ""}`} onClick={() => void copy()} disabled={!value}>
			{state === "copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
			<span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Copy blocked. Select the text instead." : label}</span>
		</Button>
	);
}
