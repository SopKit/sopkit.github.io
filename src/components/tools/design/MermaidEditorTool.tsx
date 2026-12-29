"use client";

import { Minus, Plus } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CopyButton, ErrorNote, NoteList, SaveButton, saveFile, SelectField } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { packText, unpackText } from "@/lib/dev/pack-text";
import { EXAMPLES, explainError, prepareMermaid, withBackground } from "@/lib/diagram/mermaid";
import { toPng } from "@/lib/diagram/png";
import { DiagramRenderer, type Drawing } from "@/lib/diagram/renderer";

const THEMES = [
	{ value: "default", label: "Default" },
	{ value: "neutral", label: "Neutral (grey)" },
	{ value: "forest", label: "Forest" },
	{ value: "dark", label: "Dark" },
];
const GROUNDS = [
	{ value: "white", label: "White" },
	{ value: "none", label: "Transparent" },
];
const SCALES = ["1", "2", "3", "4"].map((value) => ({ value, label: `${value}×` }));
const ZOOMS = [0.5, 0.75, 1, 1.5, 2, 3, 4];
const LIMIT = 25_000;
const STORE = "sopkit-mermaid";

export default function MermaidEditorTool() {
	const [code, setCode] = useState(EXAMPLES[0].code);
	const [theme, setTheme] = useState("default");
	const [ground, setGround] = useState("white");
	const [scale, setScale] = useState("2");
	const [zoom, setZoom] = useState<number | null>(null);
	const [drawing, setDrawing] = useState<Drawing | null>(null);
	const [state, setState] = useState<"idle" | "loading" | "drawing" | "done">("idle");
	const [problem, setProblem] = useState<{ text: string; line: number | null } | null>(null);
	const [exportProblem, setExportProblem] = useState("");
	const [notes, setNotes] = useState<string[]>([]);
	const [started, setStarted] = useState(false);
	const [link, setLink] = useState("");

	const renderer = useRef<DiagramRenderer | null>(null);
	const run = useRef(0);
	const editor = useRef<HTMLTextAreaElement>(null);

	useEffect(() => {
		const packed = window.location.hash.match(/^#code=([\w-]+)$/)?.[1];
		try {
			if (packed) setCode(unpackText(packed));
			else setCode(localStorage.getItem(STORE) || EXAMPLES[0].code);
		} catch {
			// A damaged link or blocked storage: the example stays.
		}
		return () => {
			run.current += 1;
			renderer.current?.close();
			renderer.current = null;
		};
	}, []);

	const draw = useCallback(async (text: string, look: string) => {
		run.current += 1;
		const mine = run.current;
		if (!text.trim()) {
			setDrawing(null);
			setProblem(null);
			setNotes([]);
			setState("done");
			return;
		}
		const { source, notes: left } = prepareMermaid(text);
		setState((current) => (renderer.current && current !== "idle" ? "drawing" : "loading"));
		renderer.current ??= new DiagramRenderer();
		try {
			const next = await renderer.current.draw(source, look);
			if (mine !== run.current) return;
			setDrawing(next);
			setProblem(null);
		} catch (error) {
			if (mine !== run.current) return;
			setProblem(explainError(error instanceof Error ? error.message : String(error), source));
		}
		setNotes(left);
		setState("done");
	}, []);

	// Mermaid is a large download, so it is fetched when the visitor starts to work and not with the page.
	useEffect(() => {
		if (!started) return;
		const timer = setTimeout(() => {
			void draw(code, theme);
			try {
				localStorage.setItem(STORE, code);
			} catch {
				// Private windows may refuse to store.
			}
		}, 350);
		return () => clearTimeout(timer);
	}, [started, code, theme, draw]);

	const change = (text: string) => {
		setCode(text.slice(0, LIMIT));
		setStarted(true);
		setLink("");
	};

	const openFile = async ([file]: File[]) => {
		if (!file) return;
		const text = await file.text();
		// A Markdown file is opened at its first mermaid block.
		change(/```mermaid\s*\n([\s\S]*?)```/.exec(text)?.[1].trimEnd() ?? text);
	};

	const goToLine = (line: number) => {
		const field = editor.current ?? (document.getElementById("mermaid-code") as HTMLTextAreaElement | null);
		if (!field) return;
		const lines = code.split("\n");
		const from = lines.slice(0, line - 1).join("\n").length + (line > 1 ? 1 : 0);
		field.focus();
		field.setSelectionRange(from, from + lines[line - 1].length);
	};

	const markup = drawing ? (ground === "white" && theme !== "dark" ? withBackground(drawing.markup, "#ffffff") : drawing.markup) : "";
	const kind = EXAMPLES.find((example) => example.code === code)?.name ?? "";
	const step = (direction: 1 | -1) => {
		const from = zoom ?? 1;
		const next = direction > 0 ? ZOOMS.find((value) => value > from) : [...ZOOMS].reverse().find((value) => value < from);
		if (next) setZoom(next);
	};

	return (
		<>
			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<ToolPanel>
					<SelectField
						label="Start from an example"
						value={kind}
						onChange={(value) => {
							const example = EXAMPLES.find((entry) => entry.name === value);
							if (example) change(example.code);
						}}
						options={[{ value: "", label: "Your own code" }, ...EXAMPLES.map(({ name }) => ({ value: name, label: name }))]}
					/>
					<ToolField label="Mermaid code" fieldId="mermaid-code" hint={code.length >= LIMIT ? "The limit of 25,000 characters is reached." : undefined}>
						<Textarea id="mermaid-code" value={code} rows={15} spellCheck={false} autoCapitalize="off" onFocus={() => setStarted(true)} onChange={(event) => change(event.target.value)} className="font-mono text-sm" />
					</ToolField>
					{problem && (
						<div className="space-y-2">
							<ErrorNote>{problem.text}</ErrorNote>
							{problem.line !== null && (
								<Button type="button" size="sm" variant="outline" onClick={() => goToLine(problem.line as number)}>
									Go to line {problem.line}
								</Button>
							)}
						</div>
					)}
					<NoteList notes={notes} />
				</ToolPanel>

				<ToolPanel>
					<div className="grid grid-cols-2 gap-3">
						<SelectField label="Theme" value={theme} onChange={(value) => { setTheme(value); setStarted(true); }} options={THEMES} />
						<SelectField label="Background" value={theme === "dark" ? "none" : ground} onChange={setGround} options={theme === "dark" ? [{ value: "none", label: "Dark" }] : GROUNDS} />
					</div>
					<div className="flex flex-wrap items-center gap-2">
						<Button type="button" size="sm" variant="outline" aria-label="Zoom out" disabled={!drawing || zoom === ZOOMS[0]} onClick={() => step(-1)}>
							<Minus className="h-4 w-4" aria-hidden="true" />
						</Button>
						<span className="min-w-12 text-center text-sm tabular-nums text-(--color-text-primary)" aria-live="polite">
							{zoom === null ? "Fit" : `${zoom * 100}%`}
						</span>
						<Button type="button" size="sm" variant="outline" aria-label="Zoom in" disabled={!drawing || zoom === ZOOMS[ZOOMS.length - 1]} onClick={() => step(1)}>
							<Plus className="h-4 w-4" aria-hidden="true" />
						</Button>
						<Button type="button" size="sm" variant="outline" disabled={!drawing || zoom === null} onClick={() => setZoom(null)}>
							Fit
						</Button>
						<span role="status" className="text-sm text-(--color-text-secondary)">
							{state === "loading" ? "Loading Mermaid…" : state === "drawing" ? "Drawing…" : problem && drawing ? "Showing the last diagram that worked" : ""}
						</span>
					</div>
					<section aria-label="Diagram" tabIndex={0} className={`h-96 overflow-auto rounded-(--radius-container) border border-(--color-border) p-3 focus-visible:outline-2 focus-visible:outline-(--color-accent) ${theme === "dark" ? "" : "bg-white"} ${zoom === null ? "flex items-center justify-center" : ""}`} style={theme === "dark" ? { backgroundColor: "#1f2020" } : undefined}>
						{drawing ? (
							// eslint-disable-next-line @next/next/no-img-element
							<img
								src={`data:image/svg+xml,${encodeURIComponent(markup)}`}
								alt={`Diagram drawn from the code${kind ? `: ${kind}` : ""}`}
								className={`${zoom === null ? "max-h-full max-w-full" : "max-w-none"} ${problem ? "opacity-50" : ""}`}
								style={zoom === null ? undefined : { width: drawing.width * zoom, height: drawing.height * zoom }}
							/>
						) : state === "loading" || state === "drawing" ? null : (
							<Button type="button" onClick={() => { setStarted(true); void draw(code, theme); }}>
								Draw the diagram
							</Button>
						)}
					</section>
					<div className="flex flex-wrap items-end gap-2">
						<SaveButton content={markup} name="diagram.svg" type="image/svg+xml" label="Download SVG" disabled={!markup} />
						<Button
							type="button"
							size="sm"
							variant="outline"
							disabled={!drawing}
							onClick={() => {
								if (!drawing) return;
								setExportProblem("");
								const times = Number(scale);
								toPng(markup, drawing.width * times, drawing.height * times).then((blob) => saveFile(blob, "diagram.png", "image/png"), (error) => setExportProblem(error instanceof Error ? error.message : String(error)));
							}}
						>
							Download PNG
						</Button>
						<SelectField label="PNG size" value={scale} onChange={setScale} options={SCALES} className="w-24" />
						{drawing && (
							<span className="pb-3 text-xs text-(--color-text-secondary)">
								{drawing.width * Number(scale)} × {drawing.height * Number(scale)} px
							</span>
						)}
					</div>
					{exportProblem && <ErrorNote>{exportProblem}</ErrorNote>}
				</ToolPanel>
			</div>

			<ToolPanel>
				<div className="flex flex-wrap items-center gap-2">
					<CopyButton text={code} label="Copy code" />
					<CopyButton text={`\`\`\`mermaid\n${code}\n\`\`\``} label="Copy for Markdown" />
					<SaveButton content={code} name="diagram.mmd" label="Download .mmd" />
					<Button type="button" size="sm" variant="outline" onClick={() => setLink(`${window.location.origin}${window.location.pathname}#code=${packText(code)}`)}>
						Make a link
					</Button>
				</div>
				{link && (
					<div className="flex items-center gap-2">
						<input readOnly aria-label="Link to this diagram" value={link} onFocus={(event) => event.target.select()} className="h-11 w-full min-w-0 rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base text-(--color-text-primary) sm:text-sm" />
						<CopyButton text={link} label="Copy link" />
					</div>
				)}
				<ToolDropzone title="Open a .mmd or Markdown file" subtitle="From Markdown, the first mermaid block is taken" accept=".mmd,.mermaid,.md,.txt,text/plain,text/markdown" className="p-5" onFiles={(files) => void openFile(files)} />
			</ToolPanel>
		</>
	);
}
