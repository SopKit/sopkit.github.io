import { describe, expect, it } from "bun:test";
import { parse as parseDotenv } from "dotenv";
import { parse as parseYaml } from "yaml";
import { parseEnv, writeEnv } from "../../src/lib/dev/env-file";
import { describeResponse, explainFailure, prepareRequest } from "../../src/lib/dev/http-send";
import { screenReport, shapeOf } from "../../src/lib/dev/screen-info";
import { decodeSnowflake, EPOCHS, findSnowflake, smallestId } from "../../src/lib/dev/snowflake";
import { readVideoId } from "../../src/lib/social/youtube-thumbnail";
import { explainAgent, hintHeaders, identifyBrowser } from "../../src/lib/text/dev/client-hints";
import { decodeUrl, encodeUrl } from "../../src/lib/text/url-codec";
import { fromPunycode, readableHost, readUrl } from "../../src/lib/text/url-parts";
import { analyticsChannel, tagAddress, utmNotes, type UtmValues } from "../../src/lib/text/utm";
import { readWaNumber, waLink } from "../../src/lib/text/wa-link";

const utm = (values: Partial<UtmValues>): UtmValues => ({ source: "", medium: "", campaign: "", id: "", term: "", content: "", ...values });

describe("url encode and decode", () => {
	it("matches the reserved characters table of MDN", () => {
		expect(encodeUrl(";/?:@&=+$,#", "address")).toBe(";/?:@&=+$,#");
		expect(encodeUrl(";/?:@&=+$,#", "value")).toBe("%3B%2F%3F%3A%40%26%3D%2B%24%2C%23");
		expect(encodeUrl("ABC abc 123", "value")).toBe("ABC%20abc%20123");
		expect(encodeUrl("a b", "form")).toBe("a+b");
	});
	it("does not encode an address twice", () => {
		expect(encodeUrl("https://example.com/a%20b c", "address")).toBe("https://example.com/a%20b%20c");
	});
	it("survives broken codes", () => {
		const result = decodeUrl("100% sure %zz caf%C3%A9", true);
		expect(result.text).toBe("100% sure %zz café");
		expect(result.stray).toBe(2);
	});
});

describe("url parser", () => {
	it("names every part", () => {
		const report = readUrl("https://user:pa%40ss@shop.example.com:8443/a%20b?q=red+shoes&size=7&size=8#reviews")!;
		const value = (label: string) => report.parts.find((part) => part.label === label)?.value;
		expect([value("Scheme"), value("User name"), value("Password"), value("Host"), value("Port"), value("Path"), value("Fragment")]).toEqual(["https", "user", "pa@ss", "shop.example.com", "8443", "/a%20b", "#reviews"]);
		expect(report.params).toEqual([{ name: "q", value: "red shoes" }, { name: "size", value: "7" }, { name: "size", value: "8" }]);
		expect(report.notes.some((note) => note.startsWith("Repeated: size"))).toBe(true);
	});
	it("accepts an address without a scheme and refuses text", () => {
		expect(readUrl("example.com/path")!.href).toBe("https://example.com/path");
		expect(readUrl("localhost:3000/x")!.parts.find((part) => part.label === "Port")?.value).toBe("3000");
		expect(() => readUrl("not a url")).toThrow("not a complete address");
		expect(() => readUrl("https://bad host.com/")).toThrow("space");
		expect(() => readUrl("https://example.com:99999/")).toThrow("65535");
		expect(readUrl("  ")).toBeNull();
	});
	it("reads punycode (samples of RFC 3492 and known names)", () => {
		expect(fromPunycode("mnchen-3ya")).toBe("münchen");
		expect(fromPunycode("ihqwcrb4cv8a8dqg056pqjye")).toBe("他们为什么不说中文");
		expect(fromPunycode("4dbcagdahymbxekheh6e0a7fei0b")).toBe("למההםפשוטלאמדבריםעברית");
		expect(readableHost("xn--mnchen-3ya.de")).toBe("münchen.de");
		expect(readableHost("xn--80ak6aa92e.com")).toBe("аррӏе.com");
	});
});

describe("campaign links", () => {
	it("leaves the rest of the address as it was", () => {
		expect(tagAddress("https://example.com/landing?ref=a%20b&x#/app", utm({ source: "news letter", medium: "email", campaign: "sale" }))).toBe("https://example.com/landing?ref=a%20b&x&utm_source=news%20letter&utm_medium=email&utm_campaign=sale#/app");
	});
	it("replaces older parameters and keeps those that are not filled in", () => {
		expect(tagAddress("example.com?utm_source=old&utm_term=shoes", utm({ source: "new" }))).toBe("https://example.com/?utm_term=shoes&utm_source=new");
	});
	it("writes tidy values", () => {
		expect(tagAddress("https://example.com/", utm({ campaign: " Spring Sale " }), { tidy: true })).toBe("https://example.com/?utm_campaign=spring_sale");
	});
	it("refuses what is not a web address", () => {
		for (const text of ["bad url here", "mailto:a@example.com", "hello", "https://%%", ""]) expect(() => tagAddress(text, utm({}))).toThrow();
	});
	it("follows the channel list of Google", () => {
		expect(analyticsChannel("newsletter", "email")).toBe("Email");
		expect(analyticsChannel("google", "cpc")).toContain("Paid Search");
		expect(analyticsChannel("x", "banner")).toBe("Display");
		expect(analyticsChannel("instagram", "social")).toBe("Organic Social");
		expect(analyticsChannel("flyer", "qr")).toBe("Unassigned");
	});
	it("warns about gaps and personal data", () => {
		const notes = utmNotes(utm({ source: "ann@example.com" }), ["https://example.com/"], false).join(" ");
		expect(notes).toContain("utm_medium, utm_campaign");
		expect(notes).toContain("personal data");
	});
});

describe("whatsapp links", () => {
	const digits = async (code: string, phone: string) => (await readWaNumber(code, phone)).digits;
	it("writes the number as WhatsApp wants it", async () => {
		expect(await digits("91", "098765 43210")).toBe("919876543210");
		expect(await digits("91", "+91 98765-43210")).toBe("919876543210");
		expect(await digits("91", "0091 98765 43210")).toBe("919876543210");
		expect(await digits("91", "919876543210")).toBe("919876543210");
		expect(await digits("44", "(07911) 123456")).toBe("447911123456");
		expect(await digits("1", "(202) 555-0143")).toBe("12025550143");
	});
	it("keeps a leading zero that belongs to the number, as in Italy", async () => {
		expect(await digits("39", "06 6982")).toBe("39066982");
	});
	it("adds the 9 of Argentina and the 1 of Mexico", async () => {
		expect(await digits("54", "11 15-2345-6789")).toBe("5491123456789");
		expect(await digits("54", "11 2345 6789")).toBe("5491123456789");
		expect(await digits("52", "55 1234 5678")).toBe("5215512345678");
		expect(await digits("52", "1 55 1234 5678")).toBe("5215512345678");
	});
	it("explains what is wrong", async () => {
		expect((await readWaNumber("91", "12")).problem).toContain("digits");
		expect((await readWaNumber("", "9876543210")).problem).toContain("country code");
		expect((await readWaNumber("91", "")).problem).toBe("");
	});
	it("builds links with and without a number", () => {
		expect(waLink("919876543210", "Hi & hello?\nnew line")).toBe("https://wa.me/919876543210?text=Hi%20%26%20hello%3F%0Anew%20line");
		expect(waLink("", "Hi")).toBe("https://wa.me/?text=Hi");
		expect(waLink("919876543210", " ")).toBe("https://wa.me/919876543210");
		expect(waLink("", "")).toBe("");
	});
});

describe("snowflakes", () => {
	it("reads the example of the Discord documentation", () => {
		const read = decodeSnowflake("175928847299117063", EPOCHS.discord);
		expect(new Date(read.time).toISOString()).toBe("2016-04-30T11:18:25.796Z");
		expect([read.high, read.low, read.sequence]).toEqual([1, 0, 7]);
	});
	it("builds the smallest ID of a moment, and reads it back", () => {
		const time = Date.UTC(2026, 0, 1);
		const id = smallestId(time, EPOCHS.discord);
		// Worked out apart from this code: (1767225600000 - 1420070400000) × 4194304
		expect(id).toBe("1456074443980800000");
		expect(decodeSnowflake(id, EPOCHS.discord).time).toBe(time);
		expect(() => smallestId(Date.UTC(2014, 0, 1), EPOCHS.discord)).toThrow("before");
	});
	it("finds the ID in a link", () => {
		expect(findSnowflake("https://x.com/user/status/1234567890123456789?s=20")).toEqual({ id: "1234567890123456789", kind: "x" });
		expect(findSnowflake("https://discord.com/channels/197038439483310086/175928847299117063/175928847299117064")).toEqual({ id: "175928847299117064", kind: "discord" });
		expect(findSnowflake("<@175928847299117063>")).toEqual({ id: "175928847299117063", kind: "discord" });
	});
	it("warns about small numbers and refuses impossible ones", () => {
		expect(decodeSnowflake("20", EPOCHS.x).notes).toHaveLength(1);
		expect(() => decodeSnowflake("99999999999999999999", EPOCHS.x)).toThrow("too large");
		expect(() => decodeSnowflake("12a", EPOCHS.x)).toThrow("digits");
	});
});

describe(".env files", () => {
	const values = (text: string) => Object.fromEntries(parseEnv(text).entries.map(({ name, value }) => [name, value]));
	const sample = "# note\nA=1\nexport B = two words   # why\nC=\"x # y\" # z\nD='a$b'\nE=\nF=\"one\\ntwo\"\nG=\"first\nsecond\"\nH=`q\"q`\n";
	it("agrees with the dotenv package", () => {
		expect(values(sample)).toEqual(parseDotenv(sample));
	});
	it("reports broken lines and repeats", () => {
		const read = parseEnv("GOOD=1\nno equals\n1BAD=2\nGOOD=3\nX=a#b\nY=${GOOD}\nOPEN=\"abc");
		expect(read.problems).toHaveLength(3);
		expect(read.entries.find((entry) => entry.name === "GOOD")?.value).toBe("3");
		expect(read.notes.join(" ")).toContain("GOOD is set more than once");
		expect(read.notes.join(" ")).toContain("X, as in Docker Compose");
		expect(read.notes.join(" ")).toContain("Y: a name after $");
	});
	it("writes YAML that gives the same values back", () => {
		const entries = parseEnv("P='pa$$word'\nQ='$(HOME)'\nNO=yes\nT=\"a\\tb\"\nU=012").entries;
		const compose = parseYaml(writeEnv(entries, "compose").text).environment;
		expect(compose).toEqual({ P: "pa$$$$word", Q: "$$(HOME)", NO: "yes", T: "a\tb", U: "012" });
		expect(parseYaml(writeEnv(entries, "k8s").text).env[1]).toEqual({ name: "Q", value: "$$(HOME)" });
		expect(parseYaml(writeEnv(entries, "secret").text).stringData.P).toBe("pa$$word");
	});
	it("quotes for shells", () => {
		const entries = parseEnv("A=\"it's $5\"").entries;
		expect(writeEnv(entries, "shell").text).toBe("export A='it'\\''s $5'");
		expect(writeEnv(entries, "powershell").text).toBe("$env:A = 'it''s $5'");
		expect(writeEnv(entries, "envfile").text).toBe("A=it's $5");
	});
});

describe("browser identity", () => {
	const chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
	const brands = [{ brand: "Chromium", version: "142.0.7444.60" }, { brand: "Google Chrome", version: "142.0.7444.60" }, { brand: "Not_A Brand", version: "99.0.0.0" }];
	it("tells Windows 11 from Windows 10 with client hints", () => {
		const eleven = identifyBrowser(chrome, { fullVersionList: brands, platform: "Windows", platformVersion: "15.0.0", architecture: "x86", bitness: "64", mobile: false });
		expect([eleven.browser, eleven.version, eleven.system, eleven.processor]).toEqual(["Google Chrome", "142.0.7444.60", "Windows 11", "Intel or AMD (x86) 64-bit"]);
		expect(identifyBrowser(chrome, { fullVersionList: brands, platform: "Windows", platformVersion: "10.0.0" }).system).toBe("Windows 10");
	});
	it("says what Firefox and Safari hide", () => {
		const firefox = identifyBrowser("Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:145.0) Gecko/20100101 Firefox/145.0", null);
		expect(firefox.browser).toBe("Mozilla Firefox");
		expect(firefox.hidden.join(" ")).toContain("Windows 11");
		const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15";
		expect(identifyBrowser(mac, null).system).toBe("macOS");
		expect(identifyBrowser(mac, null, { touchPoints: 5 }).system).toBe("iPadOS");
		const phone = identifyBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1", null);
		expect(phone.system).toBe("iOS 26 or later");
	});
	it("knows Brave, Edge and Android", () => {
		expect(identifyBrowser(chrome, null, { isBrave: true }).browser).toBe("Brave");
		expect(identifyBrowser(`${chrome} Edg/142.0.0.0`, { brands: [{ brand: "Microsoft Edge", version: "142" }], platform: "Windows" }).browser).toBe("Microsoft Edge");
		const android = identifyBrowser("Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36", { fullVersionList: brands, platform: "Android", platformVersion: "16.0.0", model: "Pixel 9", mobile: true });
		expect([android.system, android.model, android.device]).toEqual(["Android 16", "Pixel 9", "Phone"]);
	});
	it("writes the headers and explains the line", () => {
		expect(hintHeaders({ brands: [{ brand: "Chromium", version: "142" }], mobile: false, platform: "Windows" }).always).toEqual(['Sec-CH-UA: "Chromium";v="142"', "Sec-CH-UA-Mobile: ?0", 'Sec-CH-UA-Platform: "Windows"']);
		expect(explainAgent(chrome).map(({ piece }) => piece)).toEqual(["Mozilla/5.0", "(Windows NT 10.0; Win64; x64)", "AppleWebKit/537.36", "(KHTML, like Gecko)", "Chrome/142.0.0.0", "Safari/537.36"]);
		expect(explainAgent("")).toEqual([]);
	});
});

describe("screen", () => {
	it("undoes display scaling", () => {
		expect(screenReport({ width: 1536, height: 864, ratio: 1.25 })).toMatchObject({ width: 1920, height: 1080, name: "Full HD, 1080p", shape: "16:9", scale: 1.25, zoom: 1 });
		expect(screenReport({ width: 1093, height: 614, ratio: 1.25 })).toMatchObject({ width: 1366, height: 768 });
		expect(screenReport({ width: 393, height: 852, ratio: 3 })).toMatchObject({ width: 1179, height: 2556, shape: "19.5:9" });
	});
	it("takes page zoom out in Chromium", () => {
		expect(screenReport({ width: 1920, height: 1080, ratio: 1.1, inner: 1745, outer: 1920, chromium: true })).toMatchObject({ width: 1920, height: 1080, zoom: 1.1 });
		expect(screenReport({ width: 1280, height: 720, ratio: 1.5, inner: 853, outer: 1280, chromium: true })).toMatchObject({ width: 1280, height: 720, zoom: 1.5 });
		// A side panel, not a zoom.
		expect(screenReport({ width: 1920, height: 1080, ratio: 1, inner: 1536, outer: 1920, chromium: true })).toMatchObject({ width: 1920, height: 1080, zoom: 1 });
	});
	it("names the shape", () => {
		expect(shapeOf(3440, 1440)).toBe("about 21:9");
		expect(shapeOf(1080, 2400)).toBe("20:9");
	});
});

describe("http client", () => {
	const request = { url: "https://api.example.com/items", method: "POST", headers: "", body: '{"a":1}' };
	it("tells what the browser will not send", () => {
		const { options, notes } = prepareRequest({ ...request, headers: "Cookie: a=b\nX-Test: 1" }, true);
		expect(options.headers).toEqual([["X-Test", "1"]]);
		expect(notes.join(" ")).toContain("Cookie was not sent");
		expect(notes.join(" ")).toContain("Content-Type: application/json");
	});
	it("refuses what cannot work", () => {
		expect(() => prepareRequest({ ...request, url: "http://api.example.com" }, true)).toThrow("https");
		expect(prepareRequest({ ...request, url: "http://localhost:3000/a" }, true).url).toBe("http://localhost:3000/a");
		expect(() => prepareRequest({ ...request, url: "not a url" }, true)).toThrow("complete address");
		expect(() => prepareRequest({ ...request, headers: "nonsense" }, true)).toThrow("line 1");
	});
	it("explains a blocked answer", () => {
		expect(explainFailure(new TypeError("Failed to fetch"), request.url)).toContain("CORS");
	});
	it("shows JSON with line breaks, but never changes long numbers", () => {
		const response = { status: 200, statusText: "", headers: [["content-type", "application/json"]] as [string, string][], url: request.url, redirected: false };
		expect(describeResponse(response, '{"a":1}', 12.4, [])[2].text).toBe('{\n  "a": 1\n}');
		expect(describeResponse(response, '{"id":175928847299117063}', 1, [])[2].text).toBe('{"id":175928847299117063}');
		expect(describeResponse(response, '{"a":1}', 12.4, [])[0].text).toBe("HTTP 200\n12 ms, 7 bytes");
	});
});

describe("youtube links", () => {
	it("finds the ID in every kind of link", () => {
		for (const link of ["dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ?si=x", "https://www.youtube.com/watch?list=PL1&v=dQw4w9WgXcQ", "youtube.com/shorts/dQw4w9WgXcQ", "https://m.youtube.com/live/dQw4w9WgXcQ?t=5"]) expect(readVideoId(link)).toBe("dQw4w9WgXcQ");
		expect(readVideoId("https://example.com/watch?v=dQw4w9WgXcQ")).toBe("");
	});
});
