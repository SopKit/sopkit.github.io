"use client";

/**
 * @file src/components/tools/exam/FormImageSizeChecker.tsx
 * @description Compares a photo, signature or PDF with the upload rules of a
 * form before the visitor sends it. Rules: `src/lib/exam/exam-rules.ts`.
 */

import { CheckCircle2, CircleAlert, CircleHelp } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import {
	ToolDropzone,
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { checkFormat, checkName, checkPixels, checkSize, type FileFormat, type Finding, FORMAT_NAMES, overall, sniffFormat, type Verdict } from "@/lib/exam/check-file";
import { closePhoto, openPhoto } from "@/lib/exam/exam-canvas";
import { kbWindow, PDF_RULES, type PixelRule, RULE_SETS, RULES_CHECKED_ON } from "@/lib/exam/exam-rules";
import { formatKb, rangeProblem } from "@/lib/exam/file-size";
import { cn } from "@/lib/utils";

import { Message } from "./parts";

interface Target {
	id: string;
	group: string;
	label: string;
	wanted: FileFormat;
	minKb: number;
	maxKb: number;
	pixels: PixelRule | null;
	names?: string[];
	document?: string;
	documentDate?: string;
	url?: string;
	/** Page here that makes the right file. */
	fix: { href: string; label: string };
}

const FIX: Record<string, { href: string; label: string }> = {
	ssc: { href: "/ssc-photo-resizer/", label: "SSC signature resizer" },
	upsc: { href: "/upsc-photo-resizer/", label: "UPSC photo and signature resizer" },
	neet: { href: "/neet-photo-resizer/", label: "NEET photo resizer" },
	jee: { href: "/jee-photo-resizer/", label: "JEE Main photo resizer" },
	cuet: { href: "/cuet-photo-resizer/", label: "CUET photo resizer" },
	ibps: { href: "/ibps-photo-resizer/", label: "IBPS photo resizer" },
	railway: { href: "/rrb-group-d-photo-resizer/", label: "RRB Group D signature resizer" },
	"pan-protean": { href: "/pan-card-photo-resizer/", label: "PAN photo and signature resizer" },
	"pan-protean-dsc": { href: "/pan-card-photo-resizer/", label: "PAN photo and signature resizer" },
	"pan-utiitsl": { href: "/pan-card-photo-resizer/", label: "PAN photo and signature resizer" },
};

const TARGETS: Target[] = [
	...Object.values(RULE_SETS).flatMap((rules) =>
		rules.uploads
			.filter((upload) => !upload.outOfUse)
			.map(
				(upload): Target => ({
					id: `${rules.id}:${upload.id}`,
					group: rules.name,
					label: `${rules.name}: ${upload.label.toLowerCase()}`,
					wanted: "jpeg",
					minKb: upload.minKb,
					maxKb: upload.maxKb,
					pixels: upload.pixels,
					names: upload.fileName ? [upload.fileName] : undefined,
					document: rules.document,
					documentDate: rules.documentDate,
					url: rules.url,
					fix: FIX[rules.id],
				}),
			),
	),
	...PDF_RULES.map(
		(rule): Target => ({
			id: rule.id,
			group: "PDF certificates",
			label: `${rule.name} (PDF)`,
			wanted: "pdf",
			minKb: rule.minKb,
			maxKb: rule.maxKb,
			pixels: null,
			names: rule.fileNames,
			document: rule.document,
			documentDate: rule.documentDate,
			url: rule.url,
			fix: { href: "/pdf-compressor-under-200kb/", label: "PDF compressor for forms" },
		}),
	),
];

const CUSTOM = "custom";

interface Checked {
	name: string;
	bytes: number;
	format: FileFormat | null;
	width: number | null;
	height: number | null;
	broken: string | null;
}

async function inspect(file: File): Promise<Checked> {
	const format = sniffFormat(new Uint8Array(await file.slice(0, 1024).arrayBuffer()));
	const base = { name: file.name, bytes: file.size, format };
	if (format === "pdf" || format === null) return { ...base, width: null, height: null, broken: null };
	try {
		// A picture can have a good header and still be cut off, so it is really opened. The type is set from the content.
		const photo = await openPhoto(new File([file], file.name, { type: file.type.startsWith("image/") ? file.type : `image/${format}` }));
		const { width, height } = photo.original;
		closePhoto(photo);
		return { ...base, width, height, broken: null };
	} catch {
		return {
			...base,
			width: null,
			height: null,
			broken:
				format === "tiff"
					? "Browsers do not open TIFF pictures, so the pixel size could not be read."
					: "The file starts like a picture but does not open. It may be cut off; copy or download it again.",
		};
	}
}

const LOOK: Record<Verdict, { icon: typeof CheckCircle2; word: string; tone: string }> = {
	pass: { icon: CheckCircle2, word: "Meets the rule", tone: "text-(--color-text-success)" },
	look: { icon: CircleHelp, word: "Look at this", tone: "text-(--color-text-warning)" },
	fail: { icon: CircleAlert, word: "Needs fixing", tone: "text-(--color-text-error)" },
};

export default function FormImageSizeChecker() {
	const id = React.useId();
	const [targetId, setTargetId] = React.useState(TARGETS[0].id);
	const [custom, setCustom] = React.useState({ format: "jpeg", min: "20", max: "50", width: "", height: "" });
	const [checked, setChecked] = React.useState<Checked | null>(null);
	const [reading, setReading] = React.useState(false);
	const [error, setError] = React.useState<string | null>(null);
	const run = React.useRef(0);
	React.useEffect(
		() => () => {
			run.current++;
		},
		[],
	);

	const known = TARGETS.find((entry) => entry.id === targetId);
	const customPixels = Number(custom.width) > 0 && Number(custom.height) > 0;
	const target: Target = known ?? {
		id: CUSTOM,
		group: "",
		label: "your own limits",
		wanted: custom.format as FileFormat,
		minKb: Number(custom.min || "0"),
		maxKb: Number(custom.max),
		pixels: customPixels ? { type: "exact", width: Number(custom.width), height: Number(custom.height) } : null,
		fix: custom.format === "pdf" ? { href: "/pdf-compressor-under-200kb/", label: "PDF compressor for forms" } : { href: "/photo-compressor-under-50kb/", label: "photo compressor" },
	};
	const problem = known ? null : rangeProblem(target.minKb, target.maxKb);

	const check = async (files: File[]) => {
		if (!files[0]) return;
		const now = ++run.current;
		setError(null);
		setReading(true);
		try {
			const result = await inspect(files[0]);
			if (now === run.current) setChecked(result);
		} catch {
			if (now === run.current) setError(`${files[0].name} could not be read. Copy it to this device and try again.`);
		} finally {
			if (now === run.current) setReading(false);
		}
	};

	const findings: Finding[] = [];
	if (checked && !problem) {
		findings.push(checkFormat(checked.format, target.wanted, checked.name));
		findings.push(checkSize(checked.bytes, target.minKb, target.maxKb, target.wanted));
		if (target.wanted !== "pdf" && checked.width && checked.height) {
			const pixels = checkPixels(target, checked.width, checked.height);
			findings.push(!known && !target.pixels ? { ...pixels, advice: undefined } : pixels);
		}
		if (checked.broken) findings.push({ label: "Opens", found: "No", verdict: checked.format === "tiff" ? "look" : "fail", advice: checked.broken });
		if (target.names) findings.push(checkName(checked.name, target.names, target.wanted === "pdf" ? "pdf" : "jpg"));
	}
	const verdict = overall(findings);
	const groups = [...new Set(TARGETS.map((entry) => entry.group))];

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle>1. Which file is it?</ToolSectionTitle>
						<ToolField label="Form and file" fieldId={`${id}-target`}>
							<Select value={targetId} onValueChange={setTargetId}>
								<SelectTrigger id={`${id}-target`} aria-label="Form and file">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{groups.flatMap((group) =>
										TARGETS.filter((entry) => entry.group === group).map((entry) => (
											<SelectItem key={entry.id} value={entry.id}>
												{entry.label}
											</SelectItem>
										)),
									)}
									<SelectItem value={CUSTOM}>My own limits</SelectItem>
								</SelectContent>
							</Select>
						</ToolField>
						{!known && (
							<div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
								<ToolField label="File type" fieldId={`${id}-type`}>
									<Select value={custom.format} onValueChange={(format) => setCustom({ ...custom, format })}>
										<SelectTrigger id={`${id}-type`} aria-label="File type">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="jpeg">JPEG</SelectItem>
											<SelectItem value="png">PNG</SelectItem>
											<SelectItem value="pdf">PDF</SelectItem>
										</SelectContent>
									</Select>
								</ToolField>
								<ToolField
									label="Minimum (KB)"
									fieldId={`${id}-min`}
									type="number"
									inputMode="decimal"
									value={custom.min}
									onChange={(event) => setCustom({ ...custom, min: event.target.value })}
								/>
								<ToolField
									label="Maximum (KB)"
									fieldId={`${id}-max`}
									type="number"
									inputMode="decimal"
									value={custom.max}
									onChange={(event) => setCustom({ ...custom, max: event.target.value })}
								/>
								{custom.format !== "pdf" && (
									<>
										<ToolField
											label="Width (px)"
											fieldId={`${id}-w`}
											type="number"
											inputMode="numeric"
											placeholder="any"
											value={custom.width}
											onChange={(event) => setCustom({ ...custom, width: event.target.value })}
										/>
										<ToolField
											label="Height (px)"
											fieldId={`${id}-h`}
											type="number"
											inputMode="numeric"
											placeholder="any"
											value={custom.height}
											onChange={(event) => setCustom({ ...custom, height: event.target.value })}
										/>
									</>
								)}
							</div>
						)}
						{problem && <Message tone="error">{problem}</Message>}
					</ToolPanel>
					<ToolDropzone
						title={reading ? "Reading the file…" : checked ? "Check another file" : "2. Choose the file you are going to upload"}
						subtitle="The finished photo, signature or PDF. It is only read here, not changed."
						accept="image/*,.pdf,.heic,.heif,.tif,.tiff"
						disabled={reading}
						onFiles={check}
					/>
					{error && <Message tone="error">{error}</Message>}
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle>What the form accepts</ToolSectionTitle>
						<dl className="space-y-2 text-sm">
							<Line name="File type" value={FORMAT_NAMES[target.wanted]} />
							<Line name="Size" value={problem ? "Fix the limits first" : kbWindow(target)} />
							{target.wanted !== "pdf" && <Line name="Pixels" value={describePixels(target.pixels, Boolean(known))} />}
							{target.names && (
								<Line name="File name" value={target.names.length === 1 ? `${target.names[0]}.jpg` : "One fixed name for each certificate"} />
							)}
						</dl>
						{known?.url && (
							<p className="text-xs leading-relaxed text-(--color-text-secondary)">
								Checked on {RULES_CHECKED_ON} against{" "}
								<a
									href={known.url}
									target="_blank"
									rel="noopener noreferrer nofollow"
									className="font-medium text-(--color-text-primary) underline underline-offset-2 [overflow-wrap:anywhere]"
								>
									{known.document}
								</a>{" "}
								({known.documentDate}). Rules change, so follow your current notice. SopKit is not connected with any exam body or government office.
							</p>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<div aria-live="polite">
				{checked && findings.length > 0 && (
					<ToolPanel>
						<div className="flex items-start gap-3">
							<VerdictIcon verdict={verdict} className="mt-0.5 h-6 w-6" />
							<div className="min-w-0">
								<p className="font-semibold text-(--color-text-primary)">
									{verdict === "pass"
										? "The file meets every rule this page can measure"
										: verdict === "look"
											? "The file will probably pass, with one thing to look at"
											: "Fix the file before you upload it"}
								</p>
								<p className="text-sm text-(--color-text-secondary) [overflow-wrap:anywhere]">
									{checked.name}, {formatKb(checked.bytes)}, compared with {target.label}
								</p>
							</div>
						</div>
						<ul className="divide-y divide-(--color-border)">
							{findings.map((finding) => (
								<li key={finding.label} className="flex gap-3 py-3 text-sm">
									<VerdictIcon verdict={finding.verdict} className="mt-0.5 h-4 w-4" />
									<div className="min-w-0 space-y-0.5">
										<p className="text-(--color-text-primary) [overflow-wrap:anywhere]">
											<strong>{finding.label}:</strong> {finding.found} <span className={LOOK[finding.verdict].tone}>({LOOK[finding.verdict].word.toLowerCase()})</span>
										</p>
										{finding.advice && <p className="text-(--color-text-secondary) [overflow-wrap:anywhere]">{finding.advice}</p>}
									</div>
								</li>
							))}
						</ul>
						{verdict !== "pass" && (
							<Button asChild size="sm">
								<Link href={target.fix.href}>Fix it with the {target.fix.label}</Link>
							</Button>
						)}
						<p className="text-xs text-(--color-text-secondary)">
							{target.wanted === "pdf"
								? "Not measured: whether every page can be read and is the document the form asks for. People check that later."
								: "Not measured: whether the face is large enough, the background is plain, or the signature matches yours. People check those later."}
						</p>
					</ToolPanel>
				)}
			</div>
		</ToolShell>
	);
}

function VerdictIcon({ verdict, className }: { verdict: Verdict; className?: string }) {
	const { icon: Icon, tone } = LOOK[verdict];
	return <Icon aria-hidden="true" className={cn("shrink-0", tone, className)} />;
}

function Line({ name, value }: { name: string; value: string }) {
	return (
		<div className="flex justify-between gap-4">
			<dt className="text-(--color-text-secondary)">{name}</dt>
			<dd className="text-right font-medium text-(--color-text-primary)">{value}</dd>
		</div>
	);
}

function describePixels(rule: PixelRule | null, known: boolean): string {
	if (!rule) return known ? "Not stated in the document" : "Any";
	if (rule.type === "range") return `${rule.min} to ${rule.max} a side`;
	const size = `${rule.width} × ${rule.height}`;
	return rule.type === "exact" ? size : rule.type === "minimum" ? `At least ${size}` : `${size} preferred`;
}
