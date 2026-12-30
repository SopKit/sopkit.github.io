"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ToolField, ToolModeTabs, ToolPanel, ToolPreviewFrame, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { cn } from "@/lib/utils";
import type { FieldValue, FormBox, FormFieldInfo } from "@/lib/pdf/form-boxes";
import { ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";
import { drawPage, type PdfView, usePdfView } from "./usePdfView";

type Values = Record<string, FieldValue>;
type SetValue = (name: string, value: FieldValue) => void;

const inputClass = "border border-(--color-border-emphasized) bg-(--color-background-card) text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent)";

/** One control, used both on the page and in the list. */
function FieldInput({ field, option, value, set, id, className, style }: { field: FormFieldInfo; option?: string; value: FieldValue; set: SetValue; id: string; className?: string; style?: React.CSSProperties }) {
	const shared = { id, disabled: field.readOnly || field.type === "Unsupported field", className: cn(inputClass, className), style, "aria-label": option ? `${field.label}: ${option}` : field.label, title: field.label };
	if (field.type === "Checkbox") return <input {...shared} type="checkbox" checked={value === true} onChange={(event) => set(field.name, event.target.checked)} />;
	if (field.type === "Radio group") return <input {...shared} type="radio" name={`${id.split("--")[0]}-${field.name}`} checked={value === option} onChange={() => set(field.name, option ?? null)} />;
	if (field.type === "Dropdown" || field.type === "Option list") {
		const chosen = Array.isArray(value) ? value : [];
		if (field.multiselect) {
			return (
				<select {...shared} multiple value={chosen} onChange={(event) => set(field.name, Array.from(event.target.selectedOptions, ({ value: text }) => text))}>
					{field.choices.map((choice) => (
						<option key={choice}>{choice}</option>
					))}
				</select>
			);
		}
		if (field.editable) {
			return (
				<>
					<input {...shared} type="text" list={`${id}-choices`} value={chosen[0] ?? ""} onChange={(event) => set(field.name, event.target.value ? [event.target.value] : [])} />
					<datalist id={`${id}-choices`}>
						{field.choices.map((choice) => (
							<option key={choice} value={choice} />
						))}
					</datalist>
				</>
			);
		}
		return (
			<select {...shared} value={chosen[0] ?? ""} onChange={(event) => set(field.name, event.target.value ? [event.target.value] : [])}>
				<option value="" />
				{field.choices.filter(Boolean).map((choice) => (
					<option key={choice}>{choice}</option>
				))}
			</select>
		);
	}
	const text = { ...shared, value: typeof value === "string" ? value : "", maxLength: field.maxLength, onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(field.name, event.target.value) };
	return field.multiline ? <textarea {...text} /> : <input {...text} type="text" />;
}

/** The page picture with a live control over every field. */
function FormPage({ view, page, fields, values, set }: { view: PdfView; page: number; fields: FormFieldInfo[]; values: Values; set: SetValue }) {
	const holder = useRef<HTMLDivElement>(null);
	const [width, setWidth] = useState(0);
	const [ratio, setRatio] = useState(1.414);

	useEffect(() => {
		let cancelled = false;
		drawPage(view, page, 1500, 2200, 0, true)
			.then((canvas) => {
				if (cancelled || !holder.current) return;
				canvas.className = "block h-auto w-full bg-white";
				canvas.setAttribute("role", "img");
				canvas.setAttribute("aria-label", `Page ${page + 1}`);
				holder.current.replaceChildren(canvas);
				setRatio(canvas.height / canvas.width);
			})
			.catch(() => {});
		return () => {
			cancelled = true;
		};
	}, [view, page]);
	useEffect(() => {
		const element = holder.current;
		if (!element) return;
		const measure = () => setWidth(element.clientWidth);
		measure();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(measure);
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	const style = (box: FormBox, field: FormFieldInfo): React.CSSProperties => {
		const high = (box.height / 100) * width * ratio;
		return {
			position: "absolute",
			left: `${box.left}%`,
			top: `${box.top}%`,
			width: `${box.width}%`,
			height: `${box.height}%`,
			fontSize: field.multiline || field.type === "Option list" ? Math.max(8, Math.min(14, width / 50)) : Math.max(7, Math.min(16, high * 0.62)),
			padding: field.type === "Text" ? "0 2px" : 0,
			margin: 0,
		};
	};

	return (
		<ToolPreviewFrame className="bg-(--color-background-muted) p-2 sm:p-3">
			<div className="relative shadow-(--shadow-low)" style={{ colorScheme: "light" }}>
				<div ref={holder} className="min-h-40" />
				{fields.flatMap((field) =>
					field.boxes
						.filter((box) => box.page === page)
						.map((box, index) => (
							<FieldInput
								// biome-ignore lint/suspicious/noArrayIndexKey: a field's boxes never change order
								key={`${field.name}-${index}`}
								id={`page--${field.name}-${box.option ?? index}`}
								field={field}
								option={box.option}
								value={values[field.name]}
								set={set}
								className="resize-none rounded-none bg-sky-50 text-black"
								style={style(box, field)}
							/>
						)),
				)}
			</div>
		</ToolPreviewFrame>
	);
}

function FormList({ fields, values, set }: { fields: FormFieldInfo[]; values: Values; set: SetValue }) {
	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
			{fields.map((field) => {
				const id = `list--${field.name}`;
				if (field.type === "Checkbox") {
					return (
						<div key={field.name} className="flex items-center gap-3 self-end py-2 text-sm">
							<FieldInput id={id} field={field} value={values[field.name]} set={set} className="h-5 w-5" />
							<label htmlFor={id} className="break-words">
								{field.label}
							</label>
						</div>
					);
				}
				if (field.type === "Radio group") {
					return (
						<fieldset key={field.name} className="space-y-1 text-sm">
							<legend className="font-medium">{field.label}</legend>
							{field.choices.map((choice) => (
								<label key={choice} className="flex items-center gap-2">
									<FieldInput id={`${id}-${choice}`} field={field} option={choice} value={values[field.name]} set={set} className="h-4 w-4" />
									{choice}
								</label>
							))}
						</fieldset>
					);
				}
				return (
					<ToolField key={field.name} label={field.label} htmlFor={id} hint={field.readOnly ? "This form does not allow changes to this field." : field.type === "Unsupported field" ? "A button or signature field. It cannot be filled here." : field.required ? "Required by the form." : undefined}>
						<FieldInput id={id} field={field} value={values[field.name]} set={set} className="min-h-10 w-full rounded-(--radius-container) px-3 py-2 text-base" />
					</ToolField>
				);
			})}
		</div>
	);
}

export default function PdfFormFiller() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const [fields, setFields] = useState<FormFieldInfo[] | null>(null);
	const [formError, setFormError] = useState("");
	const { view } = usePdfView(fields ? file : null);
	const [values, setValues] = useState<Values>({});
	const [page, setPage] = useState(0);
	const [show, setShow] = useState("page");
	const [lock, setLock] = useState(false);

	useEffect(() => {
		setFields(null);
		setFormError("");
		setValues({});
		if (!file || !pageCount) return;
		let cancelled = false;
		(async () => {
			try {
				const [{ openPdf }, { readForm }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/form-boxes")]);
				const found = readForm(await openPdf(file));
				if (cancelled) return;
				setFields(found);
				setValues(Object.fromEntries(found.map(({ name, value }) => [name, value])));
				setPage(Math.min(...found.flatMap(({ boxes }) => boxes.map((box) => box.page)), pageCount - 1));
				// On a phone the fields on the page are too small to type in.
				setShow(window.matchMedia("(max-width: 639px)").matches || !found.some(({ boxes }) => boxes.length) ? "list" : "page");
			} catch (cause) {
				if (!cancelled) setFormError(cause instanceof Error ? cause.message : "The form could not be read.");
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [file, pageCount]);

	const set: SetValue = (name, value) => {
		clear();
		setValues((previous) => ({ ...previous, [name]: value }));
	};
	const changed = useMemo(() => (fields ?? []).filter(({ name, value }) => JSON.stringify(values[name] ?? null) !== JSON.stringify(value)), [fields, values]);
	const missing = useMemo(
		() =>
			(fields ?? []).filter(({ name, required, readOnly, type }) => {
				const value = values[name];
				return required && !readOnly && type !== "Unsupported field" && (!value || (value !== true && value.length === 0));
			}),
		[fields, values],
	);

	const run = () =>
		start(async () => {
			const [{ openPdf, fileStem, PdfFileError }, { getAcroForm, setFieldValues }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/engines/pdf-forms")]);
			const pdf = await openPdf(file ?? undefined);
			if (!changed.length && !lock) throw new PdfFileError("Nothing was changed yet. Fill in a field first.");
			if (changed.length) setFieldValues(getAcroForm(pdf), Object.fromEntries(changed.map(({ name }) => [name, values[name]])));
			if (lock) (await import("@/lib/pdf/flatten")).flattenPdf(pdf, { comments: false });
			const bytes = await pdf.save({ updateFieldAppearances: false });
			return {
				blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
				name: `${fileStem(file?.name)}-${lock ? "filled-flattened" : "filled"}.pdf`,
				summary: [
					`${changed.length} ${changed.length === 1 ? "field" : "fields"} changed.`,
					lock ? "The answers are now part of the page and can no longer be edited as fields." : "The fields can still be edited.",
					missing.length ? `Still empty, although the form asks for ${missing.length === 1 ? "it" : "them"}: ${missing.map(({ label }) => label).slice(0, 5).join(", ")}${missing.length > 5 ? " and more" : ""}.` : "",
				]
					.filter(Boolean)
					.join(" "),
				startPage: page + 1,
			};
		}, "The form could not be saved.");

	return (
		<ToolShell>
			<PdfFilePanel refused={refused} file={file} pageCount={pageCount} onFiles={choose} onRemove={remove} subtitle="A PDF with fields you can type in" />
			<ErrorNote message={formError} />
			{fields && (
				<ToolPanel>
					<ToolSectionTitle title={`Form fields (${fields.length})`} />
					<ToolModeTabs
						tabs={[
							{ value: "page", label: "On the page" },
							{ value: "list", label: "As a list" },
						]}
						value={show}
						ariaLabel="How to show the fields"
						onChange={setShow}
					/>
					{show === "list" ? (
						<FormList fields={fields} values={values} set={set} />
					) : (
						<>
							{view && <FormPage view={view} page={page} fields={fields} values={values} set={set} />}
							{pageCount > 1 && (
								<div className="flex items-center justify-center gap-3 text-sm">
									<Button type="button" variant="outline" size="sm" disabled={page <= 0} onClick={() => setPage(page - 1)} aria-label="Previous page">
										<ChevronLeft className="h-4 w-4" aria-hidden="true" />
									</Button>
									<span aria-live="polite">
										Page {page + 1} of {pageCount}
									</span>
									<Button type="button" variant="outline" size="sm" disabled={page >= pageCount - 1} onClick={() => setPage(page + 1)} aria-label="Next page">
										<ChevronRight className="h-4 w-4" aria-hidden="true" />
									</Button>
								</div>
							)}
						</>
					)}
					<div className="flex items-center gap-3 text-sm">
						<Switch
							id="form-lock"
							checked={lock}
							onCheckedChange={(next: boolean) => {
								clear();
								setLock(next);
							}}
						/>
						<label htmlFor="form-lock">Turn the answers into plain page content, so nobody can edit the fields</label>
					</div>
				</ToolPanel>
			)}
			<RunButton busy={busy} busyLabel="Saving..." disabled={!fields} icon={<FileCheck2 className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Save filled PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Filled PDF" result={result} />
		</ToolShell>
	);
}
