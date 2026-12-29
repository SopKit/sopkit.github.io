"use client";

import { useRef, useState } from "react";
import { Download, FolderOpen, ImagePlus, Printer, X } from "lucide-react";
import { ToolDropzone, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { BIO_CSS, BIO_EXAMPLE, BIO_PRINT_CSS, BIO_SECTIONS, bioHtml, readDraft, THEMES, type BioData, type BioMode } from "@/lib/business/biodata";
import { printFrame } from "@/lib/files/print-frame";
import { AreaRow, CheckRow, ChoiceRow, ExampleButtons, TextRow } from "./writer-kit";

const START: BioData = { mode: "marriage", theme: "maroon", motto: "|| Shri Ganeshaya Namah ||", photo: "", values: BIO_EXAMPLE, hidden: [] };

/** Sections people often leave out get a switch; the others disappear on their own when empty. */
const OPTIONAL = new Set(["horoscope", "sign"]);

/** Any picture, cut down to a size that prints well at passport format, as a JPEG data address. */
async function readPhoto(file: File): Promise<string> {
	const url = URL.createObjectURL(file);
	try {
		const image = new Image();
		image.src = url;
		await image.decode();
		const scale = Math.min(1, 900 / Math.max(image.naturalWidth, image.naturalHeight));
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
		canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
		const ctx = canvas.getContext("2d");
		if (!ctx) throw new Error("no canvas");
		ctx.fillStyle = "#fff";
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
		return canvas.toDataURL("image/jpeg", 0.9);
	} finally {
		URL.revokeObjectURL(url);
	}
}

export default function BioDataMaker() {
	const [data, setData] = useState<BioData>(START);
	const [error, setError] = useState("");
	const [status, setStatus] = useState("");
	const draftRef = useRef<HTMLInputElement>(null);
	const change = (part: Partial<BioData>) => setData((current) => ({ ...current, ...part }));
	const setValue = (key: string) => (value: string) => setData((current) => ({ ...current, values: { ...current.values, [key]: value } }));
	const isExample = data.values.name === BIO_EXAMPLE.name && data.values.phone === BIO_EXAMPLE.phone;
	const fileName = `biodata-${(data.values.name || "draft").trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-") || "draft"}`;

	const saveDraft = () => {
		const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = `${fileName}.json`;
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 10_000);
		setStatus(`Saved ${fileName}.json. Open it here later to go on.`);
	};

	const openDraft = async (file: File | undefined) => {
		if (!file) return;
		setError("");
		setStatus("");
		try {
			setData(readDraft(await file.text()));
			setStatus(`Opened ${file.name}.`);
		} catch (caught) {
			setError(caught instanceof Error ? caught.message : "This file could not be read.");
		}
	};

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Kind of biodata"
				tabs={[
					{ value: "marriage", label: "For marriage" },
					{ value: "job", label: "For a job" },
				]}
				value={data.mode}
				onChange={(mode) => change({ mode: mode as BioMode })}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Start" subtitle="The form opens with a made-up person. Clear it, then fill in what you want to share. Empty fields are left out of the page." />
						<ExampleButtons onExample={() => change({ values: BIO_EXAMPLE })} onClear={() => change({ values: {}, photo: "" })} />
						<div className="flex flex-wrap gap-2">
							<Button type="button" variant="outline" size="sm" onClick={saveDraft}>
								<Download className="h-4 w-4" aria-hidden="true" />
								Save a draft
							</Button>
							<Button type="button" variant="outline" size="sm" onClick={() => draftRef.current?.click()}>
								<FolderOpen className="h-4 w-4" aria-hidden="true" />
								Open a draft
							</Button>
							<input
								ref={draftRef}
								type="file"
								accept="application/json,.json"
								aria-label="Saved biodata file"
								className="hidden"
								onChange={(event) => {
									void openDraft(event.target.files?.[0]);
									event.target.value = "";
								}}
							/>
						</div>
						<p role="status" className="text-sm text-(--color-text-primary) empty:hidden">
							{status}
						</p>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Style and photo" />
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<ChoiceRow label="Colour" value={data.theme} onChange={(theme) => change({ theme })} options={THEMES} />
							{data.mode === "marriage" && <TextRow label="Line at the top" value={data.motto} onChange={(motto) => change({ motto })} hint="Leave empty for none" />}
						</div>
						{data.photo ? (
							<div className="flex flex-wrap items-center gap-3">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img src={data.photo} alt="Your portrait" className="h-20 rounded-xl border border-(--color-border)" />
								<Button type="button" variant="outline" size="sm" onClick={() => change({ photo: "" })}>
									<X className="h-4 w-4" aria-hidden="true" />
									Remove photo
								</Button>
							</div>
						) : (
							<ToolDropzone
								title="Add a photo (optional)"
								subtitle="JPG, PNG or WebP. An upright picture fits best."
								accept="image/*"
								enablePaste={false}
								icon={<ImagePlus aria-hidden="true" className="h-5 w-5" />}
								className="space-y-2 p-4 md:p-4"
								onFiles={([file]) => {
									if (!file) return;
									setError("");
									readPhoto(file).then(
										(photo) => change({ photo }),
										() => setError("That file could not be read as a picture. Choose a JPG or PNG."),
									);
								}}
							/>
						)}
					</ToolPanel>
					{BIO_SECTIONS[data.mode].map((section) => {
						const isOff = data.hidden.includes(section.id);
						return (
							<ToolPanel key={`${data.mode}-${section.id}`}>
								<ToolSectionTitle title={section.title} />
								{OPTIONAL.has(section.id) && (
									<CheckRow label={`Show ${section.title.toLowerCase()} on the page`} checked={!isOff} onChange={(isShown) => change({ hidden: isShown ? data.hidden.filter((id) => id !== section.id) : [...data.hidden, section.id] })} />
								)}
								{!isOff && (
									<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
										{section.fields.map((field) =>
											field.kind === "area" ? (
												<div key={field.key} className="sm:col-span-2">
													<AreaRow label={field.label} value={data.values[field.key] ?? ""} onChange={setValue(field.key)} hint={field.hint} />
												</div>
											) : (
												<TextRow
													key={field.key}
													label={field.label}
													type={field.kind === "date" ? "date" : "text"}
													inputMode={field.kind === "phone" ? "tel" : field.kind === "email" ? "email" : undefined}
													value={data.values[field.key] ?? ""}
													onChange={setValue(field.key)}
													hint={field.hint}
												/>
											),
										)}
									</div>
								)}
							</ToolPanel>
						);
					})}
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel className="lg:sticky lg:top-20">
						<ToolSectionTitle title="Your page" />
						{isExample && <p className="text-sm text-(--color-text-primary)">This still shows the example person.</p>}
						<Button type="button" onClick={() => printFrame({ title: fileName, css: BIO_PRINT_CSS, body: bioHtml(data) })}>
							<Printer className="h-4 w-4" aria-hidden="true" />
							Print or save as PDF
						</Button>
						<p className="text-xs text-(--color-text-secondary)">For a PDF to send on WhatsApp, choose Save as PDF as the printer.</p>
						<style>{BIO_CSS}</style>
						{/* bioHtml escapes everything the visitor typed. */}
						<div className="overflow-hidden rounded-xl border border-(--color-border)" dangerouslySetInnerHTML={{ __html: bioHtml(data) }} />
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
