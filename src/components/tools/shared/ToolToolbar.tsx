"use client";

/**
 * @file src/components/tools/shared/ToolToolbar.tsx
 * @description Action toolbar for tool pages.
 * Features real localStorage favorite persistence, quick URL sharing,
 * embed widget scrolling, and PWA installation.
 */

import { useState, useEffect } from "react";
import {
	Share2,
	Link as LinkIcon,
	Code,
	Check,
	Star,
	Download,
	Maximize2,
	Minimize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
	trackCopyToClipboard,
	trackEmbedInteraction,
	trackShare,
	trackPWAInstall,
} from "@/lib/analytics";
import { SITE_URL } from "@/constants/config";
import { useUserToolbox } from "@/hooks/useUserToolbox";

interface ToolToolbarProps {
	toolId: string;
	toolRoute: string;
	toolName: string;
	category?: string;
}

// Text typed into these tools is often secret, so it never goes into a link.
const PRIVATE_INPUT_CATEGORIES: ReadonlySet<string> = new Set(["security", "privacy-tools", "privacy"]);

// First visible text field of the tool, unless the tool opted out by placing it
// inside an element marked data-no-share (notes, scripts, personal text).
function findShareableInput(): HTMLTextAreaElement | HTMLInputElement | null {
	const el = document.querySelector<HTMLTextAreaElement | HTMLInputElement>("main textarea, main input[type='text']");
	return el && !el.closest("[data-no-share]") ? el : null;
}

export function ToolToolbar({ toolId, toolRoute, toolName, category }: ToolToolbarProps) {
	const [shareCopied, setShareCopied] = useState(false);
	const [stateCopied, setStateCopied] = useState(false);
	const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
	const [isInstallable, setIsInstallable] = useState(false);
	const [isFullscreen, setIsFullscreen] = useState(false);

	const { isFavorite, toggleFavorite, recordRecent } = useUserToolbox();
	const favorited = isFavorite(toolId);

	// Record tool in user toolbox on mount
	useEffect(() => {
		recordRecent({
			id: toolId,
			name: toolName,
			route: toolRoute,
			category,
		});
	}, [toolId, toolName, toolRoute, category, recordRecent]);

	// PWA Install prompt listener
	useEffect(() => {
		const handleBeforeInstall = (e: Event) => {
			e.preventDefault();
			setDeferredPrompt(e);
			setIsInstallable(true);
		};
		window.addEventListener("beforeinstallprompt", handleBeforeInstall);
		return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
	}, []);

	// Fills the tool from a shared link. New links carry the text in the URL
	// fragment, which browsers never send to a server; "?input=" links made
	// before that change still work.
	useEffect(() => {
		const inputVal =
			new URLSearchParams(window.location.hash.slice(1)).get("input") ??
			new URLSearchParams(window.location.search).get("input");
		if (!inputVal) return;

		// The tool itself loads after this toolbar, so wait for its field.
		let attempts = 0;
		const timer = window.setInterval(() => {
			const field = findShareableInput();
			attempts += 1;
			if (!field && attempts < 50) return;
			window.clearInterval(timer);
			if (!field) return;

			// React ignores a plain `.value =` on a controlled field, so go
			// through the native setter before dispatching the event.
			const proto = field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
			Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(field, inputVal);
			field.dispatchEvent(new Event("input", { bubbles: true }));
		}, 200);
		return () => window.clearInterval(timer);
	}, []);

	const getShareUrl = () => {
		return `${SITE_URL}${toolRoute}`;
	};

	const handleShare = async () => {
		const shareUrl = getShareUrl();
		if (navigator.share) {
			try {
				await navigator.share({
					title: toolName,
					text: `${toolName} on SopKit, free and without an account`,
					url: shareUrl,
				});
				trackShare(toolId, "native_share");
			} catch (err) {
				if ((err as Error).name !== "AbortError") {
					console.error("Error sharing:", err);
				}
			}
		} else {
			navigator.clipboard.writeText(shareUrl);
			trackCopyToClipboard(toolId, "url");
			trackShare(toolId, "clipboard");
			setShareCopied(true);
			toast.success("Tool link copied to clipboard!");
			setTimeout(() => setShareCopied(false), 2000);
		}
	};

	const handleCopyState = () => {
		const activeFormEl = PRIVATE_INPUT_CATEGORIES.has(category ?? "") ? null : findShareableInput();

		const baseVal = activeFormEl ? activeFormEl.value.trim() : "";
		const shareUrl = baseVal
			? `${SITE_URL}${toolRoute}#input=${encodeURIComponent(baseVal)}`
			: getShareUrl();

		navigator.clipboard.writeText(shareUrl);
		trackCopyToClipboard(toolId, "url");
		trackShare(toolId, "clipboard");
		setStateCopied(true);
		toast.success(baseVal ? "Link copied. It contains the text you entered." : "Tool link copied to clipboard!");
		setTimeout(() => setStateCopied(false), 2000);
	};

	const handleScrollToEmbed = () => {
		trackEmbedInteraction(toolId, "tab_switch");
		const embedSection = document.querySelector("#embed-widget-giver, section[class*='border-border/40']");
		if (embedSection) {
			const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			embedSection.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
			// Move keyboard focus with the view, or Tab restarts from the toolbar.
			if (!embedSection.hasAttribute("tabindex")) embedSection.setAttribute("tabindex", "-1");
			(embedSection as HTMLElement).focus({ preventScroll: true });
		} else {
			toast.info("The embed code is at the end of this page.");
		}
	};

	const handleToggleFavorite = () => {
		toggleFavorite(toolId);
		if (!favorited) {
			toast.success(`${toolName} is in your toolbox now`);
		} else {
			toast.info(`${toolName} is no longer in your toolbox`);
		}
	};

	const handleToggleFullscreen = () => {
		if (!document.fullscreenElement) {
			document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
		} else {
			document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
		}
	};

	const handleInstallApp = async () => {
		if (deferredPrompt) {
			deferredPrompt.prompt();
			const { outcome } = await deferredPrompt.userChoice;
			trackPWAInstall(outcome === "accepted" ? "accepted" : "dismissed");
			if (outcome === "accepted") {
				setIsInstallable(false);
				setDeferredPrompt(null);
			}
		}
	};

	return (
		<div className="flex items-center flex-wrap sm:justify-end gap-1.5 select-none text-xs text-muted-foreground">
			<span role="status" aria-live="polite" className="sr-only">
				{shareCopied || stateCopied ? "Link copied to clipboard" : ""}
			</span>
			{/* Real 1-Click Favorite Toggle */}
			<Button
				variant="ghost"
				size="sm"
				onClick={handleToggleFavorite}
				className={`h-9 sm:h-8 text-xs px-2.5 gap-1.5 rounded-lg border transition-colors cursor-pointer ${
					favorited
						? "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 font-semibold"
						: "border-border/70 hover:border-foreground/30 text-muted-foreground hover:text-foreground hover:bg-muted/50"
				}`}
				aria-label={favorited ? "Favorited, remove from toolbox" : "Favorite this tool"}
				aria-pressed={favorited}
			>
				<Star className={`h-3.5 w-3.5 ${favorited ? "fill-amber-500 text-amber-500" : ""}`} />
				<span className="max-sm:sr-only">{favorited ? "Favorited" : "Favorite"}</span>
			</Button>

			{/* Share Link */}
			<Button
				variant="ghost"
				size="sm"
				onClick={handleShare}
				className="h-9 sm:h-8 text-xs px-2.5 gap-1.5 rounded-lg border border-border/70 hover:border-foreground/30 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
				aria-label="Share this tool"
			>
				{shareCopied ? (
					<>
						<Check className="h-3.5 w-3.5 text-emerald-500" />
						<span className="font-medium text-emerald-600 dark:text-emerald-400">Copied</span>
					</>
				) : (
					<>
						<Share2 className="h-3.5 w-3.5" />
						<span className="max-sm:sr-only">Share</span>
					</>
				)}
			</Button>

			{/* Copy State Link */}
			<Button
				variant="ghost"
				size="sm"
				onClick={handleCopyState}
				className="hidden sm:inline-flex h-9 sm:h-8 text-xs px-2.5 gap-1.5 rounded-lg border border-border/70 hover:border-foreground/30 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
				aria-label="Copy link with current input"
			>
				{stateCopied ? (
					<>
						<Check className="h-3.5 w-3.5 text-emerald-500" />
						<span className="font-medium text-emerald-600 dark:text-emerald-400">Copied</span>
					</>
				) : (
					<>
						<LinkIcon className="h-3.5 w-3.5" />
						<span>Copy link</span>
					</>
				)}
			</Button>

			{/* Embed Widget */}
			<Button
				variant="ghost"
				size="sm"
				onClick={handleScrollToEmbed}
				className="hidden sm:inline-flex h-9 sm:h-8 text-xs px-2.5 gap-1.5 rounded-lg border border-border/70 hover:border-foreground/30 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
				aria-label="Embed this tool"
			>
				<Code className="h-3.5 w-3.5" />
				<span>Embed</span>
			</Button>

			{/* Zen / Fullscreen Toggle */}
			<Button
				variant="ghost"
				size="sm"
				onClick={handleToggleFullscreen}
				className="hidden md:inline-flex h-9 sm:h-8 text-xs px-2.5 gap-1.5 rounded-lg border border-border/70 hover:border-foreground/30 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
				aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen mode"}
				aria-pressed={isFullscreen}
			>
				{isFullscreen ? (
					<Minimize2 className="h-3.5 w-3.5" />
				) : (
					<Maximize2 className="h-3.5 w-3.5" />
				)}
				<span>{isFullscreen ? "Exit" : "Fullscreen"}</span>
			</Button>

			{isInstallable && (
				<Button
					variant="ghost"
					size="sm"
					onClick={handleInstallApp}
					className="h-9 sm:h-8 text-xs px-2.5 gap-1.5 rounded-lg text-primary font-medium hover:bg-primary/10 transition-colors cursor-pointer"
				>
					<Download className="h-3.5 w-3.5" />
					<span>Install</span>
				</Button>
			)}
		</div>
	);
}
