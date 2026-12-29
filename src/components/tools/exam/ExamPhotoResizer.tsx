"use client";

/**
 * @file src/components/tools/exam/ExamPhotoResizer.tsx
 * @description Entry point used by the exam pages, the "compress to N KB"
 * pages and the SEO opportunity pages. An exam name with a rule set opens the
 * upload studio with the official values; anything else opens the compressor.
 */

import { Languages } from "lucide-react";
import * as React from "react";

import AdPlacement from "@/components/ads/AdPlacement";
import { ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { rulesForExamName } from "@/lib/exam/exam-rules";

import KbLimitCompressor from "./KbLimitCompressor";
import { Message } from "./parts";
import UploadFileStudio, { type StudioLanguage } from "./UploadFileStudio";

export interface ExamPhotoResizerProps {
	/** "SSC", "UPSC Signature", "20KB Limit"… picks the rule set. */
	examName?: string;
	/** Used only by pages without an official rule set. */
	presetWidth?: number;
	presetHeight?: number;
	presetUnit?: "px" | "cm" | "mm" | "inch";
	presetMinKb?: number;
	presetMaxKb?: number;
	showSignatureOption?: boolean;
	/** Accepted for older callers. Not shown: the texts only repeated the KB limit. */
	disclaimer?: string;
}

/** The unit-named opportunity pages stay about an exact size; their presets are always 35 × 45. */
const PIXELS_PER_CM_300 = 300 / 2.54;

const noChanges = () => () => {};
const addressAsksForHindi = () => new URLSearchParams(window.location.search).get("lang") === "hi";

export default function ExamPhotoResizer({
	examName = "",
	presetWidth,
	presetHeight,
	presetUnit = "px",
	presetMinKb,
	presetMaxKb,
}: ExamPhotoResizerProps) {
	// The page is static HTML in English; "?lang=hi" in the address is read once it runs in the browser.
	const hindiInAddress = React.useSyncExternalStore(noChanges, addressAsksForHindi, () => false);
	const [picked, setPicked] = React.useState<StudioLanguage | null>(null);
	const language: StudioLanguage = picked ?? (hindiInAddress ? "hi" : "en");
	const matched = rulesForExamName(examName);

	if (!matched) {
		const isLimit = /limit/i.test(examName);
		// Presets in "cm" or "mm" were entered as 35 × 45, a passport photo in millimetres.
		const toPixels = (value?: number) =>
			value === undefined ? undefined : presetUnit === "px" ? value : presetUnit === "inch" ? Math.round(value * 300) : Math.round((value / 10) * PIXELS_PER_CM_300);
		return (
			<KbLimitCompressor
				maxKb={presetMaxKb ?? 50}
				minKb={isLimit ? 0 : presetMinKb}
				width={isLimit ? undefined : toPixels(presetWidth)}
				height={isLimit ? undefined : toPixels(presetHeight)}
				dpi={/dpi/i.test(examName) || presetUnit !== "px" ? 300 : undefined}
			/>
		);
	}

	const { rules, uploadId } = matched;
	const switchLanguage = () => {
		const next = language === "en" ? "hi" : "en";
		setPicked(next);
		const url = new URL(window.location.href);
		if (next === "hi") url.searchParams.set("lang", "hi");
		else url.searchParams.delete("lang");
		window.history.replaceState(window.history.state, "", url);
	};

	return (
		<ToolShell lang={language}>
			{rules.notice && (
				<Message tone="warn" title={language === "hi" ? rules.notice.titleHi : rules.notice.title}>
					{language === "hi" ? rules.notice.textHi : rules.notice.text}
				</Message>
			)}
			<div className="flex justify-end">
				<Button type="button" size="sm" variant="outline" onClick={switchLanguage} aria-label={language === "en" ? "Show the labels in Hindi" : "Show the labels in English"}>
					<Languages aria-hidden="true" className="h-4 w-4" />
					{language === "en" ? "हिंदी में देखें" : "View in English"}
				</Button>
			</div>
			<UploadFileStudio
				rules={rules}
				startWith={uploadId}
				language={language}
				sideSlot={<AdPlacement placement="in-content" slug={`${rules.id}-photo-resizer`} category="exam" />}
			/>
		</ToolShell>
	);
}
