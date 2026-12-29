"use client";

import { useTheme } from "next-themes";
import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import IntentToolDispatcher, { INTENT_TOOL_REGISTRY } from "@/components/tools/shared/IntentToolDispatcher";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

import { SITE_URL } from "@/constants/config";
import { findEmbedTool, type EmbedToolRecord } from "./embed-ids";

// Handed over by the server page (src/app/embed-tool/page.tsx) so this client
// module never imports tools.json.
interface EmbedToolClientProps {
	tools: EmbedToolRecord[];
	/** Ids of merged tools, each with the id of the tool that took over. */
	retiredIds: Record<string, string>;
}

function EmbedToolContent({ tools, retiredIds }: EmbedToolClientProps) {
	const searchParams = useSearchParams();
	const toolId = searchParams.get("id") || "";
	const themeParam = searchParams.get("theme") || "dark";
	const accentParam = searchParams.get("accent") || "blue";

	const { setTheme } = useTheme();

	useEffect(() => {
		// Astryx reads data-theme (managed by next-themes) for light/dark tokens.
		setTheme(themeParam === "light" ? "light" : "dark");

		const accentColors: Record<string, string> = {
			blue: "#2b8cff",
			purple: "#9a3cf7",
			emerald: "#0a9a55",
			orange: "#f26b0d",
		};

		if (accentColors[accentParam]) {
			document.documentElement.style.setProperty("--color-accent", accentColors[accentParam]);
		}
	}, [themeParam, accentParam, setTheme]);

	if (!toolId) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-background text-foreground p-6 text-center">
				<div className="space-y-2">
					<p className="text-lg font-bold">No tool ID provided</p>
					<p className="text-sm text-muted-foreground">Use /embed-tool/?id=tool-id to embed a tool.</p>
				</div>
			</div>
		);
	}

	const tool = findEmbedTool(toolId, tools, retiredIds);

	if (!tool) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-background text-foreground p-6 text-center">
				<div className="space-y-2">
					<p className="text-lg font-bold text-destructive">Tool not found</p>
					<p className="text-sm text-muted-foreground">The requested tool ID "{toolId}" does not exist.</p>
				</div>
			</div>
		);
	}

	const toolUrl = `${SITE_URL}${tool.route.startsWith("/") ? tool.route : "/" + tool.route}`;

	// List and company pages have nothing to embed, nor do retired tools that lead to a list.
	if (!INTENT_TOOL_REGISTRY[tool.id]) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-background text-foreground p-6 text-center">
				<div className="space-y-2">
					<p className="text-lg font-bold">This page cannot be embedded</p>
					<p className="text-sm text-muted-foreground">
						There is no single tool to show for "{toolId}".{" "}
						<a href={toolUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">
							Open the page on SopKit
						</a>
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-background text-foreground flex flex-col justify-between p-4 sm:p-6 select-none font-sans">
			{/* Interactive Tool Container */}
			<div className="flex-1 w-full max-w-5xl mx-auto flex flex-col justify-center">
				<div className="p-4 sm:p-6 bg-card/30 border border-border/40 rounded-2xl shadow-xl relative overflow-hidden w-full">
					<IntentToolDispatcher toolId={tool.id} />
				</div>
			</div>

			{/* Footer: branding button linking to main tool on SopKit */}
			<div className="w-full flex items-center justify-between max-w-5xl mx-auto pt-4 border-t border-border/10 mt-4 text-xs">
				<span className="text-muted-foreground font-semibold">
					Embedded via <span className="text-foreground font-extrabold tracking-tight">SopKit</span>
				</span>
				<Button
					size="sm"
					variant="ghost"
					asChild
					className="text-primary hover:text-primary/80 hover:bg-primary/10 gap-1.5 font-bold rounded-lg text-xs"
				>
					<a href={toolUrl} target="_blank" rel="noopener noreferrer">
						<span>Use on SopKit</span>
						<ExternalLink className="h-3.5 w-3.5" />
					</a>
				</Button>
			</div>
		</div>
	);
}

export default function EmbedToolClient({ tools, retiredIds }: EmbedToolClientProps) {
	return (
		<Suspense fallback={
			<div className="flex items-center justify-center min-h-screen bg-background text-foreground">
				<div className="text-sm text-muted-foreground font-semibold animate-pulse">Loading tool sandbox...</div>
			</div>
		}>
			<meta name="robots" content="noindex, nofollow" />
			<EmbedToolContent tools={tools} retiredIds={retiredIds} />
		</Suspense>
	);
}
