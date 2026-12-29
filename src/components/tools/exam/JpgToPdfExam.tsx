"use client";

/**
 * @file src/components/tools/exam/JpgToPdfExam.tsx
 * @description Joins photos of certificates into one PDF whose size stays inside
 * the KB range of an application form.
 */

import { ArrowDown, ArrowUp, Download, FileText, RotateCw, Trash2 } from "lucide-react";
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
import { closePhoto, openPhoto, quarterTurn } from "@/lib/exam/exam-canvas";
import { PDF_RULES } from "@/lib/exam/exam-rules";
import { byteRange, formatKb, rangeProblem } from "@/lib/exam/file-size";
import { type BuiltPdf, buildPicturePdf, PAGE_PICTURE_SIDE, type PagePicture, toPagePicture } from "@/lib/exam/pdf-pictures";
import { type PageChoice, placeOnPage } from "@/lib/exam/pdf-plan";
import { baseName, saveBlob } from "@/lib/image/print-render";

import { CheckList, Message } from "./parts";

interface Page {
	id: number;
	name: string;
	picture: PagePicture;
	url: string;
}

const TARGETS = [
	{ value: "50-300", label: "50 to 300 KB (NTA and UPSC certificates)" },
	{ value: "0-100", label: "Up to 100 KB" },
	{ value: "0-200", label: "Up to 200 KB" },
	{ value: "0-500", label: "Up to 500 KB" },
	{ value: "0-1000", label: "Up to 1,000 KB" },
	{ value: "own", label: "My own limits" },
	{ value: "none", label: "No limit, best quality" },
];

async function turnedPicture(page: Page): Promise<PagePicture> {
	const photo = await openPhoto(new File([page.picture.blob], "page.jpg", { type: "image/jpeg" }), PAGE_PICTURE_SIDE);
	const canvas = quarterTurn(photo.canvas);
	closePhoto(photo);
	const turned = { ...photo, canvas };
	const picture = await toPagePicture(turned);
	closePhoto(turned);
	return picture;
}

export default function JpgToPdfExam() {
	const id = React.useId();
	const [pages, setPages] = React.useState<Page[]>([]);
	const [target, setTarget] = React.useState(TARGETS[0].value);
	const [own, setOwn] = React.useState({ min: "0", max: "150" });
	const [paper, setPaper] = React.useState<PageChoice>("a4");
	const [margin, setMargin] = React.useState("5");
	const [fileName, setFileName] = React.useState("");
	const [busy, setBusy] = React.useState<string | null>(null);
	const [errors, setErrors] = React.useState<string[]>([]);
	const [done, setDone] = React.useState<(BuiltPdf & { pages: number; minKb: number; maxKb: number | null }) | null>(null);

	const nextId = React.useRef(1);
	const live = React.useRef<Page[]>([]);
	React.useEffect(() => {
		live.current = pages;
	});
	const mounted = React.useRef(true);
	React.useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
			for (const page of live.current) URL.revokeObjectURL(page.url);
		};
	}, []);

	const limits =
		target === "none"
			? { minKb: 0, maxKb: null }
			: target === "own"
				? { minKb: Number(own.min || "0"), maxKb: Number(own.max) }
				: { minKb: Number(target.split("-")[0]), maxKb: Number(target.split("-")[1]) };
	const problem = limits.maxKb === null ? null : rangeProblem(limits.minKb, limits.maxKb);

	const change = (next: Page[]) => {
		setPages(next);
		setDone(null);
	};

	const add = async (files: File[]) => {
		setErrors([]);
		const failed: string[] = [];
		for (const [i, file] of files.entries()) {
			setBusy(`Opening ${i + 1} of ${files.length}`);
			try {
				const photo = await openPhoto(file, PAGE_PICTURE_SIDE);
				const picture = await toPagePicture(photo);
				closePhoto(photo);
				if (!mounted.current) return;
				const page = { id: nextId.current++, name: file.name, picture, url: URL.createObjectURL(picture.blob) };
				setPages((all) => [...all, page]);
				setDone(null);
			} catch (reason) {
				failed.push(reason instanceof Error ? reason.message : `${file.name} could not be opened.`);
			}
		}
		if (!mounted.current) return;
		setErrors(failed);
		setBusy(null);
	};

	const move = (index: number, by: number) => {
		const next = [...pages];
		const [page] = next.splice(index, 1);
		next.splice(index + by, 0, page);
		change(next);
	};
	const remove = (page: Page) => {
		URL.revokeObjectURL(page.url);
		change(pages.filter((entry) => entry.id !== page.id));
	};
	const turn = async (page: Page) => {
		setBusy("Turning the page");
		try {
			const picture = await turnedPicture(page);
			if (!mounted.current) return;
			URL.revokeObjectURL(page.url);
			const url = URL.createObjectURL(picture.blob);
			setPages((all) => all.map((entry) => (entry.id === page.id ? { ...entry, picture, url } : entry)));
			setDone(null);
		} catch (reason) {
			setErrors([reason instanceof Error ? reason.message : "The page could not be turned."]);
		} finally {
			if (mounted.current) setBusy(null);
		}
	};

	const make = async () => {
		setErrors([]);
		setDone(null);
		setBusy("Starting");
		try {
			const plans = pages.map(({ picture }) => {
				const placed = placeOnPage(picture, paper, Number(margin));
				return { picture, page: placed.page, at: placed.picture };
			});
			const range = limits.maxKb === null ? { minBytes: 0, maxBytes: null } : byteRange(limits.minKb, limits.maxKb);
			const built = await buildPicturePdf(plans, range.minBytes, range.maxBytes, (text) => mounted.current && setBusy(text));
			if (mounted.current) setDone({ ...built, pages: pages.length, ...limits });
		} catch (reason) {
			if (mounted.current) setErrors([reason instanceof Error ? reason.message : "The PDF could not be made."]);
		} finally {
			if (mounted.current) setBusy(null);
		}
	};

	const over = done !== null && done.maxKb !== null && done.setting === null;
	const outName = `${(fileName.trim() || (pages[0] ? baseName(pages[0].name) : "document")).replace(/\.pdf$/i, "").replace(/[\\/:*?"<>|]+/g, "-")}.pdf`;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolDropzone
						title={pages.length > 0 ? "Add more pages" : "Choose photos or scans, one for each page"}
						subtitle="JPG, PNG, WebP or HEIC, in the order you want them"
						accept="image/*,.heic,.heif"
						multiple
						disabled={busy !== null}
						onFiles={add}
					/>
					{errors.map((text) => (
						<Message key={text} tone="error">
							{text}
						</Message>
					))}
					{pages.length > 0 && (
						<ToolPanel>
							<ToolSectionTitle>
								{pages.length} {pages.length === 1 ? "page" : "pages"}
							</ToolSectionTitle>
							<ol className="divide-y divide-(--color-border)">
								{pages.map((page, index) => (
									<li key={page.id} className="flex flex-wrap items-center gap-3 py-3">
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img src={page.url} alt="" className="h-20 w-16 shrink-0 border border-(--color-border) bg-(--color-background-muted) object-contain" />
										<div className="min-w-0 flex-1 basis-32 text-sm">
											<p className="font-medium text-(--color-text-primary)">Page {index + 1}</p>
											<p className="text-xs text-(--color-text-secondary) [overflow-wrap:anywhere]">{page.name}</p>
										</div>
										<div className="flex gap-1.5">
											<IconButton label={`Move page ${index + 1} up`} disabled={index === 0 || busy !== null} onClick={() => move(index, -1)} icon={ArrowUp} />
											<IconButton
												label={`Move page ${index + 1} down`}
												disabled={index === pages.length - 1 || busy !== null}
												onClick={() => move(index, 1)}
												icon={ArrowDown}
											/>
											<IconButton label={`Turn page ${index + 1} by 90 degrees`} disabled={busy !== null} onClick={() => turn(page)} icon={RotateCw} />
											<IconButton label={`Remove page ${index + 1}`} disabled={busy !== null} onClick={() => remove(page)} icon={Trash2} />
										</div>
									</li>
								))}
							</ol>
						</ToolPanel>
					)}
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle>PDF settings</ToolSectionTitle>
						<ToolField label="File size" fieldId={`${id}-target`}>
							<Select
								value={target}
								onValueChange={(next) => {
									setTarget(next);
									setDone(null);
								}}
							>
								<SelectTrigger id={`${id}-target`} aria-label="File size">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{TARGETS.map((entry) => (
										<SelectItem key={entry.value} value={entry.value}>
											{entry.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>
						{target === "own" && (
							<div className="grid grid-cols-2 gap-4">
								<ToolField
									label="Minimum (KB)"
									fieldId={`${id}-min`}
									type="number"
									inputMode="decimal"
									value={own.min}
									onChange={(event) => {
										setOwn({ ...own, min: event.target.value });
										setDone(null);
									}}
								/>
								<ToolField
									label="Maximum (KB)"
									fieldId={`${id}-max`}
									type="number"
									inputMode="decimal"
									value={own.max}
									onChange={(event) => {
										setOwn({ ...own, max: event.target.value });
										setDone(null);
									}}
								/>
							</div>
						)}
						{problem && <Message tone="error">{problem}</Message>}
						<div className="grid grid-cols-2 gap-4">
							<ToolField label="Page" fieldId={`${id}-paper`}>
								<Select
									value={paper}
									onValueChange={(next) => {
										setPaper(next as PageChoice);
										setDone(null);
									}}
								>
									<SelectTrigger id={`${id}-paper`} aria-label="Page">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="a4">A4</SelectItem>
										<SelectItem value="letter">US Letter</SelectItem>
										<SelectItem value="photo">Shape of the photo</SelectItem>
									</SelectContent>
								</Select>
							</ToolField>
							<ToolField label="White edge" fieldId={`${id}-margin`}>
								<Select
									value={margin}
									onValueChange={(next) => {
										setMargin(next);
										setDone(null);
									}}
								>
									<SelectTrigger id={`${id}-margin`} aria-label="White edge">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="0">None</SelectItem>
										<SelectItem value="5">5 mm</SelectItem>
										<SelectItem value="12">12 mm</SelectItem>
									</SelectContent>
								</Select>
							</ToolField>
						</div>
						<ToolField
							label="Save as"
							fieldId={`${id}-name`}
							value={fileName}
							placeholder={pages[0] ? baseName(pages[0].name) : "caste_certificate"}
							hint="UPSC accepts fixed names only, such as board_certificate or caste_certificate."
							onChange={(event) => setFileName(event.target.value)}
						/>
						<Button type="button" className="w-full" disabled={pages.length === 0 || busy !== null || problem !== null} onClick={make}>
							<FileText aria-hidden="true" className="h-4 w-4" />
							Make the PDF
						</Button>
						<p role="status" className="min-h-4 text-xs text-(--color-text-secondary)">
							{busy ? `${busy}…` : pages.length === 0 ? "Add at least one picture first." : ""}
						</p>
						<div aria-live="polite" className="space-y-4">
							{done && (
								<>
									<CheckList
										items={[
											{ label: "File size", value: formatKb(done.bytes.length), ok: done.maxKb === null ? null : !over },
											{ label: "Pages", value: String(done.pages), ok: null },
											...(done.setting ? [{ label: "Picture detail", value: `${done.setting.step} DPI, quality ${done.setting.quality}`, ok: null }] : []),
										]}
									/>
									{over && (
										<Message tone="error" title={`${done.pages} ${done.pages === 1 ? "page does" : "pages do"} not fit in ${done.maxKb} KB`}>
											The smallest readable version is {formatKb(done.bytes.length)}. Remove pages, crop away the table around the paper, or choose a higher limit.
										</Message>
									)}
									{done.setting && done.setting.step <= 96 && (
										<Message tone="warn">To fit, the pages went down to {done.setting.step} DPI. Zoom in and check that the small print can still be read.</Message>
									)}
									{done.filler > 0 && (
										<p className="text-xs text-(--color-text-secondary)">
											The PDF came to {formatKb(done.bytes.length - done.filler)}. An unused block was added inside it to reach the {done.minKb} KB minimum.
										</p>
									)}
									{!over && (
										<Button
											type="button"
											className="w-full"
											onClick={() => saveBlob(new Blob([done.bytes as BlobPart], { type: "application/pdf" }), outName)}
										>
											<Download aria-hidden="true" className="h-4 w-4" />
											Download PDF ({formatKb(done.bytes.length)})
										</Button>
									)}
								</>
							)}
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<ToolPanel>
				<ToolSectionTitle description="From the official documents this site has read. Your own notice comes first.">PDF limits of common forms</ToolSectionTitle>
				<ul className="divide-y divide-(--color-border) text-sm">
					{PDF_RULES.filter((rule) => rule.id !== "pan-pdf").map((rule) => (
						<li key={rule.id} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-2">
							<span className="text-(--color-text-primary)">
								{rule.name}
								<span className="block text-xs text-(--color-text-secondary)">{rule.covers}</span>
							</span>
							<span className="font-medium text-(--color-text-primary)">{rule.minKb ? `${rule.minKb} to ${rule.maxKb} KB` : "under 400 KB"}</span>
						</li>
					))}
				</ul>
			</ToolPanel>
		</ToolShell>
	);
}

function IconButton({ label, icon: Icon, disabled, onClick }: { label: string; icon: typeof ArrowUp; disabled: boolean; onClick: () => void }) {
	return (
		<Button type="button" size="icon" variant="outline" aria-label={label} title={label} disabled={disabled} onClick={onClick}>
			<Icon aria-hidden="true" className="h-4 w-4" />
		</Button>
	);
}
