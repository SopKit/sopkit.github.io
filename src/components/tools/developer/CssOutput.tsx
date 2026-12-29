"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CssOutputProps {
	/** Shown above the code and used in the button's accessible name. */
	label: string;
	code: string;
}

/** Read-only code with a copy button that reports success or failure in words. */
export function CssOutput({ label, code }: CssOutputProps) {
	const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(
		() => () => {
			if (timer.current) clearTimeout(timer.current);
		},
		[],
	);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(code);
			setStatus("copied");
		} catch {
			setStatus("failed");
		}
		if (timer.current) clearTimeout(timer.current);
		timer.current = setTimeout(() => setStatus("idle"), 2500);
	};

	return (
		<div className="space-y-1.5">
			<div className="flex items-center justify-between gap-2">
				<span className="text-sm font-medium text-(--color-text-primary)">{label}</span>
				<Button type="button" variant="outline" size="sm" aria-label={`Copy ${label}`} onClick={() => void copy()}>
					{status === "copied" ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : <Copy aria-hidden="true" className="h-3.5 w-3.5" />}
					{status === "copied" ? "Copied" : "Copy"}
				</Button>
			</div>
			<pre className="overflow-x-auto rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words text-(--color-text-primary)">
				{code}
			</pre>
			<p role="status" className={status === "failed" ? "text-sm text-(--color-text-error)" : "sr-only"}>
				{status === "copied" ? `${label} copied` : status === "failed" ? "The browser blocked copying. Select the code and copy it by hand." : ""}
			</p>
		</div>
	);
}
