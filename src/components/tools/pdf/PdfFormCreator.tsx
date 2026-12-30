"use client";

import { useCallback, useRef, useState } from "react";
import { FilePlus2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import type { FormFieldKind, FormFieldPlan } from "@/lib/pdf/form-maker";
import PdfBoard, { type BoardItem } from "./PdfBoard";
import { ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";
import type { StageBox } from "./PdfStage";
import { usePdfView } from "./usePdfView";

type Item = FormFieldPlan & { id: string; choiceText: string };

const TABS: { value: FormFieldKind; label: string; first: string }[] = [
	{ value: "text", label: "Text", first: "Text" },
	{ value: "paragraph", label: "Long text", first: "Long text" },
	{ value: "checkbox", label: "Checkbox", first: "Checkbox" },
	{ value: "dropdown", label: "Dropdown", first: "Dropdown" },
];
const HELP: Record<FormFieldKind, string> = {
	text: "Drag over the place where one line of text goes, such as a name or a date.",
	paragraph: "Drag a larger box for an answer with several lines.",
	checkbox: "Click where the box belongs. Drag its corner to change the size.",
	dropdown: "Drag a box, then write the choices, one per line.",
};

export default function PdfFormCreator() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const { view } = usePdfView(pageCount ? file : null);
	const [kind, setKind] = useState<FormFieldKind>("text");
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState({ width: 595, height: 842 });
	const [items, setItems] = useState<Item[]>([]);
	const [selected, setSelected] = useState("");
	const nextId = useRef(1);
	const current = items.find(({ id }) => id === selected);

	const change = useCallback(
		(update: (previous: Item[]) => Item[]) => {
			clear();
			setItems(update);
		},
		[clear],
	);
	const edit = (id: string, values: Partial<Item>) => change((previous) => previous.map((item) => (item.id === id ? { ...item, ...values } : item)));
	const add = (box: StageBox) => {
		const id = `field-${nextId.current++}`;
		const first = TABS.find(({ value }) => value === kind)?.first ?? "Field";
		change((previous) => {
			let number = 1;
			while (previous.some(({ name }) => name === `${first} ${number}`)) number++;
			return [...previous, { ...box, id, kind, page, name: `${first} ${number}`, required: false, choices: [], choiceText: "" }];
		});
		setSelected(id);
	};
	const addCheckbox = ({ x, y }: { x: number; y: number }) => add({ x: Math.max(0, Math.min(x - 7, pageSize.width - 14)), y: Math.max(0, Math.min(y - 7, pageSize.height - 14)), width: 14, height: 14 });
	const addInMiddle = () => {
		const [x, y] = [pageSize.width * 0.2, pageSize.height * 0.3];
		if (kind === "checkbox") addCheckbox({ x, y });
		else add({ x, y, width: Math.min(200, pageSize.width * 0.6), height: kind === "paragraph" ? 70 : 20 });
	};
	const drop = (id: string) => {
		change((previous) => previous.filter((item) => item.id !== id));
		setSelected("");
	};
	const board: BoardItem[] = items
		.filter((item) => item.page === page)
		.map((item) => ({
			id: item.id,
			x: item.x,
			y: item.y,
			width: item.width,
			height: item.height,
			resizable: true,
			ratio: item.kind === "checkbox" ? 1 : undefined,
			label: `${TABS.find(({ value }) => value === item.kind)?.label} field: ${item.name}`,
			className: "border border-blue-700/70 bg-blue-500/15",
			content:
				item.kind === "checkbox" ? null : (
					<span className="pointer-events-none block truncate px-0.5 text-blue-900" style={{ fontSize: "calc(var(--pt) * 9)", lineHeight: 1.3 }}>
						{item.name}
						{item.kind === "dropdown" ? " ▾" : ""}
					</span>
				),
		}));

	const run = () =>
		start(async () => {
			const [{ openPdf, fileStem }, { addFormFields }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/form-maker")]);
			const pdf = await openPdf(file ?? undefined);
			await addFormFields(pdf, items);
			const bytes = await pdf.save({ updateFieldAppearances: false });
			return {
				blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
				name: `${fileStem(file?.name)}-form.pdf`,
				summary: `${items.length} ${items.length === 1 ? "field" : "fields"} added. Open the file in a PDF reader and click a field to fill it in.`,
				startPage: items[0].page,
			};
		}, "The fields could not be added.");

	const reset = () => {
		setItems([]);
		setSelected("");
		setPage(1);
	};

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
					<ToolSectionTitle title="Place the fields" />
					<ToolModeTabs
						tabs={TABS}
						value={kind}
						ariaLabel="Kind of field"
						onChange={(value) => {
							setKind(value as FormFieldKind);
							setSelected("");
						}}
					/>
					<p className="text-sm text-(--color-text-secondary)">{HELP[kind]}</p>
					<div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
						<ToolField label="Field name" disabled={!current} value={current?.name ?? ""} maxLength={100} placeholder="Select a field on the page" onChange={(event) => current && edit(current.id, { name: event.target.value })} />
						<div className="flex h-10 items-center gap-3 text-sm">
							<Switch id="form-required" disabled={!current} checked={current?.required ?? false} onCheckedChange={(required) => current && edit(current.id, { required })} />
							<label htmlFor="form-required">Must be filled in</label>
						</div>
					</div>
					{current?.kind === "dropdown" && (
						<ToolField label="Choices, one per line">
							<Textarea
								rows={3}
								value={current.choiceText}
								placeholder={"Yes\nNo\nMaybe"}
								onChange={(event) =>
									edit(current.id, {
										choiceText: event.target.value,
										choices: event.target.value
											.split("\n")
											.map((line) => line.trim())
											.filter(Boolean),
									})
								}
							/>
						</ToolField>
					)}
					<div className="flex flex-wrap gap-2">
						<Button type="button" variant="outline" size="sm" onClick={addInMiddle}>
							<Plus className="h-4 w-4" aria-hidden="true" /> Add field
						</Button>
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
						onMove={(id, { x, y, width, height }) => edit(id, { x, y, width, height })}
						onRemove={drop}
						mode={kind === "checkbox" ? "point" : "box"}
						draftClass="bg-blue-500/15"
						onPoint={addCheckbox}
						onBox={add}
					/>
				</ToolPanel>
			)}
			<RunButton busy={busy} busyLabel="Creating..." disabled={!file || !items.length} icon={<FilePlus2 className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Create fillable PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Fillable PDF" result={result} />
		</ToolShell>
	);
}
