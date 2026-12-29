import type { ManualToolContent } from "../../tool-manual-content";

// Written from InternetSpeedTestTool.tsx and src/lib/network/speed.ts.
// Needs: help.netflix.com/en/node/306, Zoom KB0060748 (bandwidth) and KB0070504 (latency, jitter).
export const content: ManualToolContent = {
	whatItIs: `Press Start test to measure your download speed, upload speed and ping. The test takes about 20 seconds and uses up to 99 MB of data. With Use less data switched on it is at most 15 MB, which is worth doing on a mobile plan.

## Who is on the other end

The test data goes to and from speed.cloudflare.com, the test servers of Cloudflare. They receive your IP address, as any website does, and they send meaningless bytes. Your result is shown only on this page. If something blocks that address, the test stops and says so. It never fills in an estimate.

## What each number means

- Download is how fast data reaches you. Video, web pages and updates depend on it.
- Upload is how fast you send. It decides how you look on a video call and how long a backup takes.
- Ping is the time for a small request to go there and back, in milliseconds. It is the middle value of ten tries. The first request is left out because it also has to open the connection.
- Jitter is how much the ping changes from one try to the next. High jitter makes voices break up even when the speed is fine.

Zoom recommends a latency of 150 ms or less and jitter of 40 ms or less.

## Megabits and megabytes

Providers sell megabits per second, and download windows usually show megabytes per second. Eight megabits make one megabyte, so 40 Mbps is 5 MB per second and a 1 GB file needs 200 seconds. The page works this out from your own result.

## How it is measured

Four downloads run at the same time for up to eight seconds. A connection starts slowly and speeds up, so the first quarter of that time is not counted. Uploads use random data in growing pieces, which stops anything on the way from compressing it.

## Slower than you pay for?

The test sees the slowest link between this browser and Cloudflare, and that is often the Wi-Fi. Stand next to the router and test again, then once more with a cable. If the cable is fast, the wireless signal is the problem. If both are slow, test at another time of day: a dip every evening points to the provider. A VPN, another person's video stream or a busy laptop also lower the result.

One run is a snapshot. Take three before you complain to your provider.`,
	features: [
		"Download, upload, ping and jitter from data that was really transferred",
		"Clear message when the test server cannot be reached",
		"Use less data switch for mobile plans",
		"Stop button at any point in the test",
		"Compares your result with the needs Netflix and Zoom publish",
		"Time to move a 1 GB file at your speed",
	],
	howToUse: {
		name: "How to test your internet speed",
		steps: [
			{ name: "Free the line", text: "Pause downloads, cloud backups and video on every device in the house." },
			{ name: "Set the data use", text: "Switch on Use less data if you pay by the gigabyte." },
			{ name: "Run it", text: "Press Start test and leave the tab open until it says Done." },
			{ name: "Compare", text: "Read the table under the result, press Test again for a second run, or use Copy result to keep it." },
		],
	},
	faqs: [
		{ question: "What is a good internet speed?", answer: "One that covers what you do at the same time. Netflix asks for 5 Mbps for 1080p and 15 Mbps for 4K, so two 4K streams and a video call need about 35 Mbps." },
		{ question: "Why does another speed test show a different number?", answer: "It uses other servers, another route to them and another way to average. Compare several runs of the same test and not single runs of two tests." },
		{ question: "How much data does one test use?", answer: "Up to 99 MB on a fast connection and less on a slow one, because each part has a time limit. The amount used is shown when it is done." },
		{ question: "Why is my upload so much slower than my download?", answer: "Cable, DSL and mobile connections are built that way, with more room for downloads. Fiber lines often offer the same speed in both directions." },
		{ question: "Is a high ping bad?", answer: "It matters for games and calls, where you feel each delay. For watching video or downloading files it hardly matters." },
		{ question: "The test says it could not reach speed.cloudflare.com. What now?", answer: "Check that other sites open, then allow that address in your ad blocker, firewall or VPN. Some company and school networks block it." },
	],
	seoDescription: "Measure download, upload, ping and jitter against Cloudflare's servers in about 20 seconds. Uses up to 99 MB, or 15 MB in the light mode for mobile data.",
};
