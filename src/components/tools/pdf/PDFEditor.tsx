"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToolDropzone, ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { type EditFont, type EditMark, LINE_HEIGHT, SIGN_LINES, SIGN_WIDTH } from "@/lib/pdf/edit-marks";
import { type EditorPicture, readPicture, SCREEN_FONTS, textPicture, textSize } from "./edit-pictures";
import PdfBoard, { type BoardItem, type BoardPoint } from "./PdfBoard";
import { Choice, ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";
import type { StageBox } from "./PdfStage";
import { usePdfView } from "./usePdfView";

type Kind = "text" | "cover" | "picture" | "sign";
type Sign = "tick" | "cross" | "dot";
type EditorItem = EditMark & { id: string; url?: string; ratio?: number };

const TABS: { value: Kind; label: string }[] = [
	{ value: "text", label: "Text" },
	{ value: "sign", label: "Tick" },
	{ value: "picture", label: "Picture" },
	{ value: "cover", label: "Cover" },
];
const HELP: Record<Kind, string> = {
	text: "Click the page where the text should start, then type. Drag the text to move it.",
	sign: "Click a box or circle on the page to mark it with a tick, cross or dot.",
	picture: "Choose a picture. It appears in the middle of the page, ready to be moved and resized.",
	cover: "Drag over the part to hide. You can then type new text on top of it.",
};
const SIGN_NAMES: Record<string, Sign> = { Tick: "tick", Cross: "cross", Dot: "dot" };
const FONT_NAMES: Record<string, EditFont> = { "Sans (Helvetica)": "Sans", "Serif (Times)": "Serif", "Typewriter (Courier)": "Typewriter" };
const nameOf = <T,>(names: Record<string, T>, value: T) => Object.keys(names).find((name) => names[name] === value) ?? "";
const clampSize = (value: number) => Math.min(200, Math.max(4, value));

function SignPicture({ kind, color }: { kind: Sign; color: string }) {
	return (
		<svg viewBox="0 0 1 1" aria-hidden="true" className="pointer-events-none h-full w-full overflow-visible">
			{kind === "dot" ? (
				<circle cx={0.5} cy={0.5} r={0.32} fill={color} />
			) : (
				SIGN_LINES[kind].map((line) => <polyline key={line.join()} points={line.map((point) => point.join()).join(" ")} fill="none" stroke={color} strokeWidth={SIGN_WIDTH} strokeLinecap="round" />)
			)}
		</svg>
	);
}

/** Text the way the saved page will show it: same size, same lines. */
function TextPreview({ item }: { item: EditorItem }) {
	if (item.kind !== "text") return null;
	return (
		<div
			className="pointer-events-none whitespace-pre"
			style={{ color: item.text ? item.color : "#6b7280", fontFamily: SCREEN_FONTS[item.font], fontWeight: item.bold ? 700 : 400, fontSize: `calc(var(--pt) * ${item.size})`, lineHeight: LINE_HEIGHT }}
		>
			{item.text || "Type here"}
		</div>
	);
}

export default function PDFEditor() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const { view } = usePdfView(pageCount ? file : null);
	const [mode, setMode] = useState<Kind>("text");
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState({ width: 595, height: 842 });
	const [items, setItems] = useState<EditorItem[]>([]);
	const [selected, setSelected] = useState("");
	const [look, setLook] = useState({ size: 12, color: "#111111", coverColor: "#ffffff", font: "Sans" as EditFont, bold: false, sign: "tick" as Sign });
	const [pictureError, setPictureError] = useState("");
	const [hasFields, setHasFields] = useState(false);
	const typing = useRef<HTMLDivElement>(null);
	const nextId = useRef(1);
	const urls = useRef<string[]>([]);
	const current = items.find(({ id }) => id === selected);

	useEffect(() => () => urls.current.forEach((url) => URL.revokeObjectURL(url)), []);
	useEffect(() => {
		let stale = false;
		setHasFields(false);
		view?.getFieldObjects().then(
			(fields) => !stale && setHasFields(Boolean(fields && Object.keys(fields).length)),
			() => {},
		);
		return () => {
			stale = true;
		};
	}, [view]);

	const change = useCallback(
		(update: (previous: EditorItem[]) => EditorItem[]) => {
			clear();
			setItems(update);
		},
		[clear],
	);
	/** Text boxes that were left empty are dropped as soon as something else is chosen. */
	const select = useCallback((id: string) => {
		setSelected(id);
		setItems((previous) => (previous.some((item) => item.kind === "text" && !item.text.trim() && item.id !== id) ? previous.filter((item) => item.kind !== "text" || item.text.trim() || item.id === id) : previous));
	}, []);
	const edit = (id: string, values: Partial<EditorItem>) =>
		change((previous) =>
			previous.map((item) => {
				if (item.id !== id) return item;
				const next = { ...item, ...values } as EditorItem;
				return next.kind === "text" ? { ...next, ...textSize({ ...next, text: next.text || "Type here" }) } : next;
			}),
		);
	const setStyle = (values: Partial<typeof look>) => {
		setLook((previous) => ({ ...previous, ...values }));
		if (!current) return;
		if (current.kind === "text") edit(current.id, { ...(values.size && { size: values.size }), ...(values.font && { font: values.font }), ...(values.bold !== undefined && { bold: values.bold }), ...(values.color && { color: values.color }) } as Partial<EditorItem>);
		else if (current.kind === "cover") values.coverColor && edit(current.id, { color: values.coverColor });
		else if (current.kind !== "picture") edit(current.id, { ...(values.color && { color: values.color }), ...(values.sign && { kind: values.sign }) } as Partial<EditorItem>);
	};

	const add = (item: Omit<EditorItem, "id" | "page">) => {
		const id = `mark-${nextId.current++}`;
		change((previous) => [...previous.filter((old) => old.kind !== "text" || old.text.trim()), { ...item, id, page } as EditorItem]);
		setSelected(id);
		return id;
	};
	const inside = (x: number, y: number, width: number, height: number) => ({ width, height, x: Math.max(0, Math.min(x, pageSize.width - width)), y: Math.max(0, Math.min(y, pageSize.height - height)) });
	const addText = ({ x, y }: BoardPoint) => {
		const { size, font, bold, color } = look;
		const { width, height } = textSize({ text: "Type here", size, font, bold });
		// The click marks the middle of the first line, where the pointer is.
		add({ kind: "text", text: "", size, font, bold, color, width, height, x: Math.max(0, Math.min(x, pageSize.width - size)), y: Math.max(0, Math.min(y - height / 2, pageSize.height - height)) } as EditorItem);
		requestAnimationFrame(() => typing.current?.querySelector("textarea")?.focus({ preventScroll: true }));
	};
	const addSign = ({ x, y }: BoardPoint) => add({ kind: look.sign, color: look.color, ratio: 1, ...inside(x - 7, y - 7, 14, 14) } as EditorItem);
	const addCover = (box: StageBox) => add({ kind: "cover", color: look.coverColor, ...box } as EditorItem);
	const addPicture = async (next: File) => {
		try {
			setPictureError("");
			const { url, ratio, bytes, png }: EditorPicture = await readPicture(next);
			urls.current.push(url);
			const width = Math.min(pageSize.width * 0.35, (pageSize.height * 0.5) / ratio);
			add({ kind: "picture", bytes, png, url, ratio, color: "#000000", ...inside((pageSize.width - width) / 2, (pageSize.height - width * ratio) / 2, width, width * ratio) } as EditorItem);
		} catch (cause) {
			setPictureError(cause instanceof Error ? cause.message : "The picture could not be read.");
		}
	};
	const middle = { x: pageSize.width / 2, y: pageSize.height / 3 };
	const addInMiddle = () => {
		if (mode === "text") addText({ x: pageSize.width * 0.2, y: middle.y });
		else if (mode === "sign") addSign(middle);
		else addCover({ x: middle.x - 75, y: middle.y - 10, width: 150, height: 20 });
	};
	const drop = (id: string) => {
		change((previous) => previous.filter((item) => item.id !== id));
		setSelected("");
	};

	const onPage = items.filter((item) => item.page === page);
	// Covers lie under everything else, on the screen as in the file.
	const board: BoardItem[] = [...onPage.filter(({ kind }) => kind === "cover"), ...onPage.filter(({ kind }) => kind !== "cover")].map((item) => ({
		id: item.id,
		x: item.x,
		y: item.y,
		width: item.width,
		height: item.height,
		ratio: item.ratio,
		resizable: item.kind !== "text",
		label: item.kind === "text" ? `Text: ${item.text || "empty"}` : item.kind === "cover" ? "Cover" : item.kind === "picture" ? "Picture" : item.kind === "tick" ? "Tick" : item.kind === "cross" ? "Cross" : "Dot",
		content:
			item.kind === "text" ? (
				<TextPreview item={item} />
			) : item.kind === "cover" ? (
				<div className="pointer-events-none h-full w-full" style={{ background: item.color }} />
			) : item.kind === "picture" ? (
				// biome-ignore lint/performance/noImgElement: object URL of a picture the visitor chose
				<img src={item.url} alt="" draggable={false} className="pointer-events-none h-full w-full" />
			) : (
				<SignPicture kind={item.kind} color={item.color} />
			),
	}));
	const marks = items.filter((item) => item.kind !== "text" || item.text.trim());
	const counts = marks.reduce<Record<number, number>>((all, item) => ({ ...all, [item.page]: (all[item.page] ?? 0) + 1 }), {});

	const run = () =>
		start(async () => {
			const [{ openPdf, pagesWord, fileStem, PdfFileError }, { applyMarks }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/edit-marks")]);
			if (!marks.length) throw new PdfFileError("Add some text, a tick, a picture or a cover to the page first.");
			const pdf = await openPdf(file ?? undefined);
			const { pages, pictures } = await applyMarks(pdf, marks, textPicture);
			const bytes = await pdf.save({ updateFieldAppearances: false });
			const lines = [`${marks.length} ${marks.length === 1 ? "item" : "items"} added on ${pagesWord(pages)}.`];
			if (pictures) lines.push("Text with letters outside the Western European set was added as a sharp picture, so it cannot be selected or searched.");
			if (marks.some(({ kind }) => kind === "cover")) lines.push("What lies under a cover is still inside the file. Use the Redact PDF tool for anything private.");
			return { blob: new Blob([bytes as BlobPart], { type: "application/pdf" }), name: `${fileStem(file?.name)}-edited.pdf`, summary: lines.join("\n"), startPage: marks[0].page };
		}, "The changes could not be saved.");

	const reset = () => {
		setItems([]);
		setSelected("");
		setPage(1);
		setPictureError("");
	};
	const styled = current?.kind ?? (mode === "sign" ? look.sign : mode);
	const color = current && current.kind !== "picture" ? current.color : mode === "cover" ? look.coverColor : look.color;

	return (
		<ToolShell>
			<PdfFilePanel refused={refused}
				file={file}
				pageCount={pageCount}
				onFiles={(files) => {
					reset();
					choose(files);
				}}
				onRemove={() => {
					reset();
					remove();
				}}
			/>
			{!file && (
				<ToolPanel>
					<ToolSectionTitle title="What you can do here" />
					<ul className="list-disc space-y-1 pl-5 text-sm text-(--color-text-secondary)">
						<li>Type on any page, for example into a form that has no fields to click.</li>
						<li>Set ticks and crosses, add a logo or photo, and cover a part with a white box.</li>
						<li>Words that are already printed in the PDF cannot be retyped. Cover them and write on top.</li>
					</ul>
				</ToolPanel>
			)}
			{file && view && (
				<ToolPanel>
					<ToolSectionTitle title="Add to the page" />
					{hasFields && <p className="text-sm text-(--color-text-secondary)">This PDF has form fields. The PDF Form Filler tool fills them in properly; what you add here is printed on top of the page.</p>}
					<ToolModeTabs
						tabs={TABS}
						value={mode}
						ariaLabel="What to add"
						onChange={(value) => {
							setMode(value as Kind);
							select("");
						}}
					/>
					<p className="text-sm text-(--color-text-secondary)">{HELP[mode]}</p>
					{styled === "text" && (
						<div ref={typing}>
							<ToolField label="Text">
								<Textarea
									rows={2}
									disabled={current?.kind !== "text"}
									value={current?.kind === "text" ? current.text : ""}
									onChange={(event) => current && edit(current.id, { text: event.target.value } as Partial<EditorItem>)}
									placeholder={current ? "Type here" : "Click the page first"}
								/>
							</ToolField>
						</div>
					)}
					{mode === "picture" && (
						<>
							<ToolDropzone title="Drop a picture here or click to choose" subtitle="JPG, PNG or WebP" accept="image/*" enablePaste={false} onFiles={([next]) => next && addPicture(next)} />
							<ErrorNote message={pictureError} />
						</>
					)}
					<div className="grid grid-cols-2 items-end gap-4 sm:grid-cols-4">
						{styled === "text" && (
							<>
								<ToolField label="Size (pt)" type="number" min={4} max={200} value={current?.kind === "text" ? current.size : look.size} onChange={(event) => Number(event.target.value) && setStyle({ size: clampSize(Number(event.target.value)) })} />
								<Choice id="edit-font" label="Font" value={nameOf(FONT_NAMES, current?.kind === "text" ? current.font : look.font)} options={Object.keys(FONT_NAMES)} onChange={(value) => setStyle({ font: FONT_NAMES[value] })} />
								<div className="flex h-10 items-center gap-3 text-sm">
									<Switch id="edit-bold" checked={current?.kind === "text" ? current.bold : look.bold} onCheckedChange={(bold) => setStyle({ bold })} />
									<label htmlFor="edit-bold">Bold</label>
								</div>
							</>
						)}
						{(styled === "tick" || styled === "cross" || styled === "dot") && <Choice id="edit-sign" label="Mark" value={nameOf(SIGN_NAMES, styled)} options={Object.keys(SIGN_NAMES)} onChange={(value) => setStyle({ sign: SIGN_NAMES[value] })} />}
						{styled !== "picture" && (
							<ToolField label={styled === "cover" ? "Cover color" : "Color"} htmlFor="edit-color">
								<input
									id="edit-color"
									type="color"
									value={color}
									onChange={(event) => setStyle(styled === "cover" ? { coverColor: event.target.value } : { color: event.target.value })}
									className="h-10 w-full cursor-pointer rounded-(--radius-element) border border-(--color-border) bg-(--color-background-surface) p-1"
								/>
							</ToolField>
						)}
					</div>
					{styled === "cover" && (
						<p className="text-sm">
							<strong>A cover only hides.</strong> The text below it stays in the file and can be copied out. For private data use the Redact PDF tool, which removes it.
						</p>
					)}
					<div className="flex flex-wrap gap-2">
						{mode !== "picture" && (
							<Button type="button" variant="outline" size="sm" onClick={addInMiddle}>
								<Plus className="h-4 w-4" aria-hidden="true" /> {mode === "text" ? "Add text" : mode === "sign" ? "Add mark" : "Add cover"}
							</Button>
						)}
						{current && (
							<Button type="button" variant="ghost" size="sm" onClick={() => drop(current.id)}>
								<Trash2 className="h-4 w-4" aria-hidden="true" /> Remove selected
							</Button>
						)}
					</div>
					<PdfBoard
						view={view}
						page={page}
						onPage={(next) => {
							select("");
							setPage(next);
						}}
						onSize={setPageSize}
						items={board}
						selected={selected}
						onSelect={select}
						onMove={(id, { x, y, width, height }) => edit(id, { x, y, width, height })}
						onRemove={drop}
						mode={mode === "cover" ? "box" : "point"}
						draftClass="bg-white/70"
						onPoint={(point) => (mode === "text" ? addText(point) : mode === "sign" ? addSign(point) : select(""))}
						onBox={addCover}
					/>
					{marks.length > 0 && (
						<p className="text-sm text-(--color-text-secondary)" aria-live="polite">
							Added so far:{" "}
							{Object.entries(counts)
								.map(([number, count]) => `page ${number}: ${count}`)
								.join(", ")}
							.
						</p>
					)}
				</ToolPanel>
			)}
			<RunButton busy={busy} busyLabel="Saving..." disabled={!file || !marks.length} icon={<Save className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Save PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Edited PDF" result={result} />
		</ToolShell>
	);
}
