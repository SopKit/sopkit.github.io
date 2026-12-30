"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Info, RotateCcw, Shuffle, X } from "lucide-react";
import { CssOutput } from "@/components/tools/developer/CssOutput";
import { ToolDropzone, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import { examplePage, withDefaults, type FieldGroup, type LabDefinition, type LabImage, type LabNote, type LabValue, type LabValues, type Row } from "@/lib/css/lab/core";
import { cn } from "@/lib/utils";
import { CssPreview } from "./CssPreview";
import { LabFieldInput } from "./fields";

const NOTE_ICON = { ok: CheckCircle2, warn: AlertTriangle, info: Info };
const NOTE_COLOR = { ok: "text-(--color-text-success)", warn: "text-amber-700 dark:text-amber-400", info: "text-(--color-text-secondary)" };
const NOTE_WORD = { ok: "Good: ", warn: "Watch out: ", info: "" };

/** What the visitor should know about the current settings. The words carry the meaning, the icon repeats it. */
export function LabNotes({ notes }: { notes: LabNote[] }) {
	return (
		<ul aria-live="polite" className="space-y-2 text-sm text-(--color-text-primary) empty:hidden">
			{notes.map(({ tone, text }) => {
				const Icon = NOTE_ICON[tone];
				return (
					<li key={text} className="flex items-start gap-2">
						<Icon aria-hidden="true" className={cn("mt-0.5 h-4 w-4 shrink-0", NOTE_COLOR[tone])} />
						<span>
							<span className="sr-only">{NOTE_WORD[tone]}</span>
							{text}
						</span>
					</li>
				);
			})}
		</ul>
	);
}

export function saveFile(blob: Blob, name: string) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Paints the drawing at its own size and hands it over as PNG. */
async function toPng({ svg, width, height }: LabImage): Promise<Blob> {
	const picture = new Image();
	picture.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
	await picture.decode();
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("no canvas");
	context.drawImage(picture, 0, 0, width, height);
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
	if (!blob) throw new Error("no image");
	return blob;
}

const GROUP_TITLE: Record<FieldGroup, string> = { code: "Settings", preview: "Preview only", export: "Image download" };

export function CssLab({ definition }: { definition: LabDefinition }) {
	const [values, setValues] = useState<LabValues>(definition.defaults);
	const [picture, setPicture] = useState<{ url: string; name: string } | null>(null);
	const [error, setError] = useState("");
	const [isSaving, setIsSaving] = useState(false);
	const previewRef = useRef<HTMLDivElement>(null);
	const result = useMemo(() => definition.build(values, picture?.url), [definition, values, picture]);

	useEffect(() => {
		if (!picture) return;
		return () => URL.revokeObjectURL(picture.url);
	}, [picture]);

	const change = (name: string, value: LabValue) => setValues((current) => ({ ...current, [name]: value }));

	const choosePicture = async ([file]: File[]) => {
		if (!file) return;
		const url = URL.createObjectURL(file);
		const probe = new Image();
		probe.src = url;
		try {
			await probe.decode();
			setError("");
			setPicture({ url, name: file.name });
		} catch {
			URL.revokeObjectURL(url);
			setError(`${file.name} is not a picture this browser can show. Try a JPG, PNG or WebP file.`);
		}
	};

	const saveImage = async (type: "png" | "svg") => {
		if (!definition.image) return;
		const image = definition.image(values);
		setIsSaving(true);
		setError("");
		try {
			saveFile(type === "svg" ? new Blob([image.svg], { type: "image/svg+xml" }) : await toPng(image), `${image.name}.${type}`);
			trackToolAction(definition.id, "download", { format: type });
		} catch {
			setError(`This browser could not make a ${image.width} × ${image.height} px PNG. Choose a smaller size or save the SVG.`);
		} finally {
			setIsSaving(false);
		}
	};

	const saveExample = () => {
		// A picture lives only in this tab, so the file shows the built-in demo.
		saveFile(new Blob([examplePage(definition.title, definition.build(values))], { type: "text/html" }), `${definition.id.replace(/-generator$/, "")}.html`);
		trackToolAction(definition.id, "download", { format: "html" });
	};

	const moveHandle = (index: number, clientX: number, clientY: number) => {
		const box = previewRef.current?.getBoundingClientRect();
		if (!definition.handles || !box) return;
		const share = (at: number, start: number, length: number) => Math.round(Math.min(100, Math.max(0, ((at - start) / length) * 100)));
		const list = values[definition.handles] as Row[];
		change(
			definition.handles,
			list.map((row, at) => (at === index ? { ...row, x: share(clientX, box.left, box.width), y: share(clientY, box.top, box.height) } : row)),
		);
	};

	const visible = definition.fields.filter((field) => !field.when || field.when(values));
	const groupOf = (group: FieldGroup) => visible.filter((field) => (field.group ?? "code") === group);

	const renderGroup = (group: FieldGroup) => {
		const fields = groupOf(group);
		if (fields.length === 0 && !(group === "export" && definition.image)) return null;
		return (
			<section aria-label={GROUP_TITLE[group]} className="space-y-3">
				<ToolSectionTitle title={GROUP_TITLE[group]} />
				{fields.length > 0 && (
					<div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
						{fields.map((field) => (
							<div key={field.name} className={cn("min-w-0", (field.kind === "list" || field.kind === "text") && "sm:col-span-2", field.kind === "toggle" && "flex")}>
								<LabFieldInput field={field} value={values[field.name]} onChange={(value) => change(field.name, value)} />
							</div>
						))}
					</div>
				)}
				{group === "export" && (
					<div className="flex flex-wrap gap-2">
						<Button type="button" variant="outline" disabled={isSaving} onClick={() => void saveImage("png")}>
							<Download aria-hidden="true" className="h-4 w-4" />
							{isSaving ? "Making the image" : "Download PNG"}
						</Button>
						<Button type="button" variant="outline" disabled={isSaving} onClick={() => void saveImage("svg")}>
							<Download aria-hidden="true" className="h-4 w-4" />
							Download SVG
						</Button>
					</div>
				)}
			</section>
		);
	};

	return (
		<div className="grid grid-cols-1 gap-6 md:grid-cols-12">
			<div className={cn("min-w-0", definition.wide ? "md:col-span-12" : "md:col-span-5 md:col-start-8 md:row-start-1")}>
				<ToolPanel>
					<ToolSectionTitle title="Preview" />
					<div ref={previewRef} className="relative">
						<CssPreview css={result.css} stage={result.stage} html={result.html} label={`Preview: ${definition.title}`} />
						{definition.handles &&
							(values[definition.handles] as Row[]).map((row, index) => (
								// A shortcut for the mouse and finger. The sliders below do the same for the keyboard.
								<div
									key={index}
									aria-hidden="true"
									title={`Drag spot ${index + 1}`}
									onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
									onPointerMove={(event) => {
										if (event.currentTarget.hasPointerCapture(event.pointerId)) moveHandle(index, event.clientX, event.clientY);
									}}
									className="absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none items-center justify-center rounded-(--radius-full) border-2 border-white text-xs font-bold text-white shadow-md select-none active:cursor-grabbing"
									style={{ left: `clamp(16px, ${row.x}%, calc(100% - 16px))`, top: `clamp(16px, ${row.y}%, calc(100% - 16px))`, background: String(row.color), textShadow: "0 0 3px #000, 0 0 3px #000" }}
								>
									{index + 1}
								</div>
							))}
					</div>
					{definition.presets && (
						<div role="group" aria-label="Examples to start from" className="flex flex-wrap gap-2">
							{definition.presets.map((preset) => (
								<Button key={preset.name} type="button" variant="outline" size="sm" onClick={() => setValues(withDefaults(definition, preset.values))}>
									{preset.name}
								</Button>
							))}
						</div>
					)}
					<LabNotes notes={result.notes} />
				</ToolPanel>
			</div>

			<div className={cn("min-w-0 md:col-span-7", !definition.wide && "md:row-span-2 md:row-start-1")}>
				<ToolPanel>
					{renderGroup("code")}
					{renderGroup("preview")}
					{definition.takesPicture && (
						<section aria-label="Your picture" className="space-y-3">
							<ToolSectionTitle title="Try it on your picture" />
							{picture ? (
								<div className="flex flex-wrap items-center justify-between gap-2 text-sm text-(--color-text-primary)">
									<span className="min-w-0 truncate">{picture.name}</span>
									<Button type="button" variant="outline" size="sm" onClick={() => setPicture(null)}>
										<X aria-hidden="true" className="h-4 w-4" />
										Remove picture
									</Button>
								</div>
							) : (
								<ToolDropzone title="Drop a picture or click to choose" subtitle="It stays in this tab" accept="image/*" onFiles={(files) => void choosePicture(files)} />
							)}
						</section>
					)}
					{renderGroup("export")}
					{error && (
						<p role="alert" className="text-sm text-(--color-text-error)">
							{error}
						</p>
					)}
					<div className="flex flex-wrap gap-2 border-t border-(--color-border) pt-4">
						{definition.shuffle && (
							<Button type="button" variant="outline" onClick={() => setValues((current) => ({ ...current, ...definition.shuffle?.run(Math.random, current) }))}>
								<Shuffle aria-hidden="true" className="h-4 w-4" />
								{definition.shuffle.label}
							</Button>
						)}
						<Button type="button" variant="outline" onClick={() => setValues(definition.defaults)}>
							<RotateCcw aria-hidden="true" className="h-4 w-4" />
							Reset
						</Button>
					</div>
				</ToolPanel>
			</div>

			<div className="min-w-0 md:col-span-5">
				<ToolPanel>
					<CssOutput label="CSS" code={result.css} />
					{result.markup && <CssOutput label="HTML" code={result.markup} />}
					{result.extra?.map(({ label, code }) => <CssOutput key={label} label={label} code={code} />)}
					<Button type="button" variant="outline" onClick={saveExample}>
						<Download aria-hidden="true" className="h-4 w-4" />
						Download as a web page
					</Button>
				</ToolPanel>
			</div>
		</div>
	);
}
