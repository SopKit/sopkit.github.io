import { readAgent } from "./user-agent";

/** Names the browser and the system from the User-Agent line and, where the browser has them, its client hints. */

interface Brand {
	brand: string;
	version: string;
}

/** What navigator.userAgentData gives. Only Chromium browsers have it. */
export interface ClientHints {
	brands?: Brand[];
	fullVersionList?: Brand[];
	mobile?: boolean;
	platform?: string;
	platformVersion?: string;
	architecture?: string;
	bitness?: string;
	model?: string;
}

export interface BrowserIdentity {
	browser: string;
	version: string;
	engine: string;
	system: string;
	device: string;
	model: string;
	processor: string;
	/** What the browser does not tell, in plain words. */
	hidden: string[];
}

export const HIGH_ENTROPY = ["architecture", "bitness", "fullVersionList", "model", "platformVersion"];

/** Browsers add a made-up brand such as "Not=A?Brand" so that sites do not rely on the list. */
const isRealBrand = ({ brand }: Brand) => !/not.{0,3}a.{0,3}brand/i.test(brand);

function ownBrand(brands: Brand[] | undefined): Brand | undefined {
	const real = (brands ?? []).filter(isRealBrand);
	return real.find(({ brand }) => brand !== "Chromium") ?? real[0];
}

function systemFromHints(hints: ClientHints): { system: string; hidden: string } {
	const version = hints.platformVersion ?? "";
	const major = Number.parseInt(version, 10);
	switch (hints.platform) {
		case "Windows":
			// Microsoft documents 13 and above as Windows 11, 1 to 10 as Windows 10, 0 as older.
			if (Number.isNaN(major)) return { system: "Windows 10 or 11", hidden: "Which of the two it is." };
			return { system: major >= 13 ? "Windows 11" : major > 0 ? "Windows 10" : "Windows 7, 8 or 8.1", hidden: "" };
		case "macOS":
			return version ? { system: `macOS ${version.replace(/(\.0)+$/, "")}`, hidden: "" } : { system: "macOS", hidden: "The macOS version." };
		case "Android":
			return version ? { system: `Android ${version.replace(/(\.0)+$/, "")}`, hidden: "" } : { system: "Android", hidden: "The Android version." };
		case "Chrome OS":
		case "Chromium OS":
			return { system: "ChromeOS", hidden: "" };
		case "Linux":
			return { system: "Linux", hidden: "The name of the Linux distribution and its version." };
		default:
			return { system: hints.platform || "", hidden: "" };
	}
}

export function identifyBrowser(agent: string, hints: ClientHints | null, { isBrave = false, touchPoints = 0 } = {}): BrowserIdentity {
	const text = agent.trim() ? readAgent(agent) : null;
	const hidden: string[] = [];
	let browser = text?.browser ?? "Unknown";
	let version = text?.version ?? "";
	let system = [text?.system, text?.systemVersion].filter(Boolean).join(" ");
	let device = text?.device ?? "";
	let model = text?.model ?? "";
	let processor = "";

	if (hints) {
		const full = ownBrand(hints.fullVersionList);
		const short = ownBrand(hints.brands);
		const brand = (full ?? short)?.brand;
		if (brand) browser = brand === "Chromium" ? "Chromium" : brand;
		version = (full ?? short)?.version ?? version;
		if (!full) hidden.push("The complete version number. Only the main number is shared.");
		const read = systemFromHints(hints);
		if (read.system) system = read.system;
		if (read.hidden) hidden.push(read.hidden);
		model = hints.model || model;
		const bits = hints.bitness ? `${hints.bitness}-bit` : "";
		processor = hints.architecture === "arm" ? `ARM ${bits}`.trim() : hints.architecture === "x86" ? `Intel or AMD (x86) ${bits}`.trim() : "";
		if (hints.mobile) device = "Phone";
		if (hints.platform === "Android" && !model) hidden.push("The model of the phone or tablet.");
	} else if (text) {
		const major = Number.parseInt(version, 10);
		if (browser.startsWith("Google Chrome or")) browser = "Google Chrome or another Chromium browser";
		if (text.system === "Windows" && text.systemVersion === "10 or 11") hidden.push("If this is Windows 10 or Windows 11. Both send the same text.");
		if (text.system === "macOS") {
			if (touchPoints > 1) {
				system = "iPadOS";
				device = "Tablet";
				hidden.push("The iPadOS version. An iPad sends the text of a Mac, and only its touch screen gives it away.");
			} else {
				system = "macOS";
				hidden.push("The macOS version. The text stays at 10.15 or 10.15.7 on every newer Mac.");
			}
		} else if (/^i(?:Pad)?OS$/.test(text.system)) {
			if (/\bVersion\/(?:2[6-9]|[3-9]\d)\./.test(agent) && /OS 18_[67]/.test(agent)) {
				system = `${text.system} ${major} or later`;
				hidden.push(`The exact ${text.system} version. Since version 26, Safari always writes the last one before it.`);
			}
			hidden.push("The model of the iPhone or iPad.");
		} else if (text.system === "Linux" && !text.systemVersion) hidden.push("The name of the Linux distribution and its version.");
		if (text.system !== "Unknown") hidden.push("The type of processor.");
	}
	if (isBrave) browser = "Brave";
	return { browser, version, engine: text?.engine ?? "Unknown", system: system || "Unknown", device, model, processor, hidden };
}

const quoted = (value: string) => `"${value.replace(/["\\]/g, "\\$&")}"`;
const brandList = (brands: Brand[]) => brands.map(({ brand, version }) => `${quoted(brand)};v=${quoted(version)}`).join(", ");

/** The request headers that carry the same facts. The first group goes to every https site, the second only to one that asks. */
export function hintHeaders(hints: ClientHints): { always: string[]; onRequest: string[] } {
	const always = [
		hints.brands?.length ? `Sec-CH-UA: ${brandList(hints.brands)}` : "",
		hints.mobile !== undefined ? `Sec-CH-UA-Mobile: ?${hints.mobile ? 1 : 0}` : "",
		hints.platform ? `Sec-CH-UA-Platform: ${quoted(hints.platform)}` : "",
	];
	const onRequest = [
		hints.fullVersionList?.length ? `Sec-CH-UA-Full-Version-List: ${brandList(hints.fullVersionList)}` : "",
		hints.platformVersion !== undefined ? `Sec-CH-UA-Platform-Version: ${quoted(hints.platformVersion)}` : "",
		hints.architecture !== undefined ? `Sec-CH-UA-Arch: ${quoted(hints.architecture)}` : "",
		hints.bitness !== undefined ? `Sec-CH-UA-Bitness: ${quoted(hints.bitness)}` : "",
		hints.model !== undefined ? `Sec-CH-UA-Model: ${quoted(hints.model)}` : "",
	];
	return { always: always.filter(Boolean), onRequest: onRequest.filter(Boolean) };
}

interface HintSource {
	brands: Brand[];
	mobile: boolean;
	platform: string;
	getHighEntropyValues?: (names: string[]) => Promise<ClientHints>;
}

/** Reads this browser. Resolves with null in Firefox and Safari. */
export async function readClientHints(): Promise<ClientHints | null> {
	const source = (navigator as Navigator & { userAgentData?: HintSource }).userAgentData;
	if (!source) return null;
	const basic: ClientHints = { brands: source.brands, mobile: source.mobile, platform: source.platform };
	try {
		return { ...basic, ...(await source.getHighEntropyValues?.(HIGH_ENTROPY)) };
	} catch {
		// A page setting or an extension can refuse the detailed values.
		return basic;
	}
}

export async function isBraveBrowser(): Promise<boolean> {
	const brave = (navigator as Navigator & { brave?: { isBrave?: () => Promise<boolean> } }).brave;
	try {
		return (await brave?.isBrave?.()) === true;
	} catch {
		return false;
	}
}

/** Explains the pieces of a User-Agent line from left to right. */
export function explainAgent(agent: string): { piece: string; meaning: string }[] {
	const pieces = agent.trim().match(/\([^()]*(?:\([^()]*\)[^()]*)*\)|\S+/g) ?? [];
	const chromium = /Chrome\//.test(agent);
	const firefox = /\bFirefox\//.test(agent);
	return pieces.map((piece, i) => {
		const major = /\/(\d+)/.exec(piece)?.[1] ?? "";
		let meaning = "A name added by the browser, an app or an extension.";
		if (/^Mozilla\/5\.0$/.test(piece)) meaning = "Says nothing. Every browser starts like this for compatibility with very old sites.";
		else if (i <= 1 && piece.startsWith("(")) {
			meaning = "The system.";
			if (/Windows NT 10\.0/.test(piece)) meaning = "Windows 10 or 11. The number was frozen at 10.0.";
			else if (/Mac OS X 10[_.]15/.test(piece)) meaning = "A Mac, or an iPad that asks for desktop sites. The version was frozen at 10.15.";
			else if (/Android 10; K/.test(piece)) meaning = "An Android phone or tablet. Version 10 and the model K are fixed placeholders.";
			else if (/Android/.test(piece)) meaning = "An Android device, with the version it reports.";
			else if (/iPhone|iPad/.test(piece)) meaning = "iPhone or iPad. The version stopped at 18 in newer systems.";
			else if (/CrOS/.test(piece)) meaning = "ChromeOS, with a fixed version number.";
			else if (/Linux|X11/.test(piece)) meaning = "Linux with a normal desktop. The distribution is usually not named.";
		} else if (/^AppleWebKit\//.test(piece)) meaning = chromium ? "Fixed text. Chromium's engine began as a copy of WebKit and still says 537.36." : "The WebKit engine of Safari. The number no longer changes.";
		else if (/^\(KHTML/.test(piece)) meaning = "Fixed text from the engine that WebKit grew out of.";
		else if (/^Gecko\//.test(piece)) meaning = "The Gecko engine of Firefox.";
		else if (/^(?:Headless)?Chrome\//.test(piece)) meaning = /\/\d+\.0\.0\.0$/.test(piece) ? `Chromium, main version ${major}. The zeros are fixed.` : `Chromium, version ${piece.split("/")[1]}.`;
		else if (/^CriOS\//.test(piece)) meaning = `Chrome for iPhone or iPad, version ${major}.`;
		else if (/^(?:Firefox|FxiOS)\//.test(piece)) meaning = `Firefox, version ${major}. The smaller update number is not shown.`;
		else if (/^Edg(?:A|iOS)?\//.test(piece)) meaning = `Microsoft Edge, version ${major}.`;
		else if (/^OP(?:R|T|iOS)\//.test(piece)) meaning = `Opera, version ${major}.`;
		else if (/^SamsungBrowser\//.test(piece)) meaning = `Samsung Internet, version ${piece.split("/")[1]}.`;
		else if (/^Version\//.test(piece)) meaning = `The version of Safari: ${piece.split("/")[1]}.`;
		else if (/^Mobile(?:\/|$)/.test(piece)) meaning = "The browser wants the page for small screens.";
		else if (/^Safari\//.test(piece)) meaning = chromium || firefox ? "Added so that sites made for Safari work. It is not Safari." : "Safari, or a browser built on the same engine.";
		return { piece, meaning };
	});
}
