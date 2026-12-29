"use client";

import { Download, X } from "lucide-react";
import { type ReactNode, type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { ToolDropzone, ToolFileBar, ToolPanel, ToolPreviewFrame, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { trackToolAction } from "@/lib/analytics";
import { formatSize } from "@/lib/gif/video-gif";
import { type VideoSource, openVideo } from "@/lib/gif/video-source";
import type { VideoFormat } from "@/lib/video/formats";
import { videoExtension } from "@/lib/video/formats";
import type { ReencodeOptions } from "@/lib/video/reencode";
import { type ResultFile, baseName, problemText, useResultFile } from "./useResultFile";
import { useWritableFormats } from "./useWritableFormats";

export interface LoadedVideo {
	file: File;
	source: VideoSource;
	url: string;
	width: number;
	height: number;
	seconds: number;
	/** Frames per second of the original, or 30 when the file does not list it. At most 60. */
	fps: number;
}

export interface VideoJob {
	loaded: LoadedVideo | null;
	opening: string;
	/** Finished share from 0 to 1, or null when nothing runs. */
	progress: number | null;
	/** Seconds the running job still needs, once that can be told. */
	left: number | null;
	error: string;
	result: ResultFile | null;
	/** What this browser can write. Null until the page has asked it. */
	formats: VideoFormat[] | null;
	open: (files: File[]) => Promise<void>;
	close: () => void;
	clearResult: () => void;
	run: (options: Partial<ReencodeOptions>, suffix: string) => Promise<void>;
	cancel: () => void;
}

/** Opens one video, records it again with the given changes, and cleans up after itself. */
export function useVideoJob(toolId: string): VideoJob {
	const [loaded, setLoaded] = useState<LoadedVideo | null>(null);
	const [opening, setOpening] = useState("");
	const [progress, setProgress] = useState<number | null>(null);
	const [left, setLeft] = useState<number | null>(null);
	const [error, setError] = useState("");
	const formats = useWritableFormats();
	const [result, showResult] = useResultFile();
	const held = useRef<{ loaded: LoadedVideo | null; job: AbortController | null; attempt: number }>({ loaded: null, job: null, attempt: 0 });

	const drop = useCallback(() => {
		held.current.attempt++;
		held.current.job?.abort();
		const current = held.current.loaded;
		held.current.loaded = null;
		if (!current) return;
		current.source.close();
		URL.revokeObjectURL(current.url);
	}, []);
	useEffect(() => drop, [drop]);

	const clearResult = useCallback(() => showResult(null), [showResult]);
	const close = useCallback(() => {
		drop();
		setLoaded(null);
		setOpening("");
		setError("");
		showResult(null);
	}, [drop, showResult]);

	const open = async ([file]: File[]) => {
		if (!file) return;
		close();
		const mine = held.current.attempt;
		setOpening(file.name);
		try {
			const [source, info] = await Promise.all([openVideo(file), import("@/lib/audio/containers").then(({ inspectMedia }) => inspectMedia(file)).catch(() => undefined)]);
			if (mine !== held.current.attempt) return source.close();
			const next = { file, source, url: URL.createObjectURL(file), width: source.video.videoWidth, height: source.video.videoHeight, seconds: source.duration, fps: Math.min(60, Math.max(1, Math.round(info?.picture?.fps ?? 30))) };
			held.current.loaded = next;
			setLoaded(next);
		} catch (problem) {
			if (mine === held.current.attempt) setError(problemText(problem, "This video could not be opened."));
		} finally {
			if (mine === held.current.attempt) setOpening("");
		}
	};

	const run = async (options: Partial<ReencodeOptions>, suffix: string) => {
		const current = held.current.loaded;
		if (!current) return;
		const job = new AbortController();
		held.current.job = job;
		setError("");
		showResult(null);
		setProgress(0);
		setLeft(null);
		trackToolAction(toolId, "start");
		const began = performance.now();
		let shown = 0;
		try {
			const { matchingKbps, reencodeVideo } = await import("@/lib/video/reencode");
			const all = { start: 0, end: 0, maxWidth: 4096, maxHeight: 4096, container: "Auto", sound: true, ...options };
			const { blob, width, height, seconds } = await reencodeVideo(current.source.video, {
				...all,
				fps: options.fps || current.fps,
				kbps: options.kbps || matchingKbps(current.source.video, current.file.size, current.seconds, all),
				signal: job.signal,
				onProgress: (share) => {
					const now = performance.now();
					if (now - shown < 200) return;
					shown = now;
					setProgress(share);
					if (share > 0.02) setLeft(((now - began) / 1000 / share) * (1 - share));
				},
			});
			if (job.signal.aborted) return;
			showResult({ blob, name: `${baseName(current.file.name, "video")}-${suffix}.${videoExtension(blob.type)}`, text: `${formatSize(blob.size)}, ${width} × ${height} pixels, ${seconds.toFixed(2)} s. The original has ${formatSize(current.file.size)}.` });
			trackToolAction(toolId, "complete", { durationMs: Math.round(performance.now() - began) });
		} catch (problem) {
			if (!job.signal.aborted) setError(problemText(problem, "The video could not be made."));
		} finally {
			if (held.current.job === job) held.current.job = null;
			setProgress(null);
		}
	};

	return { loaded, opening, progress, left, error, result, formats, open, close, clearResult, run, cancel: () => held.current.job?.abort() };
}

/** The upload box, or the opened video with a player. `children` is drawn over the picture. */
export function VideoSourcePanel({ job, player, children }: { job: VideoJob; player?: RefObject<HTMLVideoElement | null>; children?: ReactNode }) {
	const { loaded, opening, progress, error } = job;
	return (
		<ToolPanel>
			<ToolSectionTitle title="Video" />
			{loaded ? (
				<>
					<ToolPreviewFrame className="bg-black p-0">
						<div className="relative mx-auto w-fit max-w-full">
							<video ref={player} src={loaded.url} controls playsInline className="block max-h-96 max-w-full" aria-label={`Preview of ${loaded.file.name}`} />
							{children}
						</div>
					</ToolPreviewFrame>
					<ToolFileBar>
						<span className="min-w-0 wrap-anywhere">
							{loaded.file.name}, {formatSize(loaded.file.size)}, {loaded.width} × {loaded.height}, {loaded.seconds.toFixed(2)} s, {loaded.fps} frames per second
						</span>
						<Button type="button" size="sm" variant="outline" disabled={progress !== null} onClick={job.close}>
							Choose another video
						</Button>
					</ToolFileBar>
				</>
			) : (
				<ToolDropzone
					title={opening ? `Opening ${opening}` : "Drop a video or click to browse"}
					subtitle="MP4 and WebM open in most browsers, MOV and MKV in some"
					accept="video/*,.mp4,.m4v,.mov,.webm,.mkv,.ogv"
					disabled={Boolean(opening)}
					onFiles={(files) => void job.open(files)}
				/>
			)}
			{error && <p role="alert" className="text-sm font-medium text-(--color-text-error)">{error}</p>}
		</ToolPanel>
	);
}

/** Start button, progress and cancel. */
export function VideoJobControls({ job, label, icon, seconds, onStart, disabled }: { job: VideoJob; label: string; icon: ReactNode; seconds: number; onStart: () => void; disabled?: boolean }) {
	const { loaded, progress, left, formats } = job;
	const busy = progress !== null;
	return (
		<div className="space-y-3">
			<div className="flex flex-wrap items-center gap-3">
				<Button type="button" size="lg" disabled={!loaded || busy || disabled || !formats?.length} onClick={onStart}>
					{icon}
					{busy ? "Working" : label}
				</Button>
				{busy && (
					<Button type="button" size="lg" variant="outline" onClick={job.cancel}>
						<X aria-hidden="true" className="h-4 w-4" />
						Cancel
					</Button>
				)}
				{!busy && <span className="text-sm text-(--color-text-secondary)">{loaded ? `Takes about ${Math.ceil(seconds)} s, because the video is played once.` : "Choose a video first."}</span>}
			</div>
			{busy && (
				<div className="space-y-1">
					<Progress value={Math.floor(progress * 100)} aria-label="Finished part" />
					<p className="text-xs text-(--color-text-secondary)">
						{Math.floor(progress * 100)}% done{left === null ? "" : `, about ${Math.ceil(left)} s left`}. Keep this tab in front: the work waits while it is hidden.
					</p>
				</div>
			)}
		</div>
	);
}

export function VideoResultPanel({ job, toolId }: { job: VideoJob; toolId: string }) {
	const { result } = job;
	if (!result) return null;
	return (
		<ToolPanel>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="min-w-0 wrap-anywhere" role="status">
					<ToolSectionTitle title="Result" subtitle={`${result.name}, ${result.text}`} />
				</div>
				<Button asChild>
					<a href={result.url} download={result.name} onClick={() => trackToolAction(toolId, "download")}>
						<Download aria-hidden="true" className="h-4 w-4" />
						Download
					</a>
				</Button>
			</div>
			<ToolPreviewFrame className="bg-black p-0">
				<video controls playsInline src={result.url} className="mx-auto block max-h-96 max-w-full" aria-label="Finished video" />
			</ToolPreviewFrame>
		</ToolPanel>
	);
}
