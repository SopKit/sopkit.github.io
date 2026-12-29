"use client";

import { type DragEvent, useEffect, useMemo, useRef, useState } from "react";
import { Files, FolderOpen } from "lucide-react";
import { ToolDropzone, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { count, Problem, SaveTable, TablePreview } from "@/components/tools/workspaces/csv/parts";
import { Button } from "@/components/ui/button";
import { extensionOf, type FolderFile, type Group, readDropped, showSize, summarise } from "@/lib/files/folder";

const day = (iso: string) => Date.parse(iso);
/** Shown until a folder is chosen, so that the page explains itself. */
const EXAMPLE: FolderFile[] = [
	{ path: "holiday/video/harbour.mp4", bytes: 184_320_000, modified: day("2026-07-02T16:20:00") },
	{ path: "holiday/video/market.mp4", bytes: 96_400_000, modified: day("2026-07-03T10:05:00") },
	{ path: "holiday/photos/IMG_0412.JPG", bytes: 4_812_300, modified: day("2026-07-02T09:14:00") },
	{ path: "holiday/photos/IMG_0413.JPG", bytes: 5_120_900, modified: day("2026-07-02T09:15:00") },
	{ path: "holiday/photos/map.png", bytes: 840_200, modified: day("2026-06-28T19:40:00") },
	{ path: "holiday/tickets.pdf", bytes: 212_600, modified: day("2026-06-20T08:00:00") },
	{ path: "holiday/README", bytes: 640, modified: day("2026-06-20T08:02:00") },
];

const CSV = { delimiter: ",", newline: "\r\n", bom: true } as const;
const share = (part: number, whole: number) => (whole === 0 ? "0.0%" : `${((part / whole) * 100).toFixed(1)}%`);
/** Local time in a form that sorts. */
const stamp = (ms: number) => {
	const date = new Date(ms);
	return new Date(ms - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16).replace("T", " ");
};

export default function FolderOverview() {
	const [content, setContent] = useState<{ files: FolderFile[]; folders: string[]; unread: number; example: boolean }>({ files: EXAMPLE, folders: [], unread: 0, example: true });
	const [reading, setReading] = useState<number | null>(null);
	const [problem, setProblem] = useState("");
	const [view, setView] = useState("types");
	const zone = useRef<HTMLDivElement>(null);
	const turn = useRef(0);
	const dropped = useRef(false);

	useEffect(
		() => () => {
			turn.current = -1;
		},
		[],
	);

	/** Sets what the picker of the box chooses. React has no prop for this attribute: with it, a folder with everything in it. */
	const picker = (folders: boolean) => {
		const input = zone.current?.querySelector<HTMLInputElement>("input[type=file]");
		input?.toggleAttribute("webkitdirectory", folders);
		return input;
	};

	const show = (files: FolderFile[], folders: string[], unread: number) => {
		if (files.length === 0 && folders.length === 0) setProblem("No files came through. The folder may be empty, or this browser cannot choose folders.");
		else setContent({ files, folders, unread, example: false });
	};
	const loose = content.folders.length === 0 && !content.files.some((file) => file.path.includes("/"));

	const onDrop = (event: DragEvent) => {
		const entries = Array.from(event.dataTransfer.items).flatMap((item) => item.webkitGetAsEntry?.() ?? []);
		if (entries.length === 0) return;
		// The zone also reports the drop itself, but only with a stand-in for the folder.
		dropped.current = true;
		const mine = ++turn.current;
		setProblem("");
		setReading(0);
		readDropped(entries, (n) => turn.current === mine && setReading(n), () => turn.current !== mine).then(({ files, folders, unread }) => {
			if (turn.current !== mine) return;
			setReading(null);
			show(files, folders, unread);
		});
	};

	const onFiles = (files: File[]) => {
		if (dropped.current) {
			dropped.current = false;
			return;
		}
		turn.current++;
		setReading(null);
		setProblem("");
		show(files.map((file) => ({ path: file.webkitRelativePath || file.name, bytes: file.size, modified: file.lastModified })), [], 0);
	};

	const summary = useMemo(() => summarise(content.files, content.folders), [content]);
	const groupRows = (groups: Group[], sized: boolean) => groups.map((g) => [g.name, sized ? g.files.toLocaleString("en-US") : String(g.files), sized ? showSize(g.bytes) : String(g.bytes), share(g.bytes, summary.bytes)]);
	const listed = [["Path", "Type", "Bytes", "Modified"], ...summary.largest.map((f) => [f.path, extensionOf(f.path), String(f.bytes), stamp(f.modified)])];
	const views = {
		types: { caption: "Files by type", labels: ["Type", "Files", "Size", "Share of size"], rows: groupRows(summary.types, true), all: () => [["Type", "Files", "Bytes", "Share of size"], ...groupRows(summary.types, false)], name: "types" },
		children: { caption: "Size of each subfolder", labels: ["Subfolder", "Files", "Size", "Share of size"], rows: groupRows(summary.children, true), all: () => [["Subfolder", "Files", "Bytes", "Share of size"], ...groupRows(summary.children, false)], name: "subfolders" },
		files: { caption: "All files, largest first", labels: ["Size", "Path", "Modified"], rows: summary.largest.map((f) => [showSize(f.bytes), f.path, stamp(f.modified)]), all: () => listed, name: "files" },
	};
	const current = views[view as keyof typeof views] ?? views.types;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<FolderOpen className="h-4 w-4" aria-hidden="true" />} title="Folder" />
				<div
					ref={zone}
					onDropCapture={onDrop}
					onKeyDownCapture={() => picker(true)}
					onClickCapture={(event) => {
						// The click that opens the picker itself also comes through here.
						if (!(event.target instanceof HTMLInputElement)) picker(true);
					}}
				>
					<ToolDropzone title="Choose a folder or drop it here" subtitle="All subfolders are included" multiple enablePaste={false} onFiles={onFiles} icon={<FolderOpen aria-hidden="true" className="h-7 w-7 text-(--color-text-primary)" />} className="p-4 md:p-6" />
				</div>
				<Button type="button" variant="outline" size="sm" onClick={() => picker(false)?.click()}>
					<Files className="h-4 w-4" aria-hidden="true" /> Choose single files
				</Button>
				<p className="text-sm text-(--color-text-secondary)">Your browser may ask whether to upload the files. That is its wording for letting this page read the folder: names, sizes and dates are listed here and nothing is sent.</p>
				{reading !== null && <p role="status" className="text-sm text-(--color-text-primary)">Reading the folder{reading > 0 ? `, ${count(reading, "file")} so far` : ""}…</p>}
				{problem && <Problem>{problem}</Problem>}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title={content.example ? "Example folder" : "Overview"} subtitle={content.example ? "Choose a folder above to see your own files." : undefined} />
				<div aria-live="polite" className="space-y-1.5 text-sm text-(--color-text-primary)">
					<p className="break-words">
						<strong>{loose && summary.files > 1 ? "Chosen files" : summary.name}</strong>: {count(summary.files, "file")}{!loose && ` in ${count(summary.folders, "subfolder")}`}, {showSize(summary.bytes)} ({count(summary.bytes, "byte")}).
						{summary.empty > 0 && ` ${count(summary.empty, "file")} ${summary.empty === 1 ? "is" : "are"} empty.`}
					</p>
					{content.unread > 0 && <p>{count(content.unread, "item")} could not be read, usually because of missing permissions, and {content.unread === 1 ? "is" : "are"} not counted.</p>}
				</div>
				<ToolModeTabs ariaLabel="How to list the files" value={view} onChange={setView} tabs={[{ value: "types", label: "By type" }, { value: "children", label: "By subfolder" }, { value: "files", label: "Largest files" }]} />
				<TablePreview caption={current.caption} labels={current.labels} rows={current.rows} empty="This folder holds no files." />
				<SaveTable key={view} rows={current.all} style={CSV} name={`${summary.name.replace(/[^\p{L}\p{N}._-]+/gu, "-") || "folder"}-${current.name}`} disabled={current.rows.length === 0} />
			</ToolPanel>
		</ToolShell>
	);
}
