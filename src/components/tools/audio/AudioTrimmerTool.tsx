"use client";

import { Download, Loader2, Play, Scissors, Square, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ToolDropzone, ToolField, ToolFileBar, ToolModeTabs, ToolPanel, ToolPreviewFrame, ToolSectionTitle } from "@/components/tools/shared/design-system";
import ChoiceField from "@/components/tools/video/ChoiceField";
import { baseName, problemText, useResultFile } from "@/components/tools/video/useResultFile";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { trackToolAction } from "@/lib/analytics";
import { type Sound, applyFades, removePart, soundSeconds, trimSound } from "@/lib/audio/dsp";
import { preciseClock, waveformPath } from "@/lib/audio/peaks";
import { formatSize, parseTime } from "@/lib/gif/video-gif";
import { SAVE_AS, soundFile } from "./saveSound";
import { useSoundJob } from "./useSoundJob";

const COLUMNS = 800;
const TABS = [{ value: "keep", label: "Keep selection" }, { value: "remove", label: "Cut it out" }];

interface Loaded {
	name: string;
	size: number;
	sound: Sound;
	seconds: number;
	path: string;
}

const plain = (seconds: number) => String(Math.round(seconds * 1000) / 1000);

export default function AudioTrimmerTool() {
	const [loaded, setLoaded] = useState<Loaded | null>(null);
	const [opening, setOpening] = useState("");
	const [mode, setMode] = useState("keep");
	const [startText, setStartText] = useState("0");
	const [endText, setEndText] = useState("0");
	const [fadeIn, setFadeIn] = useState("0");
	const [fadeOut, setFadeOut] = useState("0");
	const [format, setFormat] = useState("mp3");
	const { percent, run, cancel } = useSoundJob();
	const busy = percent !== null;
	const [error, setError] = useState("");
	const [position, setPosition] = useState<number | null>(null);
	const [result, showResult] = useResultFile();
	const player = useRef<{ context: AudioContext; frame: number } | null>(null);
	const attempt = useRef(0);

	const stopPlaying = useCallback(() => {
		const current = player.current;
		player.current = null;
		setPosition(null);
		if (!current) return;
		cancelAnimationFrame(current.frame);
		void current.context.close();
	}, []);
	useEffect(() => () => {
		attempt.current++;
		stopPlaying();
	}, [stopPlaying]);

	const open = async ([file]: File[]) => {
		if (!file) return;
		const mine = ++attempt.current;
		stopPlaying();
		showResult(null);
		setLoaded(null);
		setError("");
		setOpening(file.name);
		try {
			const { openSound } = await import("@/lib/audio/decode");
			const { rate, channels } = await openSound(file);
			if (mine !== attempt.current) return;
			const seconds = soundSeconds({ rate, channels });
			setLoaded({ name: file.name, size: file.size, sound: { rate, channels }, seconds, path: waveformPath(channels, COLUMNS) });
			setStartText("0");
			setEndText(plain(seconds));
		} catch (problem) {
			if (mine === attempt.current) setError(problemText(problem, "This file could not be opened."));
		} finally {
			if (mine === attempt.current) setOpening("");
		}
	};

	const times = useMemo(() => {
		const total = loaded?.seconds ?? 0;
		const start = parseTime(startText), end = parseTime(endText), up = parseTime(fadeIn), down = parseTime(fadeOut);
		const errors: { start?: string; end?: string; fadeIn?: string; fadeOut?: string } = {};
		if (start === null) errors.start = "Enter seconds, such as 12.5, or 1:05.";
		else if (loaded && start >= total) errors.start = `The file is ${preciseClock(total)} long.`;
		if (end === null) errors.end = "Enter seconds, such as 42, or 2:10.";
		else if (loaded && start !== null && end <= start) errors.end = "The end must be later than the start.";
		if (up === null) errors.fadeIn = "Enter seconds, or 0 for none.";
		if (down === null) errors.fadeOut = "Enter seconds, or 0 for none.";
		const ready = loaded && !Object.keys(errors).length && start !== null && end !== null ? { start, end: Math.min(end, total), up: up ?? 0, down: down ?? 0 } : null;
		return { errors, ready };
	}, [loaded, startText, endText, fadeIn, fadeOut]);
	const { errors, ready } = times;
	const kept = ready && loaded ? (mode === "keep" ? ready.end - ready.start : loaded.seconds - ready.end + ready.start) : 0;

	useEffect(() => {
		// A finished file no longer matches once a setting changes.
		showResult(null);
	}, [startText, endText, fadeIn, fadeOut, mode, format, showResult]);

	const cut = (): Sound | null => {
		if (!loaded || !ready) return null;
		const part = mode === "keep" ? trimSound(loaded.sound, ready.start, ready.end) : removePart(loaded.sound, ready.start, ready.end);
		return ready.up || ready.down ? applyFades(part, ready.up, ready.down) : part;
	};

	const play = async () => {
		stopPlaying();
		setError("");
		try {
			const sound = cut();
			if (!sound || !ready || !loaded) return;
			const context = new AudioContext();
			const buffer = context.createBuffer(sound.channels.length, sound.channels[0].length, sound.rate);
			sound.channels.forEach((channel, index) => buffer.getChannelData(index).set(channel));
			const source = context.createBufferSource();
			source.buffer = buffer;
			source.connect(context.destination);
			const current = { context, frame: 0 };
			player.current = current;
			await context.resume();
			const began = context.currentTime;
			source.start();
			source.onended = () => {
				if (player.current === current) stopPlaying();
			};
			const tick = () => {
				if (player.current !== current) return;
				const at = context.currentTime - began;
				setPosition(mode === "keep" ? ready.start + at : at < ready.start ? at : at + ready.end - ready.start);
				current.frame = requestAnimationFrame(tick);
			};
			tick();
		} catch (problem) {
			stopPlaying();
			setError(problemText(problem, "The browser could not play this part."));
		}
	};

	const save = async () => {
		setError("");
		try {
			await run(async (signal, onProgress) => {
				const sound = cut();
				if (sound && loaded) showResult(await soundFile(sound, format, `${baseName(loaded.name, "audio")}-trimmed`, signal, onProgress));
				trackToolAction("audio-trimmer", "complete");
			});
		} catch (problem) {
			setError(problemText(problem, "The file could not be made."));
		}
	};

	const x = (seconds: number) => (loaded ? (seconds / loaded.seconds) * COLUMNS : 0);
	const playing = position !== null;

	return (
		<>
			<ToolPanel>
				<ToolSectionTitle title="Sound" />
				{loaded ? (
					<>
						<ToolPreviewFrame className="overflow-hidden p-0">
							<svg viewBox={`0 0 ${COLUMNS} 100`} preserveAspectRatio="none" className="block h-32 w-full text-(--color-accent) sm:h-40" role="img" aria-label={`Waveform of ${loaded.name}, ${preciseClock(loaded.seconds)} long`}>
								<path d={loaded.path} fill="currentColor" opacity={0.35} />
								{ready && (
									<>
										<clipPath id="trim-kept">
											{mode === "keep" ? <rect x={x(ready.start)} y={0} width={x(ready.end - ready.start)} height={100} /> : (
												<>
													<rect x={0} y={0} width={x(ready.start)} height={100} />
													<rect x={x(ready.end)} y={0} width={x(loaded.seconds - ready.end)} height={100} />
												</>
											)}
										</clipPath>
										<g clipPath="url(#trim-kept)">
											<rect width={COLUMNS} height={100} fill="currentColor" opacity={0.1} />
											<path d={loaded.path} fill="currentColor" />
										</g>
									</>
								)}
								{playing && <line x1={x(position)} x2={x(position)} y1={0} y2={100} stroke="var(--color-text-primary)" strokeWidth={2} vectorEffect="non-scaling-stroke" />}
							</svg>
						</ToolPreviewFrame>
						<Slider
							aria-label="Selection"
							min={0}
							max={loaded.seconds}
							step={loaded.seconds > 600 ? 0.1 : 0.01}
							value={ready ? [ready.start, ready.end] : [0, loaded.seconds]}
							onValueChange={([start, end]) => {
								setStartText(plain(start));
								setEndText(plain(end));
							}}
						/>
						<ToolFileBar>
							<span className="min-w-0 wrap-anywhere">
								{loaded.name}, {formatSize(loaded.size)}, {preciseClock(loaded.seconds)}
							</span>
							<Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => { stopPlaying(); showResult(null); setLoaded(null); setError(""); }}>
								Choose another file
							</Button>
						</ToolFileBar>
					</>
				) : (
					<ToolDropzone
						title={opening ? `Opening ${opening}` : "Drop a sound file or click to browse"}
						subtitle="MP3, M4A, WAV, OGG, FLAC, or the sound of a video"
						accept="audio/*,video/*,.mp3,.m4a,.wav,.ogg,.opus,.flac,.mp4,.mov,.webm,.mkv"
						disabled={Boolean(opening)}
						onFiles={(files) => void open(files)}
					/>
				)}
				{error && <p role="alert" className="text-sm font-medium text-(--color-text-error)">{error}</p>}
			</ToolPanel>

			<ToolPanel>
				<ToolModeTabs tabs={TABS} value={mode} onChange={setMode} />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ToolField label="Start (seconds or m:ss)" inputMode="decimal" value={startText} onChange={(event) => setStartText(event.target.value)} error={errors.start} disabled={busy} />
					<ToolField label="End (seconds or m:ss)" inputMode="decimal" value={endText} onChange={(event) => setEndText(event.target.value)} error={loaded ? errors.end : undefined} disabled={busy} />
					<ToolField label="Fade in (seconds)" inputMode="decimal" value={fadeIn} onChange={(event) => setFadeIn(event.target.value)} error={errors.fadeIn} disabled={busy} />
					<ToolField label="Fade out (seconds)" inputMode="decimal" value={fadeOut} onChange={(event) => setFadeOut(event.target.value)} error={errors.fadeOut} disabled={busy} />
					<ChoiceField id="trim-format" label="Save as" value={format} onChange={setFormat} options={SAVE_AS} disabled={busy} />
				</div>
				<p role="status" className="min-h-5 text-sm text-(--color-text-secondary)">
					{ready && loaded ? `The result will be ${preciseClock(kept)} long.` : loaded ? "" : "Choose a file first."}
				</p>
				<div className="flex flex-wrap gap-3">
					<Button type="button" size="lg" disabled={!ready || busy || kept <= 0} onClick={() => void save()}>
						{busy ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <Scissors aria-hidden="true" className="h-4 w-4" />}
						{busy ? `Working, ${percent}%` : "Trim audio"}
					</Button>
					{busy && <Button type="button" size="lg" variant="outline" onClick={cancel}><X aria-hidden="true" className="h-4 w-4" />Cancel</Button>}
					<Button type="button" size="lg" variant="outline" disabled={!ready || busy || kept <= 0} onClick={() => (playing ? stopPlaying() : void play())}>
						{playing ? <Square aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
						{playing ? "Stop" : "Hear the result"}
					</Button>
				</div>
			</ToolPanel>

			{result && (
				<ToolPanel>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<ToolSectionTitle title="Result" subtitle={`${result.name}, ${formatSize(result.blob.size)}, ${result.text}`} />
						<Button asChild>
							<a href={result.url} download={result.name} onClick={() => trackToolAction("audio-trimmer", "download", { format })}>
								<Download aria-hidden="true" className="h-4 w-4" />
								Download
							</a>
						</Button>
					</div>
					<audio controls src={result.url} className="w-full" aria-label="Trimmed sound" />
				</ToolPanel>
			)}
		</>
	);
}
