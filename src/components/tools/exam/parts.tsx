/**
 * @file src/components/tools/exam/parts.tsx
 * @description Small pieces shared by the exam form tools: message boxes, the
 * result checklist and the line that names the official document.
 */

import { AlertTriangle, CheckCircle2, CircleAlert, ExternalLink, Info } from "lucide-react";
import type React from "react";

import { RULES_CHECKED_ON, type RuleSet } from "@/lib/exam/exam-rules";
import { cn } from "@/lib/utils";

type Tone = "info" | "warn" | "error" | "ok";

const LOOK: Record<Tone, { icon: typeof Info; box: string; icon_: string }> = {
	info: { icon: Info, box: "border-(--color-border-emphasized)", icon_: "text-(--color-text-secondary)" },
	warn: { icon: AlertTriangle, box: "border-(--color-border-warning)", icon_: "text-(--color-text-warning)" },
	error: { icon: CircleAlert, box: "border-(--color-border-error)", icon_: "text-(--color-text-error)" },
	ok: { icon: CheckCircle2, box: "border-(--color-border-success)", icon_: "text-(--color-text-success)" },
};

/** A bordered message with an icon. Errors are announced at once. */
export function Message({ tone, title, children, className }: { tone: Tone; title?: string; children: React.ReactNode; className?: string }) {
	const { icon: Icon, box, icon_ } = LOOK[tone];
	return (
		<div
			role={tone === "error" ? "alert" : undefined}
			className={cn("flex gap-3 border bg-(--color-background-card) p-4 text-sm text-(--color-text-primary) rounded-(--radius-container)", box, className)}
		>
			<Icon aria-hidden="true" className={cn("mt-0.5 h-4 w-4 shrink-0", icon_)} />
			<div className="min-w-0 space-y-1 leading-relaxed">
				{title && <p className="font-semibold">{title}</p>}
				<div className="[overflow-wrap:anywhere]">{children}</div>
			</div>
		</div>
	);
}

export interface Check {
	label: string;
	value: string;
	/** Null when there is nothing to compare with. */
	ok: boolean | null;
	note?: string;
}

/** Result checks. The words "OK" and "Check" carry the meaning, not only the colour. */
export function CheckList({ items, okWord = "OK", badWord = "Check this" }: { items: Check[]; okWord?: string; badWord?: string }) {
	return (
		<ul className="divide-y divide-(--color-border) text-sm">
			{items.map((item) => (
				<li key={item.label} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-2">
					<span className="text-(--color-text-secondary)">{item.label}</span>
					<span className="text-right font-medium text-(--color-text-primary)">
						{item.value}
						{item.ok !== null && (
							<span className={cn("ml-2 text-xs font-semibold", item.ok ? "text-(--color-text-success)" : "text-(--color-text-error)")}>
								{item.ok ? okWord : badWord}
							</span>
						)}
					</span>
					{item.note && <span className="basis-full text-xs text-(--color-text-secondary)">{item.note}</span>}
				</li>
			))}
		</ul>
	);
}

export function SourceLine({ rules, hindi = false }: { rules: RuleSet; hindi?: boolean }) {
	const source = (
		<a
			href={rules.url}
			target="_blank"
			rel="noopener noreferrer nofollow"
			className="font-medium text-(--color-text-primary) underline underline-offset-2 [overflow-wrap:anywhere]"
		>
			{rules.document}
			<ExternalLink aria-hidden="true" className="ml-1 inline h-3 w-3" />
			<span className="sr-only"> (opens the official document in a new tab)</span>
		</a>
	);
	return (
		<p className="text-xs leading-relaxed text-(--color-text-secondary)">
			{hindi ? (
				<>
					{RULES_CHECKED_ON} को इस दस्तावेज़ से जाँचा गया: {source} ({rules.documentDate}). नियम बदलते रहते हैं, इसलिए अपने फॉर्म की ताज़ा सूचना ही मानें। SopKit
					किसी परीक्षा संस्था से जुड़ा नहीं है।
				</>
			) : (
				<>
					Checked on {RULES_CHECKED_ON} against {source} ({rules.documentDate}). Rules change, so follow the current notice for your own form. SopKit is not
					connected with any exam body or government office.
				</>
			)}
		</p>
	);
}
