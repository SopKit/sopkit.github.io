"use client";

import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import AppLink from "@/components/shared/AppLink";
import { handOver } from "@/lib/file-handoff";
import { nextToolsFor } from "@/lib/next-tools";
import { pageHref } from "@/seo/canonical";

interface ContinueWithProps {
	/** The finished files, first one first. They should be of one kind. */
	files: { blob: Blob; name: string }[];
	/** Replaces "Continue with this file". */
	title?: string;
	/** "result": inside the result of a tool. "page": under the tool. */
	place?: "result" | "page";
}

/**
 * Links to the tools people often need next. The finished file is already
 * chosen when the next page opens; it never leaves the tab.
 */
export function ContinueWith({ files, title, place = "result" }: ContinueWithProps) {
	const pathname = usePathname() ?? "";
	const first = files[0];
	const tools = first ? nextToolsFor(first.name, first.blob.type, pathname) : [];
	// Inside a frame on another website, the next page would open in that small frame.
	if (!tools.length || pathname.startsWith("/embed-tool")) return null;
	const heading = title ?? (files.length === 1 ? "Continue with this file" : "Continue with these files");
	return (
		<nav aria-label={heading} data-next-tools={place} className={`space-y-2 ${place === "result" ? "border-t border-(--color-border) pt-4" : ""}`}>
			<p className="break-all text-sm font-medium text-(--color-text-primary)">{heading}</p>
			<ul className="flex flex-wrap gap-2">
				{tools.map(({ route, label }) => (
					<li key={route}>
						<AppLink
							href={pageHref(route)}
							onClick={(event) => {
								// A new tab or window has its own memory and would open without the file.
								if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
								handOver(
									files.map(({ blob, name }) => new File([blob], name, { type: blob.type })),
									route,
								);
							}}
							className="inline-flex min-h-9 items-center gap-1.5 rounded-(--radius-full) border border-(--color-border-emphasized) px-3 py-1.5 text-sm text-(--color-text-primary) hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
						>
							{label}
							<ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-(--color-text-secondary)" />
						</AppLink>
					</li>
				))}
			</ul>
		</nav>
	);
}
