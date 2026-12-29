/**
 * Builds FFmpeg command lines from plain choices.
 *
 * Every shape below was run with FFmpeg 8.0 on a sample clip. The traps this
 * avoids: libsvtav1 takes numbers for -preset, libvpx-vp9 has no -preset and
 * needs -b:v 0 for constant quality, filters cannot be combined with stream
 * copy, and a name with a space must be quoted.
 */

export type Workflow = "convert" | "compress" | "trim" | "extract-audio" | "make-gif" | "resize-scale" | "mute-video" | "frame-screenshot" | "concatenate";
export type VideoCodec = "libx264" | "libx265" | "libvpx-vp9" | "libsvtav1" | "copy";
export type AudioCodec = "aac" | "libmp3lame" | "libopus" | "copy" | "none";
export type Preset = "ultrafast" | "superfast" | "veryfast" | "faster" | "fast" | "medium" | "slow" | "slower" | "veryslow";

export interface FfmpegOptions {
	workflow: Workflow;
	input: string;
	videoCodec: VideoCodec;
	audioCodec: AudioCodec;
	crf: number;
	preset: Preset;
	/** Output width in pixels, or "source". The height follows. */
	width: string;
	fps: string;
	audioBitrate: string;
	start: string;
	/** Seconds. */
	duration: string;
	/** Trim by copying (cuts at keyframes) or by encoding again (cuts at the exact time). */
	exactCut: boolean;
	gifFps: string;
	gifWidth: string;
	clips: string[];
}

export interface CommandPart {
	flag: string;
	meaning: string;
}

export interface FfmpegCommand {
	command: string;
	output: string;
	parts: CommandPart[];
	/** Contents of list.txt when clips are joined. */
	list?: string;
	notes: string[];
}

/** A sensible starting quality per encoder: the x264 and x265 defaults, the VP9 guide's value for 1080p, the SVT-AV1 default. */
export const CRF_START: Record<Exclude<VideoCodec, "copy">, number> = { libx264: 23, libx265: 28, "libvpx-vp9": 31, libsvtav1: 35 };

const AV1_PRESET: Record<Preset, number> = { ultrafast: 12, superfast: 11, veryfast: 10, faster: 9, fast: 8, medium: 6, slow: 5, slower: 4, veryslow: 3 };
const VP9_SPEED: Record<Preset, number> = { ultrafast: 5, superfast: 5, veryfast: 5, faster: 4, fast: 3, medium: 2, slow: 1, slower: 1, veryslow: 0 };
const CODEC_NAMES: Record<VideoCodec | AudioCodec, string> = {
	libx264: "H.264",
	libx265: "H.265 (HEVC)",
	"libvpx-vp9": "VP9",
	libsvtav1: "AV1",
	aac: "AAC",
	libmp3lame: "MP3",
	libopus: "Opus",
	copy: "copy",
	none: "no audio",
};

/** Double quotes work in bash, PowerShell and the Windows prompt alike. */
export function quoteName(name: string): string {
	const safe = name.startsWith("-") ? `./${name}` : name;
	return /^[\w./\\:%+=@,-]+$/.test(safe) ? safe : `"${safe}"`;
}

function splitName(name: string): { base: string; extension: string } {
	const slash = Math.max(name.lastIndexOf("/"), name.lastIndexOf("\\"));
	const dot = name.lastIndexOf(".");
	return dot > slash + 1 ? { base: name.slice(0, dot), extension: name.slice(dot).toLowerCase() } : { base: name, extension: "" };
}

/** One line of a concat list. Inside single quotes a quote is written '\''. */
export const listLine = (name: string) => `file '${name.replace(/'/g, "'\\''")}'`;

function videoFlags({ videoCodec, crf, preset }: FfmpegOptions, filtered: boolean): { flags: CommandPart[]; codec: VideoCodec } {
	const codec = videoCodec === "copy" && filtered ? "libx264" : videoCodec;
	if (codec === "copy") return { codec, flags: [{ flag: "-c:v copy", meaning: "keep the video stream as it is: fast, and no quality is lost" }] };
	const quality = videoCodec === "copy" ? CRF_START.libx264 : crf;
	const flags: CommandPart[] = [
		{ flag: `-c:v ${codec}`, meaning: `encode the picture as ${CODEC_NAMES[codec]}${videoCodec === "copy" ? ", because a filter cannot be used with stream copy" : ""}` },
		{ flag: `-crf ${quality}`, meaning: "constant quality: a lower number means a better picture and a larger file" },
	];
	if (codec === "libvpx-vp9") {
		flags.push(
			{ flag: "-b:v 0", meaning: "needed with VP9, otherwise a bitrate limit applies as well and -crf is not the only control" },
			{ flag: `-deadline good -cpu-used ${VP9_SPEED[preset]}`, meaning: `encoding speed, 0 slowest to 5 fastest; VP9 has no -preset, so "${preset}" becomes ${VP9_SPEED[preset]}` },
			{ flag: "-row-mt 1", meaning: "use more processor cores" },
		);
	} else if (codec === "libsvtav1") {
		flags.push({ flag: `-preset ${AV1_PRESET[preset]}`, meaning: `encoding speed as a number, because SVT-AV1 does not know names; "${preset}" becomes ${AV1_PRESET[preset]}, and lower is slower and smaller` });
	} else {
		flags.push({ flag: `-preset ${preset}`, meaning: "encoding speed: slower presets give a smaller file at the same quality" });
		if (codec === "libx265") flags.push({ flag: "-tag:v hvc1", meaning: "the label Apple players look for before they open H.265 in MP4" });
	}
	return { codec, flags };
}

function audioFlags({ audioCodec, audioBitrate }: FfmpegOptions): CommandPart[] {
	if (audioCodec === "none") return [{ flag: "-an", meaning: "leave the sound out" }];
	if (audioCodec === "copy") return [{ flag: "-c:a copy", meaning: "keep the audio stream as it is" }];
	return [
		{ flag: `-c:a ${audioCodec}`, meaning: `encode the sound as ${CODEC_NAMES[audioCodec]}` },
		{ flag: `-b:a ${audioBitrate}`, meaning: "audio bitrate" },
	];
}

/** WebM takes VP9 or AV1 with Opus. Everything else here goes into MP4. */
function extensionFor(video: VideoCodec, audio: AudioCodec): string {
	return (video === "libvpx-vp9" || video === "libsvtav1") && (audio === "libopus" || audio === "none") ? ".webm" : ".mp4";
}

export function buildFfmpeg(options: FfmpegOptions): FfmpegCommand {
	const input = options.input.trim() || "input.mp4";
	const { base, extension } = splitName(input);
	const sameType = extension || ".mp4";
	const read: CommandPart = { flag: `-i ${quoteName(input)}`, meaning: "the file to read" };
	const notes: string[] = [];
	const finish = (parts: CommandPart[], output: string, meaning: string, extra: Partial<FfmpegCommand> = {}): FfmpegCommand => {
		if (/["$`]/.test(input + options.clips.join(""))) notes.push('A file name contains ", $ or `, which a terminal reads as code. Rename the file first.');
		const all = [...parts, { flag: quoteName(output), meaning }];
		return { command: `ffmpeg ${all.map((part) => part.flag).join(" ")}`, output, parts: all, notes, ...extra };
	};
	const seek = (): CommandPart[] => [
		{ flag: `-ss ${options.start || "00:00:00"}`, meaning: "start here; in front of -i it jumps to the place instead of reading everything before it" },
	];
	const length: CommandPart = { flag: `-t ${options.duration || "5"}`, meaning: "read this many seconds" };

	const filters: string[] = [];
	const width = options.workflow === "resize-scale" && options.width === "source" ? "1280" : options.width;
	const canFilter = ["convert", "compress", "resize-scale"].includes(options.workflow) || (options.workflow === "trim" && options.exactCut);
	if (canFilter && options.workflow !== "trim" && width !== "source") filters.push(`scale=${width}:-2`);
	if (canFilter && options.fps !== "source") filters.push(`fps=${options.fps}`);
	const filterPart: CommandPart[] = filters.length
		? [{ flag: `-vf "${filters.join(",")}"`, meaning: `${filters.some((name) => name.startsWith("scale")) ? "resize to this width; -2 keeps the shape and an even height" : ""}${filters.length > 1 ? ", then " : ""}${options.fps !== "source" ? `change to ${options.fps} frames per second` : ""}` }]
		: [];

	switch (options.workflow) {
		case "extract-audio": {
			const codec = options.audioCodec === "none" ? "copy" : options.audioCodec;
			const isMp4 = [".mp4", ".mov", ".m4v", ".3gp", ".m4a"].includes(sameType);
			const type = codec === "libmp3lame" ? ".mp3" : codec === "libopus" ? ".opus" : codec === "aac" || isMp4 ? ".m4a" : ".mka";
			if (codec === "copy") notes.push(type === ".m4a" ? "Copying into .m4a works when the video's sound is AAC, which is usual for MP4 and MOV. If FFmpeg refuses, change the ending to .mka." : "An .mka file can hold any audio codec, so the copy works whatever the sound is.");
			const output = `${base}${type}` === input ? `${base}_audio${type}` : `${base}${type}`;
			return finish([read, { flag: "-vn", meaning: "leave the picture out" }, ...audioFlags({ ...options, audioCodec: codec })], output, "the sound on its own");
		}
		case "mute-video":
			return finish(
				[read, { flag: "-c:v copy", meaning: "keep the picture as it is, so this takes seconds and loses no quality" }, { flag: "-an", meaning: "leave the sound out: this is what mutes the video" }],
				`${base}_muted${sameType}`,
				"the silent copy",
			);
		case "frame-screenshot":
			return finish(
				[...seek(), read, { flag: "-frames:v 1", meaning: "stop after one picture" }, { flag: "-update 1", meaning: "write to one fixed name instead of a numbered series" }],
				`${base}_frame.png`,
				"the picture, at the full size of the video",
			);
		case "make-gif": {
			const steps = `fps=${options.gifFps},scale=${options.gifWidth}:-2:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse`;
			return finish(
				[
					...seek(),
					length,
					read,
					{ flag: `-vf "${steps}"`, meaning: `take ${options.gifFps} frames per second, resize to ${options.gifWidth} px wide, work out the 256 colours that suit this clip, and use them` },
					{ flag: "-loop 0", meaning: "repeat for ever" },
				],
				`${base}.gif`,
				"the animated GIF",
			);
		}
		case "concatenate": {
			const clips = options.clips.map((clip) => clip.trim()).filter(Boolean);
			if (clips.length < 2) notes.push("Add at least two clips.");
			if (new Set(clips.map((clip) => splitName(clip).extension)).size > 1) notes.push("These clips have different types. Convert them to one format, size and frame rate first, or the joined file will not play properly.");
			return finish(
				[
					{ flag: "-f concat", meaning: "read a list of clips instead of one file" },
					{ flag: "-safe 0", meaning: "accept full paths and unusual names in the list" },
					{ flag: "-i list.txt", meaning: "the list of clips, one line each" },
					{ flag: "-c copy", meaning: "join without encoding again; every clip must have the same codecs, size and frame rate" },
				],
				`joined${splitName(clips[0] ?? "").extension || ".mp4"}`,
				"the joined video",
				{ list: clips.map(listLine).join("\n") },
			);
		}
		case "trim": {
			if (!options.exactCut) {
				notes.push("A copied cut can only begin on a keyframe, so the clip may start a few seconds early. Turn on Exact cut if that matters.");
				return finish([...seek(), length, read, { flag: "-c copy", meaning: "copy picture and sound without encoding: instant, and no quality is lost" }], `${base}_trimmed${sameType}`, "the clip");
			}
			const { flags, codec } = videoFlags({ ...options, videoCodec: options.videoCodec === "copy" ? "libx264" : options.videoCodec, crf: options.videoCodec === "copy" ? CRF_START.libx264 : options.crf }, filters.length > 0);
			return finish([...seek(), length, read, ...filterPart, ...flags, ...audioFlags(options)], `${base}_trimmed${extensionFor(codec, options.audioCodec)}`, "the clip");
		}
		default: {
			const { flags, codec } = videoFlags(options, filters.length > 0);
			if (options.workflow === "compress" && codec === "copy") notes.push("Copy keeps the video exactly as it is, so the file will not get smaller. Choose H.264 or H.265 to compress.");
			const suffix = { convert: "_out", compress: "_compressed", "resize-scale": "_resized" }[options.workflow as "convert" | "compress" | "resize-scale"];
			return finish([read, ...filterPart, ...flags, ...audioFlags(options)], `${base}${suffix}${extensionFor(codec, options.audioCodec)}`, "the new file");
		}
	}
}
