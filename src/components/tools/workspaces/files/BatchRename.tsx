"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { ToolDropzone, ToolField, ToolFileList, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { count, Pick, Problem, saveBlob, TablePreview, Toggle } from "@/components/tools/workspaces/csv/parts";
import { Button } from "@/components/ui/button";
import { DEFAULT_RULES, type RenameRules, renameAll, rulesProblem } from "@/lib/files/batch-rename";

/** Shown until files are chosen, so that the settings can be tried at once. */
const EXAMPLE = ["IMG_2041.JPG", "IMG_2042.JPG", "IMG_2043 (1).JPG", "Harbour at night.png"];

export default function BatchRename() {
	const [files, setFiles] = useState<File[]>([]);
	const [rules, setRules] = useState<RenameRules>({ ...DEFAULT_RULES, name: "holiday", numbers: "end" });
	const [start, setStart] = useState("1");
	const [digits, setDigits] = useState("3");
	const [progress, setProgress] = useState<number | null>(null);
	const [error, setError] = useState("");
	const [done, setDone] = useState("");
	const job = useRef<AbortController | null>(null);
	useEffect(() => () => job.current?.abort(), []);

	const stop = () => {
		job.current?.abort();
		setProgress(null);
		setError("");
		setDone("");
	};
	const set = <Key extends keyof RenameRules>(key: Key, value: RenameRules[Key]) => {
		stop();
		setRules((old) => ({ ...old, [key]: value }));
	};
	const example = files.length === 0;
	const full = useMemo(() => ({ ...rules, start: start.trim() ? Number(start) : Number.NaN, digits: digits.trim() ? Number(digits) : Number.NaN }), [rules, start, digits]);
	const problem = rulesProblem(full);
	const renamed = useMemo(() => (problem ? [] : renameAll(example ? EXAMPLE : files.map((file) => file.name), full)), [problem, example, files, full]);
	const changed = renamed.filter(({ from, to }) => from !== to).length;
	const notes = renamed.filter(({ note }) => note).length;

	const save = async () => {
		stop();
		const controller = new AbortController();
		job.current = controller;
		setProgress(0);
		try {
			const { makeZip } = await import("@/lib/files/zip-write");
			const blob = await makeZip(files.map((file, index) => ({ path: renamed[index].to, file, modified: file.lastModified })), { signal: controller.signal, onProgress: (percent) => !controller.signal.aborted && setProgress(Math.round(percent)) });
			if (controller.signal.aborted) return;
			saveBlob(blob, "renamed-files.zip");
			setDone(`renamed-files.zip holds ${count(files.length, "renamed copy", "renamed copies")}. Your original files keep their old names.`);
		} catch (cause) {
			if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "The ZIP could not be made.");
		} finally {
			if (!controller.signal.aborted) setProgress(null);
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="Files" subtitle="They are numbered in the order of this list." />
				<ToolDropzone
					title="Drop files here or click to choose"
					subtitle="Any type, from one folder or several"
					directory
					enablePaste={false}
					onFiles={(next) => {
						stop();
						setFiles((old) => [...old, ...next]);
					}}
				/>
				<ToolFileList
					files={files}
					ordered
					disabled={progress !== null}
					onChange={(next) => {
						stop();
						setFiles(next);
					}}
				/>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="New names" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="New name" hint="Leave it empty to keep the old names and only change parts of them." value={rules.name} onChange={(event) => set("name", event.target.value)} className="sm:col-span-2" />
					<ToolField label="Find" placeholder="IMG_" value={rules.find} onChange={(event) => set("find", event.target.value)} />
					<ToolField label="Replace with" value={rules.replace} onChange={(event) => set("replace", event.target.value)} />
					<ToolField label="Add before" value={rules.before} onChange={(event) => set("before", event.target.value)} />
					<ToolField label="Add after" value={rules.after} onChange={(event) => set("after", event.target.value)} />
					<Pick id="rename-numbers" label="Numbers" value={rules.numbers} options={[["end", "At the end"], ["start", "At the start"], ["none", "No numbers"]]} onChange={(value) => set("numbers", value as RenameRules["numbers"])} />
					<div className="grid grid-cols-2 gap-4">
						<ToolField label="Start at" type="number" min="0" step="1" inputMode="numeric" disabled={rules.numbers === "none"} value={start} onChange={(event) => { stop(); setStart(event.target.value); }} />
						<ToolField label="Digits" type="number" min="1" max="12" step="1" inputMode="numeric" disabled={rules.numbers === "none"} value={digits} onChange={(event) => { stop(); setDigits(event.target.value); }} />
					</div>
					<Pick id="rename-letters" label="Letters" value={rules.letters} options={[["keep", "Keep as they are"], ["lower", "all small"], ["upper", "ALL CAPITALS"]]} onChange={(value) => set("letters", value as RenameRules["letters"])} />
					<Pick id="rename-spaces" label="Spaces" value={rules.spaces} options={[["keep", "Keep"], ["hyphen", "Change to -"], ["underscore", "Change to _"], ["remove", "Remove"]]} onChange={(value) => set("spaces", value as RenameRules["spaces"])} />
				</div>
				<Toggle id="rename-ending" label="Write endings in small letters (.JPG to .jpg)" checked={rules.lowerEnding} onChange={(on) => set("lowerEnding", on)} />
				{problem && <Problem>{problem}</Problem>}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title={example ? "Preview with example files" : "Preview"} />
				<p role="status" className="text-sm text-(--color-text-primary)">
					{problem ? "" : `${count(changed, "name changes", "names change")} out of ${renamed.length}.${notes ? ` ${count(notes, "name")} had to be adjusted, see the last column.` : ""}`}
				</p>
				<TablePreview caption="Old and new names" labels={notes ? ["Old name", "New name", "Adjusted because"] : ["Old name", "New name"]} rows={renamed.map(({ from, to, note }) => [from, to, note])} empty="Fix the setting above to see the names." />
				<div className="flex flex-wrap items-center gap-3">
					<Button type="button" size="lg" disabled={example || Boolean(problem) || progress !== null} onClick={() => void save()}>
						{progress === null ? <Download className="h-4 w-4" aria-hidden="true" /> : <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
						{progress === null ? "Download renamed copies (ZIP)" : `Packing, ${progress}%`}
					</Button>
					{progress !== null && <Button type="button" variant="outline" onClick={stop}>Cancel</Button>}
				</div>
				<p className="text-sm text-(--color-text-secondary)">A web page cannot rename files on your device. You get copies with the new names in one ZIP, and the originals stay as they are.</p>
				<p role="status" className="text-sm text-(--color-text-primary)">{done}</p>
				{error && <Problem>{error}</Problem>}
			</ToolPanel>
		</ToolShell>
	);
}
