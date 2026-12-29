"use client";

/** Shared pieces of the map data tools: a file or pasted text in, a text result out. */
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { Check, Copy, Download, FileText, MapPin, X } from "lucide-react";
import { DS, ToolDropzone, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { saveBlob } from "@/components/tools/workspaces/csv/parts";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const MAX_BYTES = 100_000_000;

export interface TextInput {
	/** What to convert: the file if there is one, otherwise the pasted text. */
	source: string;
	name: string;
	typed: string;
	setTyped: (text: string) => void;
	file: string;
	problem: string;
	open: (file: File) => void;
	close: () => void;
}

export function useTextInput(example: string, name: string, decode: (bytes: Uint8Array) => string): TextInput {
	const [typed, setTyped] = useState(example);
	const [file, setFile] = useState<{ name: string; text: string } | null>(null);
	const [problem, setProblem] = useState("");
	const latest = useRef(0);
	const deferred = useDeferredValue(typed);
	useEffect(
		() => () => {
			latest.current = -1;
		},
		[],
	);
	return {
		source: file ? file.text : deferred,
		name: file ? file.name.replace(/\.[^.]+$/, "") || name : name,
		typed,
		setTyped,
		file: file?.name ?? "",
		problem,
		open: async (chosen) => {
			const turn = ++latest.current;
			setProblem("");
			try {
				if (chosen.size > MAX_BYTES) throw new Error(`${chosen.name} is larger than 100 MB, the limit of this tool.`);
				const text = decode(new Uint8Array(await chosen.arrayBuffer()));
				if (latest.current === turn) setFile({ name: chosen.name, text });
			} catch (error) {
				if (latest.current === turn) setProblem(error instanceof Error && error.message ? error.message : `${chosen.name} could not be read.`);
			}
		},
		close: () => {
			latest.current++;
			setFile(null);
			setProblem("");
		},
	};
}

interface TextInputPanelProps {
	input: TextInput;
	id: string;
	title: string;
	pick: string;
	subtitle: string;
	accept: string;
	label: string;
}

export function TextInputPanel({ input, id, title, pick, subtitle, accept, label }: TextInputPanelProps) {
	return (
		<ToolPanel>
			<ToolSectionTitle icon={<MapPin className="h-4 w-4" aria-hidden="true" />} title={title} />
			{input.file ? (
				<div className="flex items-center justify-between gap-3">
					<p className="flex min-w-0 items-center gap-2 text-sm text-(--color-text-primary)">
						<FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
						<span className="min-w-0 break-words">{input.file}</span>
					</p>
					<Button type="button" variant="outline" size="sm" onClick={input.close}>
						<X aria-hidden="true" className="h-4 w-4" /> Remove file
					</Button>
				</div>
			) : (
				<>
					<ToolDropzone title={pick} subtitle={subtitle} accept={accept} onFiles={(files) => input.open(files[0])} className="p-4 md:p-6" />
					<div className="space-y-1.5">
						<Label htmlFor={id}>{label}</Label>
						<Textarea id={id} value={input.typed} onChange={(event) => input.setTyped(event.target.value)} rows={8} spellCheck={false} className="font-mono text-sm" />
					</div>
				</>
			)}
			{input.problem && <p role="alert" className="text-sm text-(--color-text-error)">{input.problem}</p>}
		</ToolPanel>
	);
}

const SHOWN = 20_000;

export function TextResult({ text, fileName, type, label }: { text: string; fileName: string; type: string; label: string }) {
	const [message, setMessage] = useState("");
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	useEffect(() => () => clearTimeout(timer.current), []);
	const say = (value: string) => {
		setMessage(value);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setMessage(""), 4000);
	};
	return (
		<div className="space-y-3">
			<pre role="region" aria-label={label} tabIndex={0} className={cn("max-h-80 overflow-auto whitespace-pre-wrap break-words border border-(--color-border) bg-(--color-background-muted) p-3 font-mono text-xs text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent)", DS.radius.lg)}>
				{text.slice(0, SHOWN)}
			</pre>
			{text.length > SHOWN && <p className="text-xs text-(--color-text-secondary)">Showing the beginning only. Copy and Download include everything.</p>}
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
				<Button type="button" className="w-full sm:w-auto" onClick={() => saveBlob(new Blob([text], { type }), fileName)}>
					<Download aria-hidden="true" className="h-4 w-4" /> Download
				</Button>
				<Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => navigator.clipboard.writeText(text).then(() => say("Copied"), () => say("The browser did not allow copying. Use Download instead."))}>
					{message === "Copied" ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />} Copy
				</Button>
				<p role="status" className="text-sm text-(--color-text-secondary)">{message}</p>
			</div>
		</div>
	);
}
