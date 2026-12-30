"use client";

import { ArrowDown, ArrowUp, Download, ListMusic, Loader2, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DS, ToolDropzone, ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import ChoiceField from "@/components/tools/video/ChoiceField";
import { problemText, useResultFile } from "@/components/tools/video/useResultFile";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import { numberInRange, type Sound } from "@/lib/audio/dsp";
import { preciseClock } from "@/lib/audio/peaks";
import { formatSize } from "@/lib/gif/video-gif";
import { cn } from "@/lib/utils";
import { SAVE_AS, soundFile } from "./saveSound";

interface AudioItem {
	id: number;
	file: File;
	/** Length from the file header, when it lists one. */
	seconds?: number;
}

const BETWEEN = [["none", "Nothing, straight on"], ["gap", "Silence"], ["fade", "Crossfade"]] as const;

export default function AudioJoinerTool() {
	const [items, setItems] = useState<AudioItem[]>([]);
	const [between, setBetween] = useState("none");
	const [lengthText, setLengthText] = useState("1");
	const [format, setFormat] = useState("mp3");
	const [step, setStep] = useState("");
	const [error, setError] = useState("");
	const [parts, setParts] = useState<string[]>([]);
	const [result, showResult] = useResultFile();
	const count = useRef(0);
	const job = useRef<AbortController | null>(null);
	useEffect(() => () => job.current?.abort(), []);
	useEffect(() => showResult(null), [items, between, lengthText, format, showResult]);

	const add = async (files: File[]) => {
		setError("");
		const next = files.map((file) => ({ id: ++count.current, file }));
		setItems((all) => [...all, ...next]);
		const { inspectMedia } = await import("@/lib/audio/containers");
		for (const item of next) {
			const seconds = await inspectMedia(item.file).then((info) => info.seconds, () => undefined);
			if (seconds) setItems((all) => all.map((other) => (other.id === item.id ? { ...other, seconds } : other)));
		}
	};
	const move = (index: number, by: number) =>
		setItems((all) => {
			const next = [...all];
			[next[index], next[index + by]] = [next[index + by], next[index]];
			return next;
		});

	const join = async () => {
		setError("");
		showResult(null);
		const controller = new AbortController();
		job.current = controller;
		try {
			const length = between === "none" ? 0 : numberInRange(lengthText, between === "gap" ? "Silence" : "Crossfade", 0.01, 30, "seconds");
			const [{ openSound }, { joinSounds }] = await Promise.all([import("@/lib/audio/decode"), import("@/lib/audio/join")]);
			const sounds: (Sound & { name: string })[] = [];
			for (const [index, { file }] of items.entries()) {
				setStep(`Reading ${index + 1} of ${items.length}`);
				const { rate, channels } = await openSound(file, { signal: controller.signal });
				sounds.push({ rate, channels, name: file.name });
			}
			setStep("Joining");
			const joined = await joinSounds(sounds, between === "gap" ? { gap: length } : { crossfade: length }, controller.signal);
			const { keepBelowFullScale } = await import("@/lib/audio/dsp");
			const file = await soundFile(keepBelowFullScale(joined), format, "joined-audio", controller.signal, (share) => setStep(`Saving, ${Math.round(share * 100)}%`));
			setParts(joined.parts.map((part) => `${preciseClock(part.start)}  ${part.name}`));
			showResult(file);
			trackToolAction("audio-joiner", "complete");
		} catch (problem) {
			if (!controller.signal.aborted) setError(problemText(problem, "The files could not be joined."));
		} finally {
			if (job.current === controller) {
				job.current = null;
				setStep("");
			}
		}
	};

	const total = items.every((item) => item.seconds) ? items.reduce((sum, item) => sum + (item.seconds ?? 0), 0) : 0;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="Audio files" subtitle="They are joined from top to bottom." />
				<ToolDropzone
					title={items.length ? "Add more files" : "Drop two or more files, or click to browse"}
					subtitle="MP3, M4A, WAV, OGG, FLAC, or the sound of a video"
					accept="audio/*,video/*,.mp3,.m4a,.wav,.ogg,.opus,.flac,.mp4,.mov,.webm,.mkv"
					multiple
					disabled={Boolean(step)}
					onFiles={(files) => void add(files)}
				/>
				{items.length > 0 && (
					<>
						<ol className="space-y-2">
							{items.map((item, index) => (
								<li key={item.id} className={cn("flex items-center gap-3 border border-(--color-border) p-2 pl-3", DS.radius.lg)}>
									<span className="w-5 shrink-0 text-sm tabular-nums text-(--color-text-secondary)">{index + 1}</span>
									<span className="min-w-0 flex-1">
										<span className="block truncate text-sm font-medium text-(--color-text-primary)">{item.file.name}</span>
										<span className="block text-xs text-(--color-text-secondary)">{item.seconds ? `${preciseClock(item.seconds)}, ` : ""}{formatSize(item.file.size)}</span>
									</span>
									<Button type="button" size="icon" variant="ghost" aria-label={`Move ${item.file.name} up`} disabled={!index || Boolean(step)} onClick={() => move(index, -1)}><ArrowUp aria-hidden="true" className="h-4 w-4" /></Button>
									<Button type="button" size="icon" variant="ghost" aria-label={`Move ${item.file.name} down`} disabled={index === items.length - 1 || Boolean(step)} onClick={() => move(index, 1)}><ArrowDown aria-hidden="true" className="h-4 w-4" /></Button>
									<Button type="button" size="icon" variant="ghost" aria-label={`Remove ${item.file.name}`} disabled={Boolean(step)} onClick={() => setItems((all) => all.filter((other) => other.id !== item.id))}><Trash2 aria-hidden="true" className="h-4 w-4" /></Button>
								</li>
							))}
						</ol>
						<p className="text-sm text-(--color-text-secondary)">{items.length} {items.length === 1 ? "file" : "files"}{total ? `, ${preciseClock(total)} together` : ""}</p>
					</>
				)}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="How to join" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
					<ChoiceField id="join-between" label="Between two files" value={between} onChange={setBetween} options={BETWEEN} disabled={Boolean(step)} />
					{between !== "none" && <ToolField label={between === "gap" ? "Silence (seconds)" : "Crossfade (seconds)"} type="number" inputMode="decimal" min={0.01} max={30} step="any" value={lengthText} onChange={(event) => setLengthText(event.target.value)} disabled={Boolean(step)} />}
					<ChoiceField id="join-format" label="Save as" value={format} onChange={setFormat} options={SAVE_AS} disabled={Boolean(step)} />
				</div>
				<div className="flex flex-wrap items-center gap-3">
					<Button type="button" size="lg" disabled={items.length < 2 || Boolean(step)} onClick={() => void join()}>
						{step ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <ListMusic aria-hidden="true" className="h-4 w-4" />}
						Join audio
					</Button>
					{step && <Button type="button" size="lg" variant="outline" onClick={() => job.current?.abort()}><X aria-hidden="true" className="h-4 w-4" />Cancel</Button>}
					<span role="status" className="text-sm text-(--color-text-secondary)">{step || (items.length < 2 ? "Add at least two files." : "")}</span>
				</div>
				{error && <p role="alert" className="text-sm font-medium text-(--color-text-error)">{error}</p>}
			</ToolPanel>
			{result && (
				<ToolPanel>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<ToolSectionTitle title="Result" subtitle={`${result.name}, ${formatSize(result.blob.size)}, ${result.text}`} />
						<Button asChild>
							<a href={result.url} download={result.name} onClick={() => trackToolAction("audio-joiner", "download", { format })}>
								<Download aria-hidden="true" className="h-4 w-4" />
								Download
							</a>
						</Button>
					</div>
					<audio controls src={result.url} className="w-full" aria-label="Joined audio" />
					<div>
						<p className="text-sm font-medium text-(--color-text-primary)">Where each file starts</p>
						<ul className="mt-1 space-y-0.5 text-sm tabular-nums text-(--color-text-secondary)">
							{parts.map((line, index) => <li key={`${index}-${line}`} className="wrap-anywhere">{line}</li>)}
						</ul>
					</div>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
