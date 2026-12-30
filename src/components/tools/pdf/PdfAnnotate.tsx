"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Highlighter, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { type AnnotationMark, coverLines, type MarkKind, NOTE_SIZE } from "@/lib/pdf/annotate";
import type { PlacedBox } from "@/lib/pdf/place-on-page";
import { loadPdfJs } from "@/lib/pdfjs";
import PdfBoard, { type BoardItem, type BoardPoint } from "./PdfBoard";
import { ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";
import type { StageBox } from "./PdfStage";
import { type PdfView, usePdfView } from "./usePdfView";

type Item = AnnotationMark & { id: string };

const TABS: { value: MarkKind; label: string }[] = [
	{ value: "highlight", label: "Highlight" },
	{ value: "underline", label: "Underline" },
	{ value: "strike", label: "Strike out" },
	{ value: "note", label: "Note" },
	{ value: "pen", label: "Pen" },
	{ value: "box", label: "Box" },
];
const HELP: Record<MarkKind, string> = {
	highlight: "Drag over the text. The marker snaps to the lines it finds; on a scan it colors the area you drag.",
	underline: "Drag over the text to draw a line under it.",
	strike: "Drag over the text to draw a line through it.",
	note: "Click the page where the note belongs, then type it.",
	pen: "Draw on the page with the mouse, a finger or a pen. To move or remove a line, choose another tab and click it.",
	box: "Drag a frame around something.",
};
const COLORS: Record<MarkKind, string> = { highlight: "#ffe14d", underline: "#d62828", strike: "#d62828", note: "#ffe14d", pen: "#1d4ed8", box: "#d62828" };
const nameOf = (kind: MarkKind) => TABS.find(({ value }) => value === kind)?.label ?? "Mark";

/** The boxes of all upright pieces of text on a page, in displayed points. */
async function readWords(view: PdfView, page: number): Promise<PlacedBox[]> {
	const [{ Util }, sheet] = await Promise.all([loadPdfJs(), view.getPage(page)]);
	const { transform } = sheet.getViewport({ scale: 1 });
	const { items } = await sheet.getTextContent();
	return items.flatMap((item) => {
		if (!("str" in item) || !item.str.trim()) return [];
		const [, slope, c, d, x, base] = Util.transform(transform, item.transform) as number[];
		const height = Math.hypot(c, d);
		return Math.abs(slope) < 0.1 && height ? [{ x, y: base - height * 0.88, width: item.width, height: height * 1.1 }] : [];
	});
}

const frame = ({ areas, points }: Pick<AnnotationMark, "areas" | "points">): StageBox => {
	const boxes = points?.length ? points.map((point) => ({ ...point, width: 0, height: 0 })) : areas;
	const x = Math.min(...boxes.map((box) => box.x));
	const y = Math.min(...boxes.map((box) => box.y));
	return { x, y, width: Math.max(4, Math.max(...boxes.map((box) => box.x + box.width)) - x), height: Math.max(4, Math.max(...boxes.map((box) => box.y + box.height)) - y) };
};

/** The mark drawn the way the saved file shows it. */
function MarkPicture({ mark, box }: { mark: AnnotationMark; box: StageBox }) {
	const { kind, color, areas, points, width = 1.5 } = mark;
	return (
		<svg aria-hidden="true" className="pointer-events-none h-full w-full overflow-visible" viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} preserveAspectRatio="none">
			{kind === "highlight" && areas.map((area) => <rect key={`${area.x},${area.y}`} {...area} fill={color} style={{ mixBlendMode: "multiply" }} />)}
			{(kind === "underline" || kind === "strike") &&
				areas.map((area) => {
					const y = area.y + area.height * (kind === "strike" ? 0.6 : 0.95);
					return <line key={`${area.x},${area.y}`} x1={area.x} x2={area.x + area.width} y1={y} y2={y} stroke={color} strokeWidth={Math.max(0.6, area.height * 0.06)} />;
				})}
			{kind === "box" && <rect {...areas[0]} fill="none" stroke={color} strokeWidth={width} />}
			{kind === "pen" && <polyline points={points?.map(({ x, y }) => `${x},${y}`).join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />}
			{kind === "note" && (
				<g transform={`translate(${areas[0].x} ${areas[0].y})`} stroke="#404040" strokeWidth={0.8}>
					<path d="M1 1H19V15H9L5 19V15H1Z" fill={color} />
					<path d="M4 5H16M4 8H16M4 11H16" />
				</g>
			)}
		</svg>
	);
}

export default function PdfAnnotate() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const { view } = usePdfView(pageCount ? file : null);
	const [mode, setMode] = useState<MarkKind>("highlight");
	const [colors, setColors] = useState(COLORS);
	const [penWidth, setPenWidth] = useState(2);
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState({ width: 595, height: 842 });
	const [items, setItems] = useState<Item[]>([]);
	const [selected, setSelected] = useState("");
	const [author, setAuthor] = useState("");
	const [words, setWords] = useState<PlacedBox[]>([]);
	const comment = useRef<HTMLDivElement>(null);
	const nextId = useRef(1);
	const current = items.find(({ id }) => id === selected);

	useEffect(() => {
		let stale = false;
		setWords([]);
		if (view)
			readWords(view, page).then(
				(found) => !stale && setWords(found),
				() => {},
			);
		return () => {
			stale = true;
		};
	}, [view, page]);

	const change = useCallback(
		(update: (previous: Item[]) => Item[]) => {
			clear();
			setItems(update);
		},
		[clear],
	);
	const edit = (id: string, values: Partial<Item>) => change((previous) => previous.map((item) => (item.id === id ? { ...item, ...values } : item)));
	const add = (mark: Omit<AnnotationMark, "page" | "color" | "kind">) => {
		const id = `mark-${nextId.current++}`;
		change((previous) => [...previous, { kind: mode, page, color: colors[mode], ...mark, id }]);
		// A frame around the last stroke would be in the way of the next one.
		setSelected(mode === "pen" ? "" : id);
	};
	const addNote = ({ x, y }: BoardPoint) => {
		add({ areas: [{ x: Math.max(0, Math.min(x, pageSize.width - NOTE_SIZE)), y: Math.max(0, Math.min(y, pageSize.height - NOTE_SIZE)), width: NOTE_SIZE, height: NOTE_SIZE }] });
		requestAnimationFrame(() => comment.current?.querySelector("textarea")?.focus({ preventScroll: true }));
	};
	const addBox = (box: StageBox) => add(mode === "box" ? { areas: [box], width: penWidth } : { areas: coverLines(words, box) });
	const addInMiddle = () => {
		const [x, y] = [pageSize.width * 0.3, pageSize.height * 0.3];
		if (mode === "note") addNote({ x, y });
		else if (mode === "box") addBox({ x, y, width: 160, height: 60 });
		else add({ areas: [{ x, y, width: 160, height: 14 }] });
	};
	const move = (id: string, box: StageBox) => {
		const item = items.find((other) => other.id === id);
		if (!item) return;
		if (item.kind === "box") return edit(id, { areas: [box] });
		const old = frame(item);
		const [dx, dy] = [box.x - old.x, box.y - old.y];
		edit(id, { areas: item.areas.map((area) => ({ ...area, x: area.x + dx, y: area.y + dy })), points: item.points?.map((point) => ({ x: point.x + dx, y: point.y + dy })) });
	};
	const drop = (id: string) => {
		change((previous) => previous.filter((item) => item.id !== id));
		setSelected("");
	};
	const board: BoardItem[] = items
		.filter((item) => item.page === page)
		.map((item) => {
			const box = frame(item);
			return {
				id: item.id,
				...box,
				resizable: item.kind === "box",
				label: `${nameOf(item.kind)}${item.comment ? `: ${item.comment}` : ""}`,
				className: item.kind === "highlight" ? "mix-blend-multiply" : undefined,
				content: <MarkPicture mark={item} box={box} />,
			};
		});

	const run = () =>
		start(async () => {
			const [{ openPdf, fileStem, PdfFileError }, { addAnnotations }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/annotate")]);
			const empty = items.find((item) => item.kind === "note" && !item.comment?.trim());
			if (empty) throw new PdfFileError(`The note on page ${empty.page} is empty. Type its text or remove it.`);
			const pdf = await openPdf(file ?? undefined);
			addAnnotations(pdf, items, { author });
			const bytes = await pdf.save({ updateFieldAppearances: false });
			const pages = new Set(items.map((item) => item.page)).size;
			return {
				blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
				name: `${fileStem(file?.name)}-annotated.pdf`,
				summary: `${items.length} ${items.length === 1 ? "mark" : "marks"} added on ${pages} ${pages === 1 ? "page" : "pages"}. PDF readers list them as comments, and anyone can edit or delete them there.`,
				startPage: items[0].page,
			};
		}, "The marks could not be saved.");

	const reset = () => {
		setItems([]);
		setSelected("");
		setPage(1);
	};
	const styled = current?.kind ?? mode;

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
			{file && view && (
				<ToolPanel>
					<ToolSectionTitle title="Mark up the page" />
					<ToolModeTabs
						tabs={TABS}
						value={mode}
						ariaLabel="Kind of mark"
						onChange={(value) => {
							setMode(value as MarkKind);
							setSelected("");
						}}
					/>
					<p className="text-sm text-(--color-text-secondary)">{HELP[mode]}</p>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<ToolField label="Color" htmlFor="annotate-color">
							<input
								id="annotate-color"
								type="color"
								value={current?.color ?? colors[mode]}
								onChange={(event) => {
									setColors((previous) => ({ ...previous, [styled]: event.target.value }));
									if (current) edit(current.id, { color: event.target.value });
								}}
								className="h-10 w-full cursor-pointer rounded-(--radius-element) border border-(--color-border) bg-(--color-background-surface) p-1"
							/>
						</ToolField>
						{(styled === "pen" || styled === "box") && (
							<ToolField
								label="Line width (pt)"
								type="number"
								min={0.5}
								max={20}
								step={0.5}
								value={current?.width ?? penWidth}
								onChange={(event) => {
									const width = Math.min(20, Math.max(0.5, Number(event.target.value) || 2));
									setPenWidth(width);
									if (current) edit(current.id, { width });
								}}
							/>
						)}
						<ToolField
							label="Your name (optional)"
							hint="Shown next to each comment."
							value={author}
							maxLength={80}
							autoComplete="name"
							onChange={(event) => {
								clear();
								setAuthor(event.target.value);
							}}
						/>
					</div>
					{mode !== "pen" && (
						<div ref={comment}>
							<ToolField label={styled === "note" ? "Note" : "Comment (optional)"}>
								<Textarea
									rows={2}
									disabled={!current}
									value={current?.comment ?? ""}
									onChange={(event) => current && edit(current.id, { comment: event.target.value })}
									placeholder={current ? "Type here" : styled === "note" ? "Click the page to place the note first" : "Select a mark on the page to comment on it"}
								/>
							</ToolField>
						</div>
					)}
					<div className="flex flex-wrap gap-2">
						{mode !== "pen" && (
							<Button type="button" variant="outline" size="sm" onClick={addInMiddle}>
								<Plus className="h-4 w-4" aria-hidden="true" /> Add {mode === "note" ? "note" : mode === "box" ? "box" : "mark"}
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
							setSelected("");
							setPage(next);
						}}
						onSize={setPageSize}
						items={board}
						selected={selected}
						onSelect={setSelected}
						onMove={move}
						onRemove={drop}
						mode={mode === "note" ? "point" : mode === "pen" ? "path" : "box"}
						flat={mode !== "box"}
						draftClass={mode === "highlight" ? "bg-yellow-300/40" : undefined}
						pen={{ color: colors.pen, width: penWidth }}
						onPoint={addNote}
						onBox={addBox}
						onPath={(points) => add({ areas: [], points, width: penWidth })}
					/>
					{items.length > 0 && (
						<p className="text-sm text-(--color-text-secondary)" aria-live="polite">
							{items.length} {items.length === 1 ? "mark" : "marks"} so far.
						</p>
					)}
				</ToolPanel>
			)}
			<RunButton busy={busy} busyLabel="Saving..." disabled={!file || !items.length} icon={<Highlighter className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Save annotated PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Annotated PDF" result={result} />
		</ToolShell>
	);
}
