"use client";

import { Download, Film, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ToolDropzone, ToolField, ToolFileBar, ToolPanel, ToolPreviewFrame, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { FPS_MAX, FPS_MIN, MAX_FRAMES, SIDE_MAX, SIDE_MIN, formatSize, outputSize, parseTime, planFrames } from "@/lib/gif/video-gif";
import { encodeVideoGif, estimateVideoGif } from "@/lib/gif/video-gif-encode";
import { type VideoSource, openVideo } from "@/lib/gif/video-source";

interface Loaded {
	source: VideoSource;
	name: string;
	size: number;
	previewUrl: string;
}

interface Result {
	url: string;
	name: string;
	size: number;
	width: number;
	height: number;
	frames: number;
	seconds: number;
}

const DEFAULT_SECONDS = 5;
const seconds = (value: number) => String(Math.round(value * 100) / 100);
const isAbort = (error: unknown) => (error as Error)?.name === "AbortError";

export default function VideoToGifTool() {
	const [loaded, setLoaded] = useState<Loaded | null>(null);
	const [opening, setOpening] = useState(false);
	const [startText, setStartText] = useState("0");
	const [endText, setEndText] = useState("5");
	const [fpsText, setFpsText] = useState("10");
	const [sideText, setSideText] = useState("480");
	const [estimate, setEstimate] = useState<number | null>(null);
	const [progress, setProgress] = useState<number | null>(null);
	const [error, setError] = useState("");
	const [result, setResult] = useState<Result | null>(null);

	const previewRef = useRef<HTMLVideoElement>(null);
	const held = useRef<{ loaded: Loaded | null; result: Result | null; job: AbortController | null; opening: number }>({ loaded: null, result: null, job: null, opening: 0 });
	/** The hidden video can only be at one time, so jobs wait for each other. */
	const queue = useRef<Promise<unknown>>(Promise.resolve());
	const estimateTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

	const clearResult = useCallback(() => {
		if (held.current.result) URL.revokeObjectURL(held.current.result.url);
		held.current.result = null;
		setResult(null);
	}, []);

	const clearVideo = useCallback(() => {
		held.current.job?.abort();
		held.current.opening++;
		const current = held.current.loaded;
		if (current) {
			current.source.close();
			URL.revokeObjectURL(current.previewUrl);
		}
		held.current.loaded = null;
		setLoaded(null);
		setEstimate(null);
	}, []);

	useEffect(
		() => () => {
			clearVideo();
			clearResult();
		},
		[clearVideo, clearResult],
	);

	const open = async ([file]: File[]) => {
		if (!file) return;
		clearVideo();
		clearResult();
		setError("");
		setOpening(true);
		const mine = held.current.opening;
		try {
			const source = await openVideo(file);
			if (mine !== held.current.opening) {
				source.close();
				return;
			}
			const next = { source, name: file.name, size: file.size, previewUrl: URL.createObjectURL(file) };
			held.current.loaded = next;
			setLoaded(next);
			setStartText("0");
			setEndText(seconds(Math.min(DEFAULT_SECONDS, source.duration)));
		} catch (problem) {
			if (mine === held.current.opening) setError(problem instanceof Error ? problem.message : "This video could not be opened.");
		} finally {
			if (mine === held.current.opening) setOpening(false);
		}
	};

	const settings = useMemo(() => {
		const duration = loaded?.source.duration ?? 0;
		const start = parseTime(startText);
		const end = parseTime(endText);
		const fps = Number(fpsText);
		const side = Number(sideText);
		const errors: { start?: string; end?: string; fps?: string; side?: string } = {};
		if (start === null) errors.start = "Enter seconds, such as 2.5, or 1:05.";
		else if (loaded && start >= duration) errors.start = `The video is ${seconds(duration)} seconds long.`;
		if (end === null) errors.end = "Enter seconds, such as 7.5, or 1:10.";
		else if (start !== null && end <= start) errors.end = "The end must be later than the start.";
		if (!fpsText.trim() || !(fps >= FPS_MIN && fps <= FPS_MAX)) errors.fps = `Enter ${FPS_MIN} to ${FPS_MAX}.`;
		if (!sideText.trim() || !(side >= SIDE_MIN && side <= SIDE_MAX)) errors.side = `Enter ${SIDE_MIN} to ${SIDE_MAX}.`;
		if (!loaded || Object.keys(errors).length || start === null || end === null) return { errors, job: null, tooLong: false, frames: 0 };
		const stop = Math.min(end, duration);
		const plan = planFrames(start, stop, fps);
		const size = outputSize(loaded.source.video.videoWidth, loaded.source.video.videoHeight, side);
		const tooLong = plan.times.length > MAX_FRAMES;
		return { errors, job: tooLong ? null : { plan, length: stop - start, ...size }, tooLong, frames: plan.times.length };
	}, [loaded, startText, endText, fpsText, sideText]);

	const { job, errors } = settings;

	const runAlone = useCallback(<T,>(work: (signal: AbortSignal) => Promise<T>): Promise<T> => {
		held.current.job?.abort();
		const controller = new AbortController();
		held.current.job = controller;
		const next = queue.current.catch(() => undefined).then(() => {
			controller.signal.throwIfAborted();
			return work(controller.signal);
		});
		queue.current = next.catch(() => undefined);
		return next;
	}, []);

	const busy = progress !== null;
	useEffect(() => {
		// A finished GIF no longer matches once a setting changes.
		clearResult();
		setEstimate(null);
		if (!loaded || !job) return;
		estimateTimer.current = setTimeout(() => {
			runAlone((signal) => estimateVideoGif({ video: loaded.source.video, signal, ...job })).then(setEstimate, () => undefined);
		}, 500);
		return () => clearTimeout(estimateTimer.current);
	}, [loaded, job, runAlone, clearResult]);

	const convert = async () => {
		if (!loaded || !job) return;
		// An estimate that starts now would take over the video and cancel this job.
		clearTimeout(estimateTimer.current);
		setError("");
		clearResult();
		setProgress(0);
		try {
			const blob = await runAlone((signal) => encodeVideoGif({ video: loaded.source.video, signal, ...job }, setProgress));
			const next = {
				url: URL.createObjectURL(blob),
				name: `${loaded.name.replace(/\.[^.]+$/, "") || "video"}.gif`,
				size: blob.size,
				width: job.width,
				height: job.height,
				frames: job.plan.times.length,
				seconds: job.length,
			};
			held.current.result = next;
			setResult(next);
		} catch (problem) {
			if (!isAbort(problem)) setError(problem instanceof Error ? problem.message : "The GIF could not be made.");
		} finally {
			setProgress(null);
		}
	};

	const takeCurrent = (apply: (text: string) => void) => {
		if (previewRef.current) apply(seconds(previewRef.current.currentTime));
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="Video" />
				{loaded ? (
					<>
						<ToolPreviewFrame className="bg-black p-0">
							<video ref={previewRef} src={loaded.previewUrl} controls muted playsInline className="mx-auto max-h-96 w-full" />
						</ToolPreviewFrame>
						<ToolFileBar>
							<span className="min-w-0 break-all">
								{loaded.name}, {formatSize(loaded.size)}, {loaded.source.video.videoWidth} x {loaded.source.video.videoHeight}, {seconds(loaded.source.duration)} s
							</span>
							<Button type="button" variant="outline" size="sm" onClick={() => { clearVideo(); clearResult(); }} disabled={busy}>
								Choose another video
							</Button>
						</ToolFileBar>
					</>
				) : (
					<ToolDropzone
						title={opening ? "Opening the video..." : "Drop a video or click to browse"}
						subtitle="MP4 and WebM work in most browsers, MOV in some"
						accept="video/*,.mp4,.m4v,.mov,.webm,.mkv"
						disabled={opening}
						onFiles={(files) => void open(files)}
					/>
				)}
				{error && (
					<p role="alert" className="text-sm font-medium text-(--color-text-error)">
						{error}
					</p>
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="GIF settings" />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					{([
						{ id: "gif-start", label: "Start", text: startText, set: setStartText, error: errors.start, button: "Start here" },
						{ id: "gif-end", label: "End", text: endText, set: setEndText, error: errors.end, button: "End here" },
					] as const).map((item) => (
						<div key={item.id} className="space-y-2">
							<ToolField
								label={`${item.label} (seconds or m:ss)`}
								htmlFor={item.id}
								inputMode="decimal"
								value={item.text}
								onChange={(event) => item.set(event.target.value)}
								error={item.error}
								disabled={busy}
							/>
							{loaded && (
								<Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => takeCurrent(item.set)}>
									{item.button}
								</Button>
							)}
						</div>
					))}
					<ToolField
						label="Frames per second"
						htmlFor="gif-fps"
						type="number"
						inputMode="numeric"
						min={FPS_MIN}
						max={FPS_MAX}
						value={fpsText}
						onChange={(event) => setFpsText(event.target.value)}
						error={errors.fps}
						hint="8 to 12 is enough for most clips"
						disabled={busy}
					/>
					<ToolField
						label="Longest side (pixels)"
						htmlFor="gif-side"
						type="number"
						inputMode="numeric"
						min={SIDE_MIN}
						max={SIDE_MAX}
						value={sideText}
						onChange={(event) => setSideText(event.target.value)}
						error={errors.side}
						hint="The video is never enlarged"
						disabled={busy}
					/>
				</div>

				{settings.tooLong && (
					<p role="alert" className="text-sm font-medium text-(--color-text-error)">
						This would need {settings.frames} frames and the limit is {MAX_FRAMES}. Choose a shorter part or fewer frames per second.
					</p>
				)}
				<p data-testid="estimate" role="status" className="min-h-5 text-sm text-(--color-text-secondary)">
					{job && !result && !busy && `${job.width} x ${job.height} pixels, ${job.plan.times.length} frames. ${estimate === null ? "Estimating the file size..." : `About ${formatSize(estimate)}.`}`}
				</p>

				<div className="flex flex-wrap items-center gap-3">
					<Button type="button" size="lg" onClick={() => void convert()} disabled={!job || busy}>
						<Film aria-hidden="true" className="h-4 w-4" />
						{busy ? "Making the GIF" : "Make GIF"}
					</Button>
					{busy && (
						<Button type="button" variant="outline" onClick={() => held.current.job?.abort()}>
							<X aria-hidden="true" className="h-4 w-4" />
							Cancel
						</Button>
					)}
					{!loaded && <span className="text-sm text-(--color-text-secondary)">Choose a video first.</span>}
				</div>
				{busy && job && (
					<div className="space-y-1">
						<progress className="h-2 w-full" max={job.plan.times.length} value={progress ?? 0} aria-label="Frames done" />
						<p className="text-xs text-(--color-text-secondary)">
							Frame {progress} of {job.plan.times.length}
						</p>
					</div>
				)}
			</ToolPanel>

			{result && (
				<ToolPanel>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<ToolSectionTitle title="Your GIF" />
						<Button asChild>
							<a href={result.url} download={result.name}>
								<Download aria-hidden="true" className="h-4 w-4" />
								Download GIF
							</a>
						</Button>
					</div>
					<p data-testid="result" role="status" className="text-sm text-(--color-text-secondary)">
						{formatSize(result.size)}, {result.width} x {result.height} pixels, {result.frames} frames, {seconds(result.seconds)} s
					</p>
					<ToolPreviewFrame className="flex justify-center">
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img src={result.url} width={result.width} height={result.height} alt="Finished GIF" className="h-auto max-w-full" />
					</ToolPreviewFrame>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
