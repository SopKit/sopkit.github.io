"use client";

import { Download, Loader2, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ToolDropzone, ToolFileBar, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import ChoiceField from "@/components/tools/video/ChoiceField";
import { baseName, problemText, useResultFile } from "@/components/tools/video/useResultFile";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { trackToolAction } from "@/lib/analytics";
import { EQ_BANDS, EQ_LIMIT, EQ_PRESETS, bandLabel, connectEqualizer } from "@/lib/audio/equalizer";
import { formatSize } from "@/lib/gif/video-gif";
import { SAVE_AS, soundFile } from "./saveSound";
import { useSoundJob } from "./useSoundJob";

const FLAT = EQ_PRESETS.flat.gains;
const signed = (gain: number) => `${gain > 0 ? "+" : ""}${gain.toFixed(1)} dB`;

export default function AudioEqualizerTool() {
	const [source, setSource] = useState<{ file: File; url: string } | null>(null);
	const [gains, setGains] = useState(FLAT);
	const [on, setOn] = useState(true);
	const [format, setFormat] = useState("mp3");
	const { percent, run, cancel } = useSoundJob();
	const busy = percent !== null;
	const [error, setError] = useState("");
	const [note, setNote] = useState("");
	const [result, showResult] = useResultFile();
	const player = useRef<HTMLAudioElement>(null);
	const live = useRef<{ context: AudioContext; filters: (BiquadFilterNode | undefined)[] } | null>(null);
	const address = useRef("");
	const preset = Object.entries(EQ_PRESETS).find(([, item]) => item.gains.every((gain, index) => gain === gains[index]))?.[0];

	useEffect(() => {
		live.current?.filters.forEach((filter, index) => filter?.gain.setTargetAtTime(on ? gains[index] : 0, live.current?.context.currentTime ?? 0, 0.02));
	}, [gains, on]);
	/** A finished file no longer matches once a setting changes. */
	const stale = () => {
		showResult(null);
		setNote("");
	};
	const change = (next: number[]) => {
		setGains(next);
		stale();
	};
	const silence = () => {
		void live.current?.context.close();
		live.current = null;
	};
	useEffect(() => () => {
		void live.current?.context.close();
		live.current = null;
		URL.revokeObjectURL(address.current);
	}, []);

	const open = ([file]: File[]) => {
		if (!file) return;
		silence();
		URL.revokeObjectURL(address.current);
		address.current = URL.createObjectURL(file);
		setError("");
		setSource({ file, url: address.current });
		stale();
	};
	const close = () => {
		silence();
		URL.revokeObjectURL(address.current);
		address.current = "";
		setSource(null);
		setError("");
		stale();
	};

	/** Browsers start sound only after a click, so the filters go in when the player starts. */
	const listen = () => {
		if (!player.current) return;
		if (!live.current) {
			try {
				const context = new AudioContext();
				const filters = connectEqualizer(context, context.createMediaElementSource(player.current), context.destination, on ? gains : FLAT);
				live.current = { context, filters };
			} catch {
				setNote("This browser plays the original without the filters. The saved file has them.");
			}
		}
		void live.current?.context.resume();
	};

	const save = async () => {
		if (!source) return;
		setError("");
		setNote("");
		try {
			await run(async (signal, onProgress) => {
				const [{ openSound }, { keepBelowFullScale, peakLevel }] = await Promise.all([import("@/lib/audio/decode"), import("@/lib/audio/dsp")]);
				const { rate, channels } = await openSound(source.file, { signal });
				const buffer = new AudioBuffer({ numberOfChannels: channels.length, length: channels[0].length, sampleRate: rate });
				channels.forEach((channel, index) => buffer.getChannelData(index).set(channel));
				const context = new OfflineAudioContext(channels.length, buffer.length, rate);
				const voice = context.createBufferSource();
				voice.buffer = buffer;
				connectEqualizer(context, voice, context.destination, gains);
				voice.start();
				const done = await context.startRendering();
				signal.throwIfAborted();
				const sound = { rate, channels: channels.map((_, index) => done.getChannelData(index)) };
				const peak = peakLevel(sound.channels);
				showResult(await soundFile(keepBelowFullScale(sound), format, `${baseName(source.file.name, "audio")}-equalized`, signal, onProgress));
				if (peak > 1) setNote(`The boosted parts would have been cut off, so the whole file was turned down by ${(20 * Math.log10(peak)).toFixed(1)} dB.`);
				trackToolAction("audio-equalizer", "complete");
			});
		} catch (problem) {
			setError(problemText(problem, "The sound could not be processed."));
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="Sound" subtitle={source ? "Press play and move the sliders. You hear every change at once." : undefined} />
				{source ? (
					<>
						<audio ref={player} controls src={source.url} onPlay={listen} onError={() => setError(`This browser cannot play ${source.file.name}. MP3, M4A, WAV, OGG and FLAC work in most browsers.`)} className="w-full" aria-label={`Play ${source.file.name}`} />
						<ToolFileBar>
							<span className="min-w-0 wrap-anywhere">{source.file.name}, {formatSize(source.file.size)}</span>
							<Button type="button" size="sm" variant="outline" disabled={busy} onClick={close}>Choose another file</Button>
						</ToolFileBar>
					</>
				) : (
					<ToolDropzone title="Drop a sound file or click to browse" subtitle="MP3, M4A, WAV, OGG, FLAC, or the sound of a video" accept="audio/*,video/*,.mp3,.m4a,.wav,.ogg,.opus,.flac,.mp4,.webm" onFiles={open} />
				)}
				{error && <p role="alert" className="text-sm font-medium text-(--color-text-error)">{error}</p>}
			</ToolPanel>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Bands" />
						<div className="space-y-2">
							{EQ_BANDS.map((hz, index) => (
								<div key={hz} className="grid grid-cols-[3.75rem_1fr_4.25rem] items-center gap-3">
									<span className="text-sm tabular-nums text-(--color-text-secondary)">{bandLabel(hz)}</span>
									<Slider aria-label={`${bandLabel(hz)} in decibels`} min={-EQ_LIMIT} max={EQ_LIMIT} step={0.5} value={[gains[index]]} disabled={busy} onValueChange={([value]) => change(gains.map((gain, at) => (at === index ? value : gain)))} />
									<span className="text-right text-sm tabular-nums text-(--color-text-primary)">{signed(gains[index])}</span>
								</div>
							))}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Presets" />
						<div className="flex flex-wrap gap-2">
							{Object.entries(EQ_PRESETS).map(([key, item]) => (
								<Button key={key} type="button" size="sm" variant={preset === key ? "default" : "outline"} aria-pressed={preset === key} disabled={busy} onClick={() => change(item.gains)}>{item.name}</Button>
							))}
						</div>
						<div className="flex items-center justify-between gap-4 border-t border-(--color-border) pt-4">
							<Label htmlFor="eq-on">Equalizer on while listening</Label>
							<Switch id="eq-on" checked={on} onCheckedChange={setOn} />
						</div>
						<ChoiceField id="eq-format" label="Save as" value={format} onChange={(next) => { setFormat(next); stale(); }} options={SAVE_AS} disabled={busy} />
						<Button type="button" size="lg" className="w-full" disabled={!source || busy} onClick={() => void save()}>
							{busy ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />}
							{busy ? `Working, ${percent}%` : "Apply equalizer"}
						</Button>
						{busy && <Button type="button" size="lg" variant="outline" className="w-full" onClick={cancel}><X aria-hidden="true" className="h-4 w-4" />Cancel</Button>}
						{!source && <p className="text-sm text-(--color-text-secondary)">Choose a file first.</p>}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			{note && <p role="status" className="text-sm text-(--color-text-warning)">{note}</p>}
			{result && (
				<ToolPanel>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<ToolSectionTitle title="Result" subtitle={`${result.name}, ${formatSize(result.blob.size)}, ${result.text}`} />
						<Button asChild>
							<a href={result.url} download={result.name} onClick={() => trackToolAction("audio-equalizer", "download", { format })}>
								<Download aria-hidden="true" className="h-4 w-4" />
								Download
							</a>
						</Button>
					</div>
					<audio controls src={result.url} className="w-full" aria-label="Equalized sound" />
				</ToolPanel>
			)}
		</ToolShell>
	);
}
