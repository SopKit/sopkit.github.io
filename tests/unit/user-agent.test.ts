import { expect, test } from "bun:test";
import { readAgent } from "@/lib/text/dev/user-agent";

const cases: [string, Partial<ReturnType<typeof readAgent>>][] = [
	["Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1", { browser: "Safari on iPhone or iPad", version: "18.5", system: "iOS", systemVersion: "18.5", device: "Phone", engine: "WebKit" }],
	["Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1", { browser: "Google Chrome or another Chromium browser", system: "iPadOS", device: "Tablet", engine: "WebKit" }],
	["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15", { browser: "Safari", version: "17.4", system: "macOS", engine: "WebKit", device: "Computer" }],
	["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0", { browser: "Microsoft Edge", version: "142.0.0.0", system: "Windows", systemVersion: "10 or 11", engine: "Blink" }],
	["Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0", { browser: "Mozilla Firefox", version: "133.0", engine: "Gecko" }],
	["Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36", { browser: "Samsung Internet", version: "25.0", system: "Android", systemVersion: "14", model: "SM-S921B", device: "Phone" }],
	["Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36", { system: "Android", systemVersion: "10", model: "", device: "Tablet" }],
	["Mozilla/5.0 (Linux; Android 13; Pixel 7 Build/TQ3A.230805.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/116.0.0.0 Mobile Safari/537.36", { browser: "App with Android WebView", model: "Pixel 7", systemVersion: "13" }],
	["Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0", { browser: "Mozilla Firefox", system: "Android", systemVersion: "14", device: "Phone", model: "", engine: "Gecko" }],
	["Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36", { system: "ChromeOS" }],
	["Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 OPR/125.0.0.0", { browser: "Opera", system: "Linux" }],
	["Mozilla/5.0 (Windows NT 6.1; WOW64; Trident/7.0; rv:11.0) like Gecko", { browser: "Internet Explorer", version: "11.0", systemVersion: "7", engine: "Trident" }],
	["Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", { browser: "Googlebot (Google Search)", version: "2.1", device: "Robot" }],
	["Mozilla/5.0 (compatible; SomeNewBot/1.0; +https://example.com)", { browser: "SomeNewBot", device: "Robot" }],
	["curl/8.7.1", { browser: "curl", version: "8.7.1", device: "Program" }],
	["Mozilla/5.0 (Linux; Android 9; CUBOT X19 Build/PPR1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.91 Mobile Safari/537.36", { device: "Phone", model: "CUBOT X19" }],
];

test("user agents", () => {
	for (const [text, expected] of cases) expect({ text, ...readAgent(text) }).toMatchObject({ text, ...expected });
	expect(readAgent("hello").browser).toBe("Unknown");
	expect(() => readAgent(" ")).toThrow();
});
