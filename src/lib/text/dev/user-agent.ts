/** Reads the User-Agent header of browsers, apps and robots, with the traps that make simple checks wrong. */

export interface AgentInfo {
	browser: string;
	version: string;
	engine: string;
	system: string;
	systemVersion: string;
	device: string;
	model: string;
	notes: string[];
}

/** First match wins: most browsers also carry the names of the ones they copy. */
const BROWSERS: [RegExp, string][] = [
	[/\b(?:Edg|EdgA|EdgiOS)\/([\d.]+)/, "Microsoft Edge"],
	[/\bEdge\/([\d.]+)/, "Microsoft Edge (before 2020)"],
	[/\b(?:OPR|OPT|OPiOS)\/([\d.]+)/, "Opera"],
	[/\bOpera Mini\/([\d.]+)/, "Opera Mini"],
	[/\bSamsungBrowser\/([\d.]+)/, "Samsung Internet"],
	[/\bVivaldi\/([\d.]+)/, "Vivaldi"],
	[/\bYaBrowser\/([\d.]+)/, "Yandex Browser"],
	[/\bUCBrowser\/([\d.]+)/, "UC Browser"],
	[/\b(?:MiuiBrowser|XiaoMi\/MiuiBrowser)\/([\d.]+)/, "Mi Browser"],
	[/\bWhale\/([\d.]+)/, "Naver Whale"],
	[/\bDuckDuckGo\/([\d.]+)/, "DuckDuckGo"],
	[/\bGSA\/([\d.]+)/, "Google app"],
	[/\b(?:FBAV|FBSV)\/([\d.]+)/, "Facebook app"],
	[/\bInstagram ([\d.]+)/, "Instagram app"],
	[/\bElectron\/([\d.]+)/, "Electron app"],
	[/\b(?:Firefox|FxiOS)\/([\d.]+)/, "Mozilla Firefox"],
	[/\bHeadlessChrome\/([\d.]+)/, "Headless Chrome"],
	[/\bAndroid.+; wv\).*\bChrome\/([\d.]+)/, "App with Android WebView"],
	[/\b(?:Chrome|CriOS)\/([\d.]+)/, "Google Chrome or another Chromium browser"],
	[/\bVersion\/([\d.]+).*\bMobile\/\w+ Safari\//, "Safari on iPhone or iPad"],
	[/\bVersion\/([\d.]+).*\bSafari\//, "Safari"],
	[/\bMSIE ([\d.]+)/, "Internet Explorer"],
	[/\bTrident\/.*\brv:([\d.]+)/, "Internet Explorer"],
];

const ROBOTS: [RegExp, string][] = [
	[/\bGooglebot[\w-]*\/?([\d.]*)/i, "Googlebot (Google Search)"], [/\b(?:Google-InspectionTool|GoogleOther|Storebot-Google|AdsBot-Google[\w-]*)\/?([\d.]*)/i, "Google crawler"], [/\bbingbot\/([\d.]+)/i, "Bingbot (Microsoft Bing)"],
	[/\b(?:GPTBot|OAI-SearchBot|ChatGPT-User)\/([\d.]+)/i, "OpenAI crawler"], [/\b(?:ClaudeBot|Claude-User|Claude-SearchBot|anthropic-ai)\/?([\d.]*)/i, "Anthropic crawler"], [/\bPerplexity(?:Bot|-User)\/([\d.]+)/i, "Perplexity crawler"],
	[/\bYandex\w*Bot\/([\d.]+)/i, "Yandex robot"], [/\bBaiduspider[\w-]*\/?([\d.]*)/i, "Baidu spider"], [/\bDuckDuckBot[\w-]*\/?([\d.]*)/i, "DuckDuckBot"], [/\bApplebot[\w-]*\/?([\d.]*)/i, "Applebot"], [/\bAhrefsBot\/([\d.]+)/i, "AhrefsBot"], [/\bSemrushBot[\w-]*\/?([\d.]*)/i, "SemrushBot"],
	[/\bfacebookexternalhit\/([\d.]+)/i, "Facebook link preview"], [/\bWhatsApp\/([\d.]+)/, "WhatsApp link preview"], [/\bTelegramBot\b ?\(?.*?([\d.]*)/i, "Telegram link preview"], [/\bTwitterbot\/([\d.]+)/i, "X (Twitter) link preview"], [/\bSlackbot[\w-]* ?([\d.]*)/i, "Slack link preview"], [/\bLinkedInBot\/([\d.]+)/i, "LinkedIn link preview"], [/\bDiscordbot\/([\d.]+)/i, "Discord link preview"],
	[/^curl\/([\d.]+)/i, "curl"], [/^Wget\/([\d.]+)/i, "Wget"], [/^python-requests\/([\d.]+)/i, "Python requests"], [/^axios\/([\d.]+)/i, "axios"], [/^node(?:-fetch)?\/?([\d.]*)$/i, "Node.js"], [/^PostmanRuntime\/([\d.]+)/i, "Postman"], [/^Go-http-client\/([\d.]+)/i, "Go program"], [/^okhttp\/([\d.]+)/i, "Android app with OkHttp"], [/^Java\/([\d._]+)/i, "Java program"],
	[/\b([\w.-]*(?:bot|crawler|spider)[\w.-]*)\b/i, "Robot"],
];

const WINDOWS: Record<string, string> = { "10.0": "10 or 11", "6.3": "8.1", "6.2": "8", "6.1": "7", "6.0": "Vista", "5.1": "XP", "5.2": "XP x64 or Server 2003" };

export function readAgent(input: string): AgentInfo {
	const text = input.trim().replace(/^user-agent:\s*/i, "");
	if (!text) throw new Error("Paste a User-Agent text.");
	const info: AgentInfo = { browser: "Unknown", version: "", engine: "Unknown", system: "Unknown", systemVersion: "", device: "Computer", model: "", notes: [] };

	const robot = ROBOTS.map(([pattern, name]) => ({ match: pattern.exec(text), name })).find((item) => item.match);
	// Phones from the maker Cubot, and in-app names such as "WhatsApp" next to a browser, are not robots.
	const isRobot = robot && !/\bCUBOT\b/.test(text);
	for (const [pattern, name] of BROWSERS) {
		const match = pattern.exec(text);
		if (!match) continue;
		info.browser = name;
		info.version = match[1];
		break;
	}

	const phone = /\((iPhone|iPod|iPad)[^)]*?(?:CPU )?(?:iPhone )?OS ([\d_]+)/.exec(text);
	const android = /\bAndroid(?: ([\d.]+))?(?:;[^;)]*?)??(?:; (?:[a-z]{2}[-_][a-zA-Z]{2}; )?([^;)]+?))?(?: Build\/[^;)]*)?(?:; wv)?[;)]/.exec(text);
	const windows = /\bWindows NT ([\d.]+)/.exec(text);
	const mac = /\bMac OS X ([\d_.]+)/.exec(text);
	if (phone) {
		info.system = phone[1] === "iPad" ? "iPadOS" : "iOS";
		info.systemVersion = phone[2].replace(/_/g, ".");
		info.device = phone[1] === "iPad" ? "Tablet" : "Phone";
		info.model = phone[1];
	} else if (/\bWindows Phone\b/.test(text)) {
		info.system = "Windows Phone";
		info.device = "Phone";
	} else if (/\bAndroid\b/.test(text)) {
		info.system = "Android";
		info.systemVersion = android?.[1] ?? "";
		const model = android?.[2]?.trim() ?? "";
		info.model = /^(?:K|Mobile|Tablet|wv|rv:.*)$/.test(model) ? "" : model;
		info.device = /\b(?:TV|BRAVIA|AFT\w+)\b/.test(text) ? "Television" : /\bMobile\b/.test(text) ? "Phone" : "Tablet";
		if (/\bAndroid 10; K\)/.test(text)) info.notes.push("Chrome writes “Android 10; K” for every phone and tablet since version 110. The real version and model are hidden.");
	} else if (windows) {
		info.system = "Windows";
		info.systemVersion = WINDOWS[windows[1]] ?? `NT ${windows[1]}`;
		if (windows[1] === "10.0") info.notes.push("Windows 11 also says “Windows NT 10.0”, so the two cannot be told apart from this text.");
	} else if (mac) {
		info.system = "macOS";
		info.systemVersion = mac[1].replace(/_/g, ".");
		if (/^10[._]15(?:[._]7)?$/.test(mac[1])) info.notes.push("Browsers stopped counting at macOS 10.15.7. The Mac may run any later version. An iPad that asks for the desktop site writes the same text.");
	} else if (/\bCrOS\b/.test(text)) info.system = "ChromeOS";
	else if (/\bTizen\b|\bWeb0S\b|\bSMART-TV\b/i.test(text)) {
		info.system = /Web0S/i.test(text) ? "webOS" : "Tizen";
		info.device = "Television";
	} else if (/\bPlayStation\b|\bXbox\b|\bNintendo\b/.test(text)) info.device = "Game console";
	else if (/\bLinux\b|\bX11\b/.test(text)) {
		info.system = "Linux";
		info.systemVersion = /\b(Ubuntu|Fedora|Debian)\b/.exec(text)?.[1] ?? "";
	}
	if (/\bXbox\b/.test(text)) info.device = "Game console";

	if (phone || /\b(?:CriOS|FxiOS|EdgiOS|OPiOS)\//.test(text)) {
		info.engine = "WebKit";
		if (/\b(?:CriOS|FxiOS|EdgiOS)\//.test(text)) info.notes.push("On iPhone and iPad this browser normally uses Safari’s engine, whatever its name.");
	} else if (/\bTrident\/|\bMSIE\b/.test(text)) info.engine = "Trident";
	else if (/\bEdge\/\d/.test(text)) info.engine = "EdgeHTML";
	else if (/\bChrome\/|\bHeadlessChrome\//.test(text)) info.engine = "Blink";
	else if (/\bGecko\/\d/.test(text)) info.engine = "Gecko";
	else if (/\bAppleWebKit\//.test(text)) info.engine = "WebKit";

	if (/\bChrome\/\d+\.0\.0\.0\b/.test(text) && !isRobot) info.notes.push("Chromium browsers only show the main version number. The zeros after it are fixed.");
	if (/Chromium browser/.test(info.browser)) info.notes.push("Brave and some others send exactly the text of Chrome.");
	if (isRobot && robot.match) {
		info.browser = robot.name === "Robot" ? robot.match[1] : robot.name;
		info.version = robot.name === "Robot" ? "" : (robot.match[1] ?? "");
		info.device = /^(?:curl|Wget|Python|axios|Node|Postman|Go |Java|Android app)/.test(info.browser) ? "Program" : "Robot";
		if (info.device === "Robot") info.notes.push("Anybody can send this name. Search engines publish how to confirm a visit through the IP address.");
	}
	return info;
}

export const agentRows = (info: AgentInfo): { label: string; value: string }[] =>
	[
		{ label: "Browser or program", value: info.browser },
		{ label: "Version", value: info.version },
		{ label: "Engine", value: info.engine },
		{ label: "Operating system", value: [info.system, info.systemVersion].filter(Boolean).join(" ") },
		{ label: "Kind of device", value: info.device },
		{ label: "Model", value: info.model },
	].map((row) => ({ ...row, value: row.value || "Not in the text" }));
