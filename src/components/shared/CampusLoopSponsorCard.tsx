"use client";

import * as React from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/constants/config";
import { cn } from "@/lib/utils";

interface CampusLoopSponsorCardProps {
	variant?: "sidebar" | "banner" | "mini";
	className?: string;
}

/**
 * Card for CampusLoop (https://campusloop.space/). It belongs to the maintainer of this site, as the about
 * page says, so the card must not call it a sponsor.
 * Uses static sizing on the local logo asset to guarantee zero CLS.
 */
export function CampusLoopSponsorCard({
	variant = "sidebar",
	className,
}: CampusLoopSponsorCardProps) {
	const { name, tagline, pitch, cta, url, logo } = SITE_CONFIG.sponsor;

	if (variant === "mini") {
		return (
			<a
				href={url}
				target="_blank"
				rel="noopener noreferrer"
				title={`${name}: our other project`}
				aria-label={`Visit ${name}, our other project`}
				className={cn(
					"flex h-9 w-9 items-center justify-center rounded-xl border-2 border-primary/40 bg-primary/10 hover:border-primary transition-colors",
					className,
				)}
			>
				<img
					src={logo}
					alt={name}
					width={24}
					height={24}
					className="h-6 w-6 rounded-md object-cover"
					loading="lazy"
					decoding="async"
				/>
			</a>
		);
	}

	if (variant === "banner") {
		return (
			<aside
				aria-label={`Our other project: ${name}`}
				className={cn(
					"rounded-2xl border-2 border-primary/35 bg-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs",
					className,
				)}
			>
				<div className="flex items-start sm:items-center gap-3.5 min-w-0">
					<img
						src={logo}
						alt={name}
						width={44}
						height={44}
						className="h-11 w-11 rounded-xl border border-border object-cover shrink-0 bg-background"
						loading="lazy"
						decoding="async"
					/>
					<div className="min-w-0 space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
								<Sparkles className="h-3 w-3" aria-hidden="true" />
								Our other project
							</span>
							<span className="text-base font-extrabold text-foreground">
								{name}
							</span>
							<span className="text-sm font-medium text-muted-foreground hidden md:inline">
								— {tagline}
							</span>
						</div>
						<p className="text-sm text-muted-foreground leading-snug">
							{tagline} {pitch}
						</p>
					</div>
				</div>

				<a
					href={url}
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground hover:opacity-90 transition-opacity"
				>
					<span>{cta}</span>
					<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
				</a>
			</aside>
		);
	}

	return (
		<a
			href={url}
			target="_blank"
			rel="noopener noreferrer"
			aria-label={`Join ${name}`}
			className={cn(
				"group flex w-full items-center justify-between gap-2.5 rounded-xl bg-primary px-3.5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				className,
			)}
		>
			<span className="flex min-w-0 items-center gap-2.5">
				<img
					src={logo}
					alt=""
					width={22}
					height={22}
					className="h-5.5 w-5.5 rounded-md bg-background object-cover shrink-0"
					loading="lazy"
					decoding="async"
				/>
				<span className="truncate">Join {name}</span>
			</span>
			<ArrowUpRight
				className="h-4 w-4 shrink-0 opacity-85 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
				aria-hidden="true"
			/>
		</a>
	);
}
