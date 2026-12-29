"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton, NoteList, PRE_CLASS, ResultHeader, SaveButton, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { type AudioCodec, buildFfmpeg, CRF_START, type Preset, type VideoCodec, type Workflow } from "@/lib/dev/ffmpeg-command";

const WORKFLOWS: { value: Workflow; label: string }[] = [
	{ value: "convert", label: "Convert to another format" },
	{ value: "compress", label: "Compress (smaller file)" },
	{ value: "trim", label: "Trim (keep one part)" },
	{ value: "extract-audio", label: "Extract the audio" },
	{ value: "make-gif", label: "Make a GIF" },
	{ value: "resize-scale", label: "Resize" },
	{ value: "mute-video", label: "Remove the sound" },
	{ value: "frame-screenshot", label: "Save one frame as a picture" },
	{ value: "concatenate", label: "Join clips" },
];

const VIDEO: { value: VideoCodec; label: string }[] = [
	{ value: "libx264", label: "H.264, plays everywhere" },
	{ value: "libx265", label: "H.265, smaller, newer devices" },
	{ value: "libvpx-vp9", label: "VP9, for the web" },
	{ value: "libsvtav1", label: "AV1, smallest, slow to encode" },
	{ value: "copy", label: "Copy, no re-encoding" },
];
const AUDIO: { value: AudioCodec; label: string }[] = [
	{ value: "aac", label: "AAC" },
	{ value: "libmp3lame", label: "MP3" },
	{ value: "libopus", label: "Opus" },
	{ value: "copy", label: "Copy, no re-encoding" },
	{ value: "none", label: "No audio" },
];
const PRESETS: { value: Preset; label: string }[] = (["ultrafast", "superfast", "veryfast", "faster", "fast", "medium", "slow", "slower", "veryslow"] as const).map((value) => ({ value, label: value }));
const WIDTHS = [
	{ value: "source", label: "Same as the source" },
	{ value: "3840", label: "3840 px wide (4K)" },
	{ value: "1920", label: "1920 px wide (1080p)" },
	{ value: "1280", label: "1280 px wide (720p)" },
	{ value: "854", label: "854 px wide (480p)" },
	{ value: "640", label: "640 px wide (360p)" },
];
const RATES = [{ value: "source", label: "Same as the source" }, ...["60", "30", "25", "24"].map((value) => ({ value, label: `${value} fps` }))];
const BITRATES = ["96k", "128k", "192k", "256k", "320k"].map((value) => ({ value, label: `${value.slice(0, -1)} kbit/s` }));

const TIME = /^(?:\d+(?:\.\d+)?|(?:\d{1,2}:)?[0-5]?\d:[0-5]?\d(?:\.\d+)?)$/;

export default function FfmpegCommandGenerator() {
	const [workflow, setWorkflow] = useState<Workflow>("compress");
	const [input, setInput] = useState("input.mp4");
	const [videoCodec, setVideoCodec] = useState<VideoCodec>("libx264");
	const [audioCodec, setAudioCodec] = useState<AudioCodec>("aac");
	const [crf, setCrf] = useState(CRF_START.libx264);
	const [preset, setPreset] = useState<Preset>("medium");
	const [width, setWidth] = useState("source");
	const [fps, setFps] = useState("source");
	const [audioBitrate, setAudioBitrate] = useState("128k");
	const [start, setStart] = useState("00:00:05");
	const [duration, setDuration] = useState("10");
	const [exactCut, setExactCut] = useState(false);
	const [gifFps, setGifFps] = useState("12");
	const [gifWidth, setGifWidth] = useState("480");
	const [clips, setClips] = useState(["clip1.mp4", "clip2.mp4"]);

	const encodes = workflow === "convert" || workflow === "compress" || workflow === "resize-scale" || (workflow === "trim" && exactCut);
	const picksTime = workflow === "trim" || workflow === "make-gif" || workflow === "frame-screenshot";
	const picksAudio = encodes || workflow === "extract-audio";
	const startError = picksTime && !TIME.test(start.trim()) ? "Write seconds, such as 12.5, or hours, minutes and seconds, such as 00:01:30." : undefined;
	const durationError = picksTime && workflow !== "frame-screenshot" && !(Number(duration) > 0) ? "Enter the number of seconds to keep." : undefined;
	const hasError = Boolean(startError || durationError);
	const extractCodec = audioCodec === "none" ? "copy" : audioCodec;

	const result = useMemo(
		() => buildFfmpeg({ workflow, input, videoCodec, audioCodec, crf, preset, width, fps, audioBitrate, start: start.trim(), duration: duration.trim(), exactCut, gifFps, gifWidth, clips }),
		[workflow, input, videoCodec, audioCodec, crf, preset, width, fps, audioBitrate, start, duration, exactCut, gifFps, gifWidth, clips],
	);

	const changeCodec = (codec: VideoCodec) => {
		setVideoCodec(codec);
		// The scales differ: 23 is ordinary for H.264 and very large for AV1.
		if (codec !== "copy") setCrf(CRF_START[codec]);
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="What do you want to do?" />
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Task" value={workflow} onChange={setWorkflow} options={WORKFLOWS} />
					{workflow !== "concatenate" && (
						<ToolField label="Input file" hint="The name, or the full path if the file is in another folder." value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false} autoCapitalize="none" className="font-mono" />
					)}
				</div>

				{picksTime && (
					<div className="grid gap-4 sm:grid-cols-2">
						<ToolField label={workflow === "frame-screenshot" ? "Time of the frame" : "Start time"} value={start} onChange={(event) => setStart(event.target.value)} error={startError} placeholder="00:00:05" />
						{workflow !== "frame-screenshot" && <ToolField label="Length in seconds" type="number" min={0.1} step="any" value={duration} onChange={(event) => setDuration(event.target.value)} error={durationError} />}
					</div>
				)}
				{workflow === "trim" && <SwitchRow id="ffmpeg-exact" label="Exact cut" hint="Encodes again so the clip starts at the exact time. Off: copies, which is instant but starts at the nearest earlier keyframe." checked={exactCut} onChange={setExactCut} />}
				{workflow === "make-gif" && (
					<div className="grid gap-4 sm:grid-cols-2">
						<SelectField label="GIF frame rate" value={gifFps} onChange={setGifFps} options={["8", "10", "12", "15", "20"].map((value) => ({ value, label: `${value} fps` }))} />
						<SelectField label="GIF width" value={gifWidth} onChange={setGifWidth} options={["320", "480", "640", "800"].map((value) => ({ value, label: `${value} px` }))} />
					</div>
				)}

				{(encodes || picksAudio) && (
					<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{encodes && <SelectField label="Video codec" value={videoCodec} onChange={changeCodec} options={workflow === "trim" ? VIDEO.filter((codec) => codec.value !== "copy") : VIDEO} />}
						{encodes && workflow !== "trim" && <SelectField label="Width" value={workflow === "resize-scale" && width === "source" ? "1280" : width} onChange={setWidth} options={workflow === "resize-scale" ? WIDTHS.slice(1) : WIDTHS} />}
						{encodes && <SelectField label="Frame rate" value={fps} onChange={setFps} options={RATES} />}
						{encodes && videoCodec !== "copy" && <SelectField label="Encoding speed" value={preset} onChange={setPreset} options={PRESETS} />}
						<SelectField label="Audio codec" value={workflow === "extract-audio" ? extractCodec : audioCodec} onChange={setAudioCodec} options={workflow === "extract-audio" ? AUDIO.filter((codec) => codec.value !== "none") : AUDIO} />
						{audioCodec !== "copy" && audioCodec !== "none" && <SelectField label="Audio bitrate" value={audioBitrate} onChange={setAudioBitrate} options={BITRATES} />}
					</div>
				)}
				{encodes && videoCodec !== "copy" && (
					<div className="space-y-2">
						<div className="flex flex-wrap items-center justify-between gap-2 text-sm">
							<span className="font-medium text-(--color-text-primary)">Quality (CRF {crf})</span>
							<span className="text-xs text-(--color-text-secondary)">Lower: better picture, larger file. Start at {CRF_START[videoCodec]} for this codec.</span>
						</div>
						<Slider id="quality-crf" value={[crf]} min={15} max={45} step={1} onValueChange={([value]) => setCrf(value)} />
					</div>
				)}

				{workflow === "concatenate" && (
					<div className="space-y-3">
						<p className="text-sm font-medium text-(--color-text-primary)">Clips in playing order</p>
						{clips.map((clip, index) => (
							<div key={index} className="flex items-center gap-2">
								<Input aria-label={`Clip ${index + 1}`} value={clip} onChange={(event) => setClips((list) => list.map((name, i) => (i === index ? event.target.value : name)))} spellCheck={false} className="font-mono" />
								<Button type="button" size="sm" variant="ghost" aria-label={`Remove clip ${index + 1}`} disabled={clips.length <= 2} onClick={() => setClips((list) => list.filter((_, i) => i !== index))}>
									<Trash2 className="h-4 w-4" aria-hidden="true" />
								</Button>
							</div>
						))}
						<Button type="button" size="sm" variant="outline" onClick={() => setClips((list) => [...list, `clip${list.length + 1}.mp4`])}>
							<Plus className="h-4 w-4" aria-hidden="true" /> Add clip
						</Button>
					</div>
				)}
			</ToolPanel>

			{result.list !== undefined && (
				<ToolPanel>
					<ResultHeader title="First: list.txt">
						<CopyButton text={result.list} ariaLabel="Copy list.txt" />
						<SaveButton content={`${result.list}\n`} name="list.txt" label="Download list.txt" />
					</ResultHeader>
					<pre className={PRE_CLASS}>{result.list || "Add clip names above."}</pre>
					<p className="text-sm text-(--color-text-secondary)">Save this file in the folder with the clips, then run the command there.</p>
				</ToolPanel>
			)}

			<ToolPanel>
				<ResultHeader title="Command">
					<CopyButton text={hasError ? "" : result.command} label="Copy command" variant="default" />
				</ResultHeader>
				<pre className={PRE_CLASS} tabIndex={0} aria-label="FFmpeg command">{hasError ? "Correct the time above to get the command." : result.command}</pre>
				<NoteList notes={result.notes} />
				<p className="text-sm text-(--color-text-secondary)">
					Run it in a terminal, in the folder with your file. It writes a new file and leaves the original alone. FFmpeg has to be installed: <code className="font-mono">ffmpeg -version</code> shows whether it is.
				</p>
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="What each part does" />
				<dl className="space-y-3">
					{result.parts.map((part) => (
						<div key={part.flag} className="grid gap-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4">
							<dt className="font-mono text-sm text-(--color-text-primary) [overflow-wrap:anywhere]">{part.flag}</dt>
							<dd className="text-sm text-(--color-text-secondary)">{part.meaning}</dd>
						</div>
					))}
				</dl>
			</ToolPanel>
		</ToolShell>
	);
}
