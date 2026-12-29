import { DEVICE_TEST_GROUPS } from "./device-test-groups";

/**
 * Groups for the /other-tools hub (registry category "utilities"). Pure data.
 * An id that has left the registry is skipped by the page, and a utility that is
 * in no group is listed under "More utilities", so the hub never loses a tool.
 */
export interface UtilityHubGroup {
	heading: string;
	blurb: string;
	toolIds: string[];
}

export const UTILITY_HUB_GROUPS: UtilityHubGroup[] = [
	{
		heading: "Timers, clocks and dates",
		blurb: "Stopwatch counts up, Countdown Timer counts down from a set time, Countdown runs to a calendar date.",
		toolIds: ["pomodoro-timer", "stopwatch", "timer", "countdown-timer", "age-calculator", "time-zone-converter", "world-clock", "relative-time", "iso-8601-formatter"],
	},
	{
		heading: "Mic, camera, mouse and screen checks",
		blurb: "Each test shows what the browser really receives from the device.",
		toolIds: DEVICE_TEST_GROUPS.flatMap((group) => group.toolIds),
	},
	{
		heading: "Notes, scripts and typing",
		blurb: "Write, read aloud from a scrolling script, or practise typing in English and Hindi.",
		toolIds: ["online-notepad", "teleprompter", "typing-speed-test", "hindi-typing-test"],
	},
	{
		heading: "Random choices",
		blurb: "For a draw, a game or splitting a group.",
		toolIds: ["coin-flip", "dice-roller", "random-picker", "random-number", "random-team-maker", "random-color"],
	},
	{
		heading: "Percentages, tax and prices",
		blurb: "GST Calculator uses Indian rates; Sales Tax Calculator takes any rate you type.",
		toolIds: ["percentage-calculator", "discount-calculator", "gst-calculator", "sales-tax-calculator", "paypal-fee-calculator", "currency-converter", "adsense-calculator", "cpm-calculator"],
	},
	{
		heading: "Indian payments and number formats",
		blurb: "Check that a UPI ID or IFSC code has the right format, and write amounts in lakh and crore.",
		toolIds: ["upi-id-validator", "ifsc-code-validator", "indian-number-formatter"],
	},
	{
		heading: "QR codes and barcodes",
		blurb: "QR codes for links, Wi-Fi and contacts; EAN and UPC for retail labels.",
		toolIds: ["qr-code-generator", "wifi-qr", "vcard-qr", "whatsapp-link-generator", "barcode-generator", "upc-barcode"],
	},
	{
		heading: "Everyday unit converters",
		blurb: "Unit Converter covers the common ones on one page; the others handle one quantity each.",
		toolIds: ["unit-converter", "length-converter", "weight-converter", "temperature-converter", "area-converter", "volume-converter", "speed-converter", "pace-converter", "time-converter", "time-unit-converter", "fuel-economy-converter", "data-size-converter", "paper-size-converter"],
	},
	{
		heading: "Physics and electrical units",
		blurb: "For datasheets, workshop manuals and coursework.",
		toolIds: ["pressure-converter", "energy-converter", "power-converter", "torque-converter", "frequency-converter", "angle-converter", "illuminance-converter", "volumetric-flow-rate-converter", "parts-per-converter", "voltage-converter", "current-converter", "charge-converter", "apparent-power-converter", "reactive-power-converter"],
	},
	{
		heading: "Pixels, print size and colour values",
		blurb: "Work out dimensions before you export or print, and swap colour notations.",
		toolIds: ["aspect-ratio", "dpi-calculator", "resolution-calculator", "hex-to-rgb-converter", "rgb-to-hex-converter"],
	},
	{
		heading: "Statistics and number systems",
		blurb: "Averages, chances and other ways of writing a number.",
		toolIds: ["average-calculator", "probability-calculator", "confidence-interval-calculator", "number-base-converter"],
	},
	{
		heading: "Links, domains and your connection",
		blurb: "Read, encode or tag a URL, look up DNS records, and see what a website learns about your browser.",
		toolIds: ["url-encode", "url-decode", "url-parser", "utm-builder", "url-shortener", "dns-records-checker", "internet-speed-test", "what-is-my-ip-address", "ip-address-lookup", "what-is-my-browser", "what-is-my-user-agent"],
	},
	{
		heading: "Passwords, hashes and test data",
		blurb: "Card numbers from the generator only pass the checksum; they cannot pay for anything.",
		toolIds: ["password-generator", "sha256-hash-generator", "credit-card-generator", "credit-card-validator"],
	},
	{
		heading: "Website files and policy drafts",
		blurb: "Subtitles, redirect rules, FAQ markup and first drafts of legal pages. Have a lawyer read policies before you publish them.",
		toolIds: ["convert-srt-to-vtt", "convert-vtt-to-srt", "htaccess-redirect-generator", "faq-schema-generator", "privacy-policy-generator", "terms-and-conditions-generator", "disclaimer-generator"],
	},
];
