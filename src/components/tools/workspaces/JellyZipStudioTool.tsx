"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, FileText, FolderDown, Loader2, Lock } from "lucide-react";
import { ToolDropzone, ToolField, ToolFileList, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { count, Pick, Problem, saveBlob } from "@/components/tools/workspaces/csv/parts";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { plainSize } from "@/lib/files/same-content";
import { entryProblem, extractBlob, NAME_SETS, openEntry, readZip, type ZipEntry, type ZipListing } from "@/lib/files/zip-read";

const SHOWN = 300;
/** Larger downloads would have to be built in memory. Saving to a folder has no such limit. */
const DOWNLOAD_LIMIT = 2_000_000_000;

type FolderPicker = (options: { mode: "readwrite" }) => Promise<FileSystemDirectoryHandle>;
const folderPicker = () => (typeof window === "undefined" ? undefined : (window as unknown as { showDirectoryPicker?: FolderPicker }).showDirectoryPicker);
const messageOf = (error: unknown) => (error instanceof Error && error.message ? error.message : "The archive could not be read.");
const fileName = (path: string) => path.slice(path.lastIndexOf("/") + 1);

function Extract() {
	const [archive, setArchive] = useState<File | null>(null);
	const [listing, setListing] = useState<ZipListing | null>(null);
	const [nameSet, setNameSet] = useState("cp437");
	const [chosen, setChosen] = useState<Set<number>>(new Set());
	const [filter, setFilter] = useState("");
	const [password, setPassword] = useState("");
	const [busy, setBusy] = useState("");
	const [error, setError] = useState("");
	const [done, setDone] = useState("");
	const [canSaveFolder, setCanSaveFolder] = useState(false);
	const turn = useRef(0);
	useEffect(() => {
		setCanSaveFolder(Boolean(folderPicker()));
		return () => {
			turn.current = -1;
		};
	}, []);

	const files = useMemo(() => (listing?.entries ?? []).flatMap((entry, index) => (entry.folder ? [] : [{ entry, index }])), [listing]);
	const visible = filter.trim() ? files.filter(({ entry }) => entry.path.toLowerCase().includes(filter.trim().toLowerCase())) : files;
	const isLocked = files.some(({ entry }) => entry.encrypted && entry.method !== 99);
	const cleaned = files.filter(({ entry }) => entry.cleaned).length;
	const total = files.reduce((sum, { entry }) => sum + entry.bytes, 0);
	const picked = files.filter(({ index }) => chosen.has(index)).map(({ entry }) => entry);
	const wanted = picked.length ? picked : files.map(({ entry }) => entry);

	const load = async (file: File, set: string) => {
		const mine = ++turn.current;
		setError("");
		setDone("");
		setBusy("Reading the archive");
		try {
			const next = await readZip(file, set);
			if (turn.current !== mine) return;
			setListing(next);
		} catch (cause) {
			if (turn.current !== mine) return;
			setListing(null);
			setError(messageOf(cause));
		} finally {
			if (turn.current === mine) setBusy("");
		}
	};
	const work = async (label: string, action: (alive: () => boolean) => Promise<string>) => {
		const mine = ++turn.current;
		const alive = () => turn.current === mine;
		setError("");
		setDone("");
		setBusy(label);
		try {
			const text = await action(alive);
			if (alive()) setDone(text);
		} catch (cause) {
			if (alive() && !(cause instanceof DOMException && cause.name === "AbortError")) setError(messageOf(cause));
		} finally {
			if (alive()) setBusy("");
		}
	};

	const download = (entry: ZipEntry) =>
		work(`Unpacking ${fileName(entry.path)}`, async () => {
			if (entry.bytes > DOWNLOAD_LIMIT) throw new Error(`"${entry.path}" is ${plainSize(entry.bytes)}, too large for a download from this page.${canSaveFolder ? " Use Save to a folder." : " Open this page in Chrome or Edge on a computer and use Save to a folder."}`);
			saveBlob(await extractBlob(archive as File, entry, password), fileName(entry.path));
			return `${fileName(entry.path)} was handed to your browser's downloads.`;
		});

	const saveToFolder = () =>
		work("Waiting for a folder", async (alive) => {
			const root = await (folderPicker() as FolderPicker).call(window, { mode: "readwrite" });
			const { uniquePaths } = await import("@/lib/files/zip-write");
			const paths = uniquePaths(wanted.map(({ path }) => path));
			const failed: string[] = [];
			for (const [index, entry] of wanted.entries()) {
				if (!alive()) return "";
				setBusy(`Saving ${index + 1} of ${wanted.length}`);
				try {
					const parts = paths[index].split("/");
					let folder = root;
					for (const part of parts.slice(0, -1)) folder = await folder.getDirectoryHandle(part, { create: true });
					const content = await openEntry(archive as File, entry, password);
					const name = parts[parts.length - 1];
					const handle = await folder.getFileHandle(name, { create: true });
					try {
						await content.pipeTo(await handle.createWritable());
					} catch (cause) {
						// Opening the target created an empty file, which would look like a result.
						if ((await handle.getFile()).size === 0) await folder.removeEntry(name).catch(() => {});
						throw cause;
					}
				} catch (cause) {
					// A wrong password fails for every file, so there is no point in going on.
					if (entry.encrypted) throw cause;
					failed.push(messageOf(cause));
				}
			}
			if (failed.length) throw new Error(`${wanted.length - failed.length} of ${wanted.length} files were saved. ${failed.slice(0, 3).join(" ")}${failed.length > 3 ? ` And ${failed.length - 3} more.` : ""}`);
			return `${count(wanted.length, "file")} saved in the folder "${root.name}".`;
		});

	const downloadPicked = () =>
		work("Unpacking", async (alive) => {
			if (wanted.reduce((sum, entry) => sum + entry.bytes, 0) > DOWNLOAD_LIMIT) throw new Error("These files are larger than 2 GB together. Choose fewer files.");
			for (const [index, entry] of wanted.entries()) {
				if (!alive()) return "";
				setBusy(`Unpacking ${index + 1} of ${wanted.length}`);
				saveBlob(await extractBlob(archive as File, entry, password), fileName(entry.path));
				// Browsers drop downloads that are started in the same moment.
				await new Promise((resolve) => setTimeout(resolve, 250));
			}
			return `${count(wanted.length, "file")} handed to your browser's downloads. If only one arrived, allow this page to download several files.`;
		});

	const toggle = (index: number) =>
		setChosen((old) => {
			const next = new Set(old);
			if (!next.delete(index)) next.add(index);
			return next;
		});
	const allVisible = visible.length > 0 && visible.every(({ index }) => chosen.has(index));

	return (
		<>
			<ToolPanel>
				<ToolSectionTitle title="ZIP archive" />
				<ToolDropzone
					title="Drop a ZIP here or click to choose"
					subtitle=".zip, also with a password. The size hardly matters."
					accept=".zip,.jar,.cbz,.epub,.docx,.xlsx,.pptx,.apk,application/zip"
					onFiles={([file]) => {
						setArchive(file);
						setListing(null);
						setChosen(new Set());
						setFilter("");
						setPassword("");
						setNameSet("cp437");
						void load(file, "cp437");
					}}
				/>
				{error && <Problem>{error}</Problem>}
			</ToolPanel>
			<p role="status" className={busy || done ? "flex items-center gap-2 text-sm" : "sr-only"}>
				{busy && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
				{busy ? `${busy}…` : done}
			</p>
			{listing && archive && (
				<ToolPanel>
					<ToolSectionTitle title={<span className="break-all normal-case">{archive.name}</span>} subtitle={files.length ? `${count(files.length, "file")}, ${plainSize(archive.size)} packed and ${plainSize(total)} unpacked` : undefined} />
					{files.length === 0 && <p className="text-sm">This archive holds no files{listing.entries.length ? ", only empty folders" : ""}.</p>}
					{cleaned > 0 && <p className="text-sm">{count(cleaned, "file")} {cleaned === 1 ? "has a path that points" : "have paths that point"} outside the target folder. {cleaned === 1 ? "It is" : "They are"} shown and saved with a corrected path.</p>}
					{listing.oldNames && (
						<Pick
							id="zip-names"
							label="Language of the file names"
							hint="This archive does not say how its names are written. If they look wrong, try another setting."
							value={nameSet}
							options={NAME_SETS}
							onChange={(set) => {
								setNameSet(set);
								void load(archive, set);
							}}
						/>
					)}
					{isLocked && <ToolField label="Password of the archive" type="password" autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} hint="Needed to open the files. The names are readable without it." className="sm:w-80" />}
					{files.length > 0 && (
						<>
							<div className="flex flex-wrap items-center gap-3">
								{canSaveFolder && (
									<Button type="button" size="lg" disabled={Boolean(busy)} onClick={() => void saveToFolder()}>
										<FolderDown className="h-4 w-4" aria-hidden="true" /> Save {picked.length ? count(picked.length, "file") : "all"} to a folder
									</Button>
								)}
								<Button type="button" size="lg" variant={canSaveFolder ? "outline" : "default"} disabled={Boolean(busy)} onClick={() => void downloadPicked()}>
									<Download className="h-4 w-4" aria-hidden="true" /> {wanted.length === 1 ? "Download the file" : `Download ${picked.length || `all ${wanted.length}`} one by one`}
								</Button>
								{busy && (
									<Button type="button" variant="ghost" onClick={() => { turn.current++; setBusy(""); }}>
										Cancel
									</Button>
								)}
							</div>
							{files.length > 12 && <ToolField label="Find a file" type="search" value={filter} onChange={(event) => setFilter(event.target.value)} />}
							<div className="flex min-h-9 items-center gap-3 text-sm">
								<Checkbox
									id="zip-all"
									checked={allVisible}
									onCheckedChange={() =>
										setChosen((old) => {
											const next = new Set(old);
											for (const { index } of visible) allVisible ? next.delete(index) : next.add(index);
											return next;
										})
									}
								/>
								<label htmlFor="zip-all">Select {filter.trim() ? `the ${visible.length} found` : "all"}</label>
							</div>
							<ul aria-label="Files in the archive" className="max-h-[32rem] divide-y divide-(--color-border) overflow-y-auto rounded-(--radius-container) border border-(--color-border)">
								{visible.slice(0, SHOWN).map(({ entry, index }) => (
									<li key={index} className="flex items-center gap-3 px-3 py-2 text-sm">
										<Checkbox id={`zip-${index}`} checked={chosen.has(index)} onCheckedChange={() => toggle(index)} aria-label={`Select ${entry.path}`} />
										{entry.encrypted ? <Lock className="h-4 w-4 shrink-0 text-(--color-text-secondary)" aria-label="Protected with a password" /> : <FileText className="h-4 w-4 shrink-0 text-(--color-text-secondary)" aria-hidden="true" />}
										<span className="min-w-0 flex-1">
											<span className="block break-all">{entry.path}</span>
											<span className="block text-xs text-(--color-text-secondary)">
												{plainSize(entry.bytes)}
												{entry.modified && `, ${entry.modified.toLocaleString()}`}
												{entryProblem(entry) && ", cannot be opened here"}
											</span>
										</span>
										<Button type="button" variant="outline" size="sm" disabled={Boolean(busy)} onClick={() => void download(entry)} aria-label={`Download ${entry.path}`}>
											<Download className="h-3.5 w-3.5" aria-hidden="true" />
											<span className="hidden sm:inline">Download</span>
										</Button>
									</li>
								))}
							</ul>
							{visible.length > SHOWN && <p className="text-xs text-(--color-text-secondary)">Showing {SHOWN} of {visible.length.toLocaleString("en-US")}. Search to see others; the buttons above cover all of them.</p>}
							{visible.length === 0 && <p className="text-sm">No file name contains "{filter.trim()}".</p>}
						</>
					)}
				</ToolPanel>
			)}
		</>
	);
}

function Create() {
	const [files, setFiles] = useState<File[]>([]);
	const [name, setName] = useState("archive.zip");
	const [progress, setProgress] = useState<number | null>(null);
	const [error, setError] = useState("");
	const [done, setDone] = useState("");
	const job = useRef<AbortController | null>(null);
	useEffect(() => () => job.current?.abort(), []);
	const change = (next: File[]) => {
		setFiles(next);
		setDone("");
		setError("");
	};
	const pack = async () => {
		const controller = new AbortController();
		job.current = controller;
		setError("");
		setDone("");
		setProgress(0);
		try {
			const { makeZip, zipName } = await import("@/lib/files/zip-write");
			const blob = await makeZip(files.map((file) => ({ path: file.webkitRelativePath || file.name, file, modified: file.lastModified })), { signal: controller.signal, onProgress: (percent) => !controller.signal.aborted && setProgress(Math.round(percent)) });
			if (controller.signal.aborted) return;
			saveBlob(blob, zipName(name, "archive"));
			setDone(`${zipName(name, "archive")} with ${count(files.length, "file")}, ${plainSize(blob.size)}.`);
		} catch (cause) {
			if (!controller.signal.aborted) setError(messageOf(cause));
		} finally {
			setProgress(null);
		}
	};
	return (
		<ToolPanel>
			<ToolSectionTitle title="Files to pack" />
			<ToolDropzone title="Drop files or a folder here" subtitle="Folders keep their structure" directory onFiles={(next) => change([...files, ...next])} />
			<ToolFileList files={files} onChange={change} disabled={progress !== null} />
			{files.length > 0 && (
				<div className="flex flex-wrap items-end gap-3">
					<ToolField label="Name of the ZIP" value={name} onChange={(event) => setName(event.target.value)} className="w-full sm:w-72" />
					<Button type="button" size="lg" disabled={progress !== null} onClick={() => void pack()}>
						{progress === null ? <Download className="h-4 w-4" aria-hidden="true" /> : <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
						{progress === null ? "Create ZIP" : `Packing, ${progress}%`}
					</Button>
					{progress !== null && <Button type="button" variant="outline" onClick={() => job.current?.abort()}>Cancel</Button>}
				</div>
			)}
			<p role="status" className="text-sm">{done}</p>
			{error && <Problem>{error}</Problem>}
		</ToolPanel>
	);
}

export default function JellyZipStudioTool() {
	const [tab, setTab] = useState("extract");
	return (
		<ToolShell>
			<ToolModeTabs ariaLabel="What to do" value={tab} onChange={setTab} tabs={[{ value: "extract", label: "Open a ZIP" }, { value: "create", label: "Create a ZIP" }]} />
			{tab === "extract" ? <Extract /> : <Create />}
		</ToolShell>
	);
}
