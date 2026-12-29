"use client";

import { ArrowUpDown, Trash2 } from "lucide-react";
import { type ReactNode, useDeferredValue, useEffect, useRef, useState } from "react";
import { CopyButton, ErrorNote, NoteList, ResultHeader, SaveButton } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { decodeCsv } from "@/lib/csv/table";
import { cn } from "@/lib/utils";

export interface LiveResult {
	text: string;
	notes?: string[];
}

export interface LiveTextProps {
	sample: string;
	inputLabel: string;
	outputLabel: string;
	placeholder: string;
	/** Must keep its identity between renders (useCallback), because a new function starts a new run. */
	convert: (text: string) => LiveResult | Promise<LiveResult>;
	/** Shown between the two boxes. */
	options?: ReactNode;
	/** Set to offer a file picker. */
	file?: { title: string; subtitle: string; accept: string };
	copyLabel: string;
	saveAs: string;
	saveType?: string;
	/** Code keeps a fixed-width font. */
	mono?: boolean;
	/** Offers to put the result back into the first box. */
	reuse?: { label: string; onReuse?: () => void };
	/** Extra panel under the result. */
	children?: ReactNode;
	/** The result can hold very little text, such as one number. */
	short?: boolean;
	/** For tools that load a large library: nothing runs until this button is pressed once. Later changes update the result. */
	start?: string;
}

const MAX_FILE = 20 * 1024 * 1024;

/** One box in, one box out, with the result kept up to date while the visitor types. */
export default function LiveText({ sample, inputLabel, outputLabel, placeholder, convert, options, file, copyLabel, saveAs, saveType, mono = false, reuse, children, short = false, start }: LiveTextProps) {
	const [text, setText] = useState(sample);
	const [result, setResult] = useState<LiveResult & { error: string }>({ text: "", error: "" });
	const [fileError, setFileError] = useState("");
	const [name, setName] = useState("");
	const [started, setStarted] = useState(!start);
	const [busy, setBusy] = useState(false);
	const settled = useDeferredValue(text);

	// Another mode brings its own example, but never replaces what the visitor typed.
	const example = useRef(sample);
	useEffect(() => {
		setText((current) => (current === example.current ? sample : current));
		example.current = sample;
	}, [sample]);

	useEffect(() => {
		let live = true;
		if (!started) return;
		if (!settled.trim()) {
			setResult({ text: "", error: "" });
			return;
		}
		const fail = (error: unknown) => {
			if (!live) return;
			setBusy(false);
			setResult({ text: "", error: error instanceof RangeError && /stack|recursion/i.test(error.message) ? "The text is nested too deeply." : error instanceof Error ? error.message : String(error) });
		};
		try {
			const done = convert(settled);
			if (done instanceof Promise) {
				setBusy(true);
				done.then((value) => {
					if (!live) return;
					setBusy(false);
					setResult({ ...value, error: "" });
				}, fail);
			} else setResult({ ...done, error: "" });
		} catch (error) {
			fail(error);
		}
		return () => {
			live = false;
		};
	}, [settled, convert, started]);

	const open = async (chosen: File | undefined) => {
		if (!chosen) return;
		if (chosen.size > MAX_FILE) {
			setFileError(`${chosen.name} is larger than 20 MB.`);
			return;
		}
		try {
			setText(decodeCsv(new Uint8Array(await chosen.arrayBuffer())).text.replace(/^\ufeff/, ""));
			setName(chosen.name.replace(/\.[^.]+$/, ""));
			setFileError("");
		} catch {
			setFileError(`${chosen.name} is not a text file.`);
		}
	};

	const box = cn(short ? "min-h-24" : "min-h-44", mono && "font-mono text-sm");
	const [stem, extension] = [saveAs.replace(/\.[^.]+$/, ""), saveAs.slice(saveAs.lastIndexOf("."))];
	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label={inputLabel} fieldId="live-input">
					<Textarea id="live-input" value={text} onChange={(event) => setText(event.target.value)} spellCheck={!mono} className={box} placeholder={placeholder} />
				</ToolField>
				{file && (text === sample || !text.trim()) && <ToolDropzone title={file.title} subtitle={file.subtitle} accept={file.accept} onFiles={(files) => void open(files[0])} enablePaste={false} />}
				{fileError && <ErrorNote>{fileError}</ErrorNote>}
				<div className="flex flex-wrap items-center gap-2">
					{start && !started && (
						<Button type="button" disabled={!text.trim()} onClick={() => setStarted(true)}>
							{start}
						</Button>
					)}
					<Button type="button" size="sm" variant="ghost" disabled={!text} onClick={() => { setText(""); setName(""); setFileError(""); }}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
			</ToolPanel>
			{options && (
				<ToolPanel>
					<ToolSectionTitle>Options</ToolSectionTitle>
					{options}
				</ToolPanel>
			)}
			<ToolPanel>
				<ResultHeader title={outputLabel}>
					<CopyButton text={result.text} label={copyLabel} variant="default" />
					<SaveButton content={result.text} name={`${name || stem}${extension}`} type={saveType} label={`Download ${extension}`} disabled={!result.text} />
					{reuse && (
						<Button type="button" size="sm" variant="outline" disabled={!result.text} onClick={() => { setText(result.text); reuse.onReuse?.(); }}>
							<ArrowUpDown className="h-4 w-4" aria-hidden="true" /> {reuse.label}
						</Button>
					)}
				</ResultHeader>
				{result.error ? <ErrorNote>{result.error}</ErrorNote> : <Textarea readOnly aria-label={outputLabel} value={result.text} spellCheck={false} className={cn(box, "bg-(--color-background-muted)")} placeholder={busy ? "Working…" : started ? "The result appears here" : `Press "${start}" to see the result`} />}
				{result.notes && <NoteList notes={result.notes} />}
			</ToolPanel>
			{children}
		</ToolShell>
	);
}
