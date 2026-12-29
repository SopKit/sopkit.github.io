import { describe, expect, test } from "bun:test";
import { buildFfmpeg, type FfmpegOptions, listLine, quoteName } from "@/lib/dev/ffmpeg-command";

const base: FfmpegOptions = {
	workflow: "convert",
	input: "input.mp4",
	videoCodec: "libx264",
	audioCodec: "aac",
	crf: 23,
	preset: "medium",
	width: "source",
	fps: "source",
	audioBitrate: "128k",
	start: "00:00:02",
	duration: "3",
	exactCut: false,
	gifFps: "12",
	gifWidth: "320",
	clips: ["clip1.mp4", "clip2.mp4"],
};
const command = (change: Partial<FfmpegOptions>) => buildFfmpeg({ ...base, ...change }).command;

describe("encoders get the options they accept", () => {
	test("H.264 as in the FFmpeg wiki", () => {
		expect(command({})).toBe("ffmpeg -i input.mp4 -c:v libx264 -crf 23 -preset medium -c:a aac -b:a 128k input_out.mp4");
	});
	test("VP9 has no -preset and needs -b:v 0; with Opus it goes into WebM", () => {
		const text = command({ videoCodec: "libvpx-vp9", crf: 31, audioCodec: "libopus" });
		expect(text).toContain("-crf 31 -b:v 0");
		expect(text).not.toContain("-preset");
		expect(text).toEndWith("input_out.webm");
	});
	test("SVT-AV1 takes a number for -preset", () => {
		expect(command({ videoCodec: "libsvtav1", crf: 35 })).toContain("-preset 6 ");
	});
	test("H.265 in MP4 carries the tag Apple players need", () => {
		expect(command({ videoCodec: "libx265", crf: 28 })).toContain("-tag:v hvc1");
	});
	test("a filter never meets stream copy", () => {
		expect(command({ videoCodec: "copy", width: "1280" })).toContain("-c:v libx264");
		for (const workflow of ["concatenate", "mute-video", "extract-audio", "frame-screenshot"] as const) {
			expect(command({ workflow, fps: "30", width: "1280" })).not.toContain("-vf");
		}
	});
});

describe("tasks", () => {
	test("muting copies the picture", () => {
		expect(command({ workflow: "mute-video", input: "talk.mkv" })).toBe("ffmpeg -i talk.mkv -c:v copy -an talk_muted.mkv");
	});
	test("resize always resizes", () => {
		expect(command({ workflow: "resize-scale" })).toContain('-vf "scale=1280:-2"');
	});
	test("extracting audio never asks for an encoder called none", () => {
		expect(command({ workflow: "extract-audio", audioCodec: "none" })).toBe("ffmpeg -i input.mp4 -vn -c:a copy input.m4a");
		expect(command({ workflow: "extract-audio", audioCodec: "libmp3lame", audioBitrate: "192k" })).toBe("ffmpeg -i input.mp4 -vn -c:a libmp3lame -b:a 192k input.mp3");
		expect(command({ workflow: "extract-audio", audioCodec: "copy", input: "a.webm" })).toEndWith("a.mka");
	});
	test("the output never has the name of the input", () => {
		expect(command({ workflow: "extract-audio", input: "song.m4a" })).toEndWith("song_audio.m4a");
	});
	test("trim: copy by default, encode for an exact cut", () => {
		expect(command({ workflow: "trim" })).toBe("ffmpeg -ss 00:00:02 -t 3 -i input.mp4 -c copy input_trimmed.mp4");
		expect(command({ workflow: "trim", exactCut: true })).toContain("-c:v libx264 -crf 23");
	});
});

test("names with spaces, dashes and quotes", () => {
	expect(quoteName("my clip.mp4")).toBe('"my clip.mp4"');
	expect(quoteName("C:\\Videos\\a.mp4")).toBe("C:\\Videos\\a.mp4");
	expect(quoteName("-a.mp4")).toBe("./-a.mp4");
	expect(listLine("it's.mp4")).toBe("file 'it'\\''s.mp4'");
	expect(command({ input: "my clip.mp4" })).toEndWith('"my clip_out.mp4"');
	expect(buildFfmpeg({ ...base, input: "a$b.mp4" }).notes.join()).toContain("Rename");
});
