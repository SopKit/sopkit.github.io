import { describe, expect, test } from "bun:test";
import { embedAddress, embedCode, formatTime, parseChannel, parseTime, parseVideo, subscribeLink, timeLinks } from "@/lib/youtube/links";

const ID = "jNQXAC9IVRw";
const CHANNEL = "UCBR8-60-B28hp2BmDPdntcQ";

describe("youtube-timestamp-link-generator", () => {
	test("reads times", () => {
		expect(["90", "90s", "1m30s", "1:30", "0:01:30"].map(parseTime)).toEqual([90, 90, 90, 90, 90]);
		expect(parseTime("1:02:03")).toBe(3723);
		expect(parseTime("1h2m3s")).toBe(3723);
		expect(parseTime("90:00")).toBe(5400);
		for (const wrong of ["", "1:75", "abc", "1:2:3:4", "h", "1:99:00"]) expect(parseTime(wrong)).toBeNull();
	});
	test("writes times as YouTube does", () => {
		expect([5, 90, 3723].map(formatTime)).toEqual(["0:05", "1:30", "1:02:03"]);
	});
	test("finds the video in every kind of address", () => {
		for (const address of [
			`https://www.youtube.com/watch?v=${ID}`,
			`https://youtu.be/${ID}?si=abc`,
			`youtube.com/watch?feature=share&v=${ID}`,
			`https://m.youtube.com/shorts/${ID}`,
			`https://www.youtube.com/live/${ID}?feature=share`,
			`https://music.youtube.com/watch?v=${ID}&list=RD`,
			`<iframe src="https://www.youtube-nocookie.com/embed/${ID}?rel=0&amp;start=4"></iframe>`,
			ID,
		])
			expect(parseVideo(address)?.id).toBe(ID);
		for (const wrong of ["", "https://vimeo.com/1", "https://www.youtube.com/@YouTube", "https://notyoutube.com/watch?v=jNQXAC9IVRw", "https://youtu.be/short"]) expect(parseVideo(wrong)).toBeNull();
	});
	test("keeps the time already in the link", () => {
		expect(parseVideo(`https://youtu.be/${ID}?t=1m5s`)?.start).toBe(65);
		expect(parseVideo(`https://www.youtube.com/watch?v=${ID}#t=12`)?.start).toBe(12);
	});
	test("links", () => {
		expect(timeLinks(ID, 5, 9)).toEqual({
			short: `https://youtu.be/${ID}?t=5`,
			full: `https://www.youtube.com/watch?v=${ID}&t=5s`,
			written: "0:05",
			embed: `https://www.youtube-nocookie.com/embed/${ID}?start=5&end=9`,
		});
		expect(timeLinks(ID, 0).short).toBe(`https://youtu.be/${ID}`);
	});
});

describe("youtube-embed-code-generator", () => {
	const base = { id: ID, start: 0, end: null, playlist: null, privacy: true, controls: true, loop: false, autoplay: false, captions: false };
	test("one video repeats only with itself as its playlist (player_parameters)", () => {
		expect(embedAddress({ ...base, loop: true })).toBe(`https://www.youtube-nocookie.com/embed/${ID}?loop=1&playlist=${ID}`);
		expect(embedAddress({ ...base, privacy: false, controls: false, autoplay: true, start: 90 })).toBe(`https://www.youtube.com/embed/${ID}?start=90&controls=0&autoplay=1&mute=1`);
	});
	test("the code keeps the referrer and escapes the title", () => {
		const code = embedCode(embedAddress({ ...base, start: 5, captions: true }), { responsive: true, width: 16, height: 9, title: 'A "quoted" <title>' });
		expect(code).toContain('referrerpolicy="strict-origin-when-cross-origin"');
		expect(code).toContain("?start=5&amp;cc_load_policy=1");
		expect(code).toContain('title="A &quot;quoted&quot; &lt;title&gt;"');
		expect(code).toContain("aspect-ratio:16/9");
	});
});

describe("youtube-subscribe-link-generator", () => {
	const url = (value: string) => {
		const result = parseChannel(value);
		return "url" in result ? result.url : result.error;
	};
	test("a channel ID needs /channel/, a handle needs @", () => {
		expect(url(CHANNEL)).toBe(`https://www.youtube.com/channel/${CHANNEL}`);
		expect(url("@YouTube")).toBe("https://www.youtube.com/@YouTube");
		expect(url("YouTube")).toBe("https://www.youtube.com/@YouTube");
		expect(subscribeLink(url("@YouTube"))).toBe("https://www.youtube.com/@YouTube?sub_confirmation=1");
	});
	test("addresses lose their tabs and tracking", () => {
		expect(url("https://www.youtube.com/@YouTube/videos?si=x")).toBe("https://www.youtube.com/@YouTube");
		expect(url(`youtube.com/channel/${CHANNEL}/about`)).toBe(`https://www.youtube.com/channel/${CHANNEL}`);
		expect(url("https://youtube.com/c/SomeName?sub_confirmation=1")).toBe("https://www.youtube.com/c/SomeName");
	});
	test("says what is wrong", () => {
		expect(url(`https://youtu.be/${ID}`)).toContain("This is a video");
		expect(url("My Channel Name")).toContain("no spaces");
		expect(url("https://example.com/@x")).toContain("not a YouTube address");
		expect(url("")).toContain("Type a handle");
	});
});
