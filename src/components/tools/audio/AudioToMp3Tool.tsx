"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Download, FolderArchive, Loader2, Music, Trash2, X } from "lucide-react";
import { DS, ToolDropzone, ToolField, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { trackToolAction } from "@/lib/analytics";
import type { Mp3Result } from "@/lib/audio/mp3";
import { cn } from "@/lib/utils";
import { pageHref } from "@/seo/canonical";

type Row = {
	id: number;
	file: File;
	state: "ready" | "working" | "done" | "failed";
	share: number;
	error?: string;
	result?: Mp3Result & { url: string; name: string };
};

const BITRATES = [
	{ value: 320, label: "320 kbps (highest)" },
	{ value: 256, label: "256 kbps" },
	{ value: 192, label: "192 kbps (music)" },
	{ value: 128, label: "128 kbps (smaller)" },
	{ value: 96, label: "96 kbps" },
	{ value: 64, label: "64 kbps (speech, mono)" },
];

const SELECT = "flex h-11 w-full border border-(--color-border) bg-(--color-background-body) px-3 text-sm text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent) disabled:opacity-60";

function size(bytes: number): string {
	if (bytes < 1024) return `${bytes} bytes`;
	return bytes < 1048576 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
}

function length(seconds: number): string {
	if (seconds < 60) return `${seconds.toFixed(1)} s`;
	const whole = Math.round(seconds);
	const parts = [Math.floor(whole / 3600), Math.floor(whole / 60) % 60, whole % 60];
	return (parts[0] ? parts : parts.slice(1)).map((part, index) => (index ? String(part).padStart(2, "0") : part)).join(":");
}

function save(url: string, name: string) {
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.append(link);
	link.click();
	link.remove();
}

/** Two files called talk.mp4 and talk.wav would both become talk.mp3. */
function mp3Name(file: File, taken: string[]): string {
	const base = file.name.replace(/\.[^.]+$/, "") || "audio";
	let name = `${base}.mp3`;
	for (let copy = 2; taken.includes(name); copy++) name = `${base} (${copy}).mp3`;
	return name;
}

export default function AudioToMp3Tool() {
	const [rows, setRows] = useState<Row[]>([]);
	const [bitrate, setBitrate] = useState(192);
	const [mono, setMono] = useState(false);
	const [rate, setRate] = useState(0);
	const [working, setWorking] = useState(false);
	const [message, setMessage] = useState("");
	const [problem, setProblem] = useState("");
	const nextId = useRef(0);
	const job = useRef<AbortController | null>(null);
	const urls = useRef(new Set<string>());

	const forget = useCallback((url?: string) => {
		if (!url) return;
		URL.revokeObjectURL(url);
		urls.current.delete(url);
	}, []);

	useEffect(() => {
		const kept = urls.current;
		return () => {
			job.current?.abort();
			for (const url of kept) URL.revokeObjectURL(url);
			kept.clear();
		};
	}, []);

	const update = (id: number, change: Partial<Row>) => setRows((all) => all.map((row) => (row.id === id ? { ...row, ...change } : row)));

	const add = (files: File[]) => {
		setProblem("");
		setMessage("");
		setRows((all) => [...all, ...files.map((file) => ({ id: nextId.current++, file, state: "ready" as const, share: 0 }))]);
	};

	const remove = (row: Row) => {
		forget(row.result?.url);
		setRows((all) => all.filter((item) => item.id !== row.id));
	};

	const convert = async () => {
		if (!rows.length) {
			setProblem("Choose a video or audio file first.");
			return;
		}
		const control = new AbortController();
		job.current = control;
		setWorking(true);
		setProblem("");
		setMessage("");
		trackToolAction("audio-to-mp3", "start");
		const names: string[] = [];
		let done = 0;
		for (const row of rows) forget(row.result?.url);
		setRows((all) => all.map((row) => ({ ...row, state: "ready", share: 0, error: undefined, result: undefined })));
		try {
			const { convertToMp3 } = await import("@/lib/audio/mp3");
			for (const { id, file } of rows) {
				update(id, { state: "working" });
				let shown = 0;
				try {
					const result = await convertToMp3(file, { rate, bitrate, mono }, control.signal, (share) => {
						if (share - shown < 0.01 && share < 1) return;
						shown = share;
						update(id, { share });
					});
					if (control.signal.aborted) break;
					const url = URL.createObjectURL(result.blob);
					urls.current.add(url);
					const name = mp3Name(file, names);
					names.push(name);
					update(id, { state: "done", share: 1, result: { ...result, url, name } });
					done++;
				} catch (error) {
					if (control.signal.aborted) break;
					update(id, { state: "failed", error: error instanceof Error ? error.message : String(error) });
				}
			}
			if (control.signal.aborted) {
				setRows((all) => all.map((row) => (row.state === "working" ? { ...row, state: "ready", share: 0 } : row)));
				setMessage("Cancelled.");
			} else {
				setMessage(`${done} of ${rows.length} ${rows.length === 1 ? "file" : "files"} converted to MP3.`);
				trackToolAction("audio-to-mp3", done ? "complete" : "error");
			}
		} catch (error) {
			setProblem(error instanceof Error ? error.message : "The converter could not be loaded. Reload the page and try again.");
		} finally {
			setWorking(false);
		}
	};

	const saveAll = async () => {
		const Zip = (await import("jszip")).default;
		const zip = new Zip();
		for (const { result } of rows) if (result) zip.file(result.name, result.blob);
		const url = URL.createObjectURL(await zip.generateAsync({ type: "blob" }));
		save(url, "mp3-files.zip");
		setTimeout(() => URL.revokeObjectURL(url), 60_000);
		trackToolAction("audio-to-mp3", "download", { format: "zip" });
	};

	const finished = rows.filter((row) => row.result);

	return (
		<>
			<ToolPanel>
				<ToolSectionTitle icon={<Music className="h-4 w-4" aria-hidden="true" />} title="Video or audio files" />
				<ToolDropzone
					title="Drop MP4, MOV, WebM or audio files, or click to choose"
					subtitle="Video: MP4, MOV, WebM, MKV. Audio: M4A, AAC, WAV, OGG, Opus, FLAC, MP3."
					accept="video/*,audio/*,.mp4,.m4v,.mov,.webm,.mkv,.m4a,.aac,.wav,.ogg,.oga,.opus,.flac,.mp3"
					multiple
					disabled={working}
					onFiles={add}
				/>
				{rows.length > 0 && (
					<ul className="space-y-3" aria-label="Files to convert">
						{rows.map((row) => (
							<li key={row.id} className={cn("space-y-3 border border-(--color-border) p-3 sm:p-4", DS.radius.lg)}>
								<div className="flex flex-wrap items-center justify-between gap-2">
									<div className="min-w-0 flex-1 basis-40">
										<p className="truncate text-sm font-medium text-(--color-text-primary)" title={row.result?.name ?? row.file.name}>
											{row.result?.name ?? row.file.name}
										</p>
										<p className="text-xs text-(--color-text-secondary)">
											{row.result
												? `${size(row.result.blob.size)} · ${length(row.result.seconds)} · ${row.result.bitrate} kbps · ${row.result.rate.toLocaleString("en-US")} Hz · ${row.result.channels === 1 ? "mono" : "stereo"}`
												: row.state === "working"
													? `Converting, ${Math.round(row.share * 100)}%`
													: size(row.file.size)}
										</p>
									</div>
									<div className="flex items-center gap-2">
										{row.result && (
											<Button
												type="button"
												size="sm"
												className="min-h-10"
												aria-label={`Download ${row.result.name}`}
												onClick={() => {
													if (!row.result) return;
													save(row.result.url, row.result.name);
													trackToolAction("audio-to-mp3", "download");
												}}
											>
												<Download className="h-4 w-4" aria-hidden="true" />
												Download
											</Button>
										)}
										<Button type="button" size="sm" variant="ghost" className="min-h-10" disabled={working} aria-label={`Remove ${row.file.name}`} onClick={() => remove(row)}>
											<X className="h-4 w-4" aria-hidden="true" />
										</Button>
									</div>
								</div>
								{row.state === "working" && <Progress value={row.share * 100} aria-label={`Converting ${row.file.name}`} />}
								{row.error && (
									<p role="alert" className="text-sm text-(--color-text-error)">
										{row.error}
									</p>
								)}
								{row.result && <audio controls preload="metadata" src={row.result.url} aria-label={`Play ${row.result.name}`} className="w-full" />}
							</li>
						))}
					</ul>
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="MP3 settings" />
				<div className="grid gap-4 md:grid-cols-3">
					<ToolField label="Quality (bitrate)" fieldId="mp3-bitrate">
						<select className={cn(SELECT, DS.radius.lg)} value={bitrate} disabled={working} onChange={(event) => setBitrate(Number(event.target.value))}>
							{BITRATES.map((item) => (
								<option key={item.value} value={item.value}>
									{item.label}
								</option>
							))}
						</select>
					</ToolField>
					<ToolField label="Channels" fieldId="mp3-channels">
						<select className={cn(SELECT, DS.radius.lg)} value={mono ? "mono" : "source"} disabled={working} onChange={(event) => setMono(event.target.value === "mono")}>
							<option value="source">Same as the file</option>
							<option value="mono">Mono</option>
						</select>
					</ToolField>
					<ToolField label="Sample rate" fieldId="mp3-rate">
						<select className={cn(SELECT, DS.radius.lg)} value={rate} disabled={working} onChange={(event) => setRate(Number(event.target.value))}>
							<option value={0}>Same as the file</option>
							<option value={44100}>44,100 Hz</option>
							<option value={48000}>48,000 Hz</option>
						</select>
					</ToolField>
				</div>
				<p className="text-xs text-(--color-text-secondary)">
					{`One minute takes about ${((bitrate * 60) / 8 / 1000).toFixed(1)} MB at ${bitrate} kbps. `}
					Surround sound is mixed down to stereo.
				</p>
			</ToolPanel>

			<div className="flex flex-wrap items-center gap-3">
				<Button type="button" size="lg" className="min-h-12" disabled={working} onClick={() => void convert()}>
					{working ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Music className="h-4 w-4" aria-hidden="true" />}
					{working ? "Converting" : "Convert to MP3"}
				</Button>
				{working && (
					<Button type="button" variant="outline" className="min-h-11" onClick={() => job.current?.abort()}>
						<X className="h-4 w-4" aria-hidden="true" />
						Cancel
					</Button>
				)}
				{!working && finished.length > 1 && (
					<Button type="button" variant="outline" className="min-h-11" onClick={() => void saveAll()}>
						<FolderArchive className="h-4 w-4" aria-hidden="true" />
						Download all as ZIP
					</Button>
				)}
				{!working && rows.length > 0 && (
					<Button
						type="button"
						variant="ghost"
						className="min-h-11"
						onClick={() => {
							for (const row of rows) forget(row.result?.url);
							setRows([]);
							setMessage("");
							setProblem("");
						}}
					>
						<Trash2 className="h-4 w-4" aria-hidden="true" />
						Clear list
					</Button>
				)}
			</div>
			{problem && (
				<p role="alert" className="text-sm text-(--color-text-error)">
					{problem}
				</p>
			)}
			<p role="status" className="text-sm text-(--color-text-secondary)">
				{message}
			</p>
			<p className="text-sm text-(--color-text-secondary)">
				Need the sound without another round of compression, or only a part of it?{" "}
				<Link href={pageHref("/extract-audio")} className="font-medium text-(--color-text-accent) underline underline-offset-4">
					Extract audio from video
				</Link>{" "}
				saves WAV or the original AAC track.
			</p>
		</>
	);
}
