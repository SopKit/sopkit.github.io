import { describe, expect, it } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { NETWORK_TOOL_IDS, resolveDataProcessing } from "../../src/features/tools/archetypes";
import { ENGINE_WORKSPACE, readDispatcher, readRegistry } from "../../scripts/validate-dispatcher";

// The badge above each tool says where the visitor's input goes. This test reads the code of every tool,
// starting at the component it shows, and collects everything that can contact another computer. A tool that
// does so needs a badge that names each host, and a tool that does not must not claim that it does.

const root = path.resolve(import.meta.dir, "../..");

/** Files that contact another host, and the hosts. Checked against the code below. */
const NETWORK_FILES: Record<string, string[]> = {
	"src/components/tools/built-ins/PublicIpTool.tsx": ["api.ipify.org", "api6.ipify.org"],
	"src/components/tools/calculators/CurrencyConverter.tsx": ["api.frankfurter.dev"],
	"src/components/tools/developer/ApiKeyTester.tsx": [],
	"src/components/tools/generators/AIImageGeneratorTool.tsx": ["image.pollinations.ai"],
	"src/components/tools/privacy/DataBreachChecker.tsx": ["api.pwnedpasswords.com", "api.xposedornot.com"],
	"src/components/tools/privacy/DomainReputationChecker.tsx": ["sopkit-api.craftlayer.store"],
	"src/components/tools/privacy/EmailDeliverabilityChecker.tsx": ["dns.google"],
	"src/components/tools/privacy/EmailValidator.tsx": ["dns.google"],
	"src/components/tools/privacy/SecurityHeadersChecker.tsx": ["sopkit-api.craftlayer.store"],
	"src/components/tools/privacy/SslCertificateChecker.tsx": ["sopkit-api.craftlayer.store"],
	"src/components/tools/seo/MetaTagChecker.tsx": ["sopkit-api.craftlayer.store"],
	"src/components/tools/text/TextToHandwriting.tsx": ["fonts.googleapis.com", "fonts.gstatic.com"],
	"src/components/tools/video/SimpleTeraboxPlayer.tsx": ["terabox.beer"],
	"src/components/tools/youtube/YouTubeEmbedGeneratorTool.tsx": ["www.youtube-nocookie.com", "www.youtube.com"],
	"src/components/tools/youtube/YoutubeThumbnailDownloader.tsx": ["img.youtube.com"],
	"src/lib/audio/kokoro-worker.js": ["huggingface.co", "cdn.jsdelivr.net"],
	"src/lib/audio/whisper-worker.js": ["huggingface.co", "cdn.jsdelivr.net"],
	"src/lib/network/dns.ts": ["dns.google", "cloudflare-dns.com"],
	"src/lib/network/ip.ts": ["ipapi.co"],
	"src/lib/network/speed.ts": ["speed.cloudflare.com"],
	"src/lib/privacy/dns-filter.ts": ["security.cloudflare-dns.com"],
};

/** Files with a fetch() or a web address that stay on the visitor's device, and why. */
const LOCAL_FILES: Record<string, string> = {
	"src/components/tools/calculators/LoveCalculator.tsx": "share links that open on a press",
	"src/components/tools/image/ExifReaderTool.tsx": "a map link that opens on a press",
	"src/components/tools/pdf/ImageToPDF.tsx": "fetch() of a data: URL",
	"src/lib/epub/browser.ts": "loads fonts from this site",
	"src/lib/security/sums-module.ts": "loads the WebAssembly checksums from this site",
};

/** The engine bundles hold hundreds of tools, so their network calls are listed by tool. */
const ENGINE_NETWORK_CALLS: Record<string, { calls: number; tools: string[] }> = {
	"src/lib/engines/developer.js": { calls: 1, tools: ["http-client"] },
	// Loads the text recognition files from this site.
	"src/lib/engines/ocr.js": { calls: 1, tools: [] },
	// Loads the TIFF decoder from this site.
	"src/lib/engines/tiff-pages.js": { calls: 1, tools: [] },
};

const NETWORK_CONSTRUCTORS = new Set(["WebSocket", "EventSource", "XMLHttpRequest", "RTCPeerConnection"]);
/** Packages that download model files by themselves. */
const DOWNLOADING_PACKAGES = new Set(["@huggingface/transformers", "kokoro-js"]);
const LOADING_ELEMENTS = new Set(["iframe", "img", "script", "video", "audio", "source", "embed", "object", "link", "Image"]);
/** Addresses that are only names, samples or text, never loaded. */
const NEVER_LOADED = /^https?:\/\/(?:[\w.-]*\.)?(?:w3\.org|schema\.org|example\.(?:com|org|net)|sopkit\.space)\b/;

interface FileFacts {
	imports: string[];
	calls: number;
	contacts: boolean;
}

function readFacts(file: string, sourceText: string): FileFacts {
	const source = ts.createSourceFile(file, sourceText, ts.ScriptTarget.Latest, true, /\.[jt]sx$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
	const imports: string[] = [];
	let calls = 0;
	let loadsElement = false;
	let hasAddress = false;
	let styleOrScriptUrl = false;
	const visit = (node: ts.Node) => {
		if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
			const typeOnly = ts.isImportDeclaration(node) ? node.importClause?.isTypeOnly : node.isTypeOnly;
			if (!typeOnly) imports.push(node.moduleSpecifier.text);
		}
		if (ts.isCallExpression(node)) {
			const callee = node.expression;
			if (callee.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) imports.push(node.arguments[0].text);
			if (ts.isIdentifier(callee) && callee.text === "fetch") calls++;
			if (ts.isPropertyAccessExpression(callee)) {
				const owner = callee.expression.getText(source);
				if (callee.name.text === "sendBeacon" || (callee.name.text === "fetch" && ["window", "globalThis", "self"].includes(owner))) calls++;
			}
		}
		// new URL("./worker.js", import.meta.url) loads a worker, which can contact another host as well.
		if (ts.isNewExpression(node) && node.expression.getText(source) === "URL" && node.arguments?.[1]?.getText(source) === "import.meta.url" && ts.isStringLiteral(node.arguments[0])) imports.push(node.arguments[0].text);
		if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && NETWORK_CONSTRUCTORS.has(node.expression.text)) calls++;
		if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && LOADING_ELEMENTS.has(node.tagName.getText(source))) loadsElement = true;
		if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node)) {
			if (/^https?:\/\/[\w-]+\.\w/.test(node.text) && !NEVER_LOADED.test(node.text)) hasAddress = true;
			if (/url\(\s*["']?https?:|@import\s+["']https?:/.test(node.text)) styleOrScriptUrl = true;
			const parent = node.parent.kind === ts.SyntaxKind.TemplateExpression ? node.parent.parent : node.parent;
			if (ts.isBinaryExpression(parent) && ts.isPropertyAccessExpression(parent.left) && ["src", "href"].includes(parent.left.name.text) && /^https?:/.test(node.text)) styleOrScriptUrl = true;
		}
		ts.forEachChild(node, visit);
	};
	visit(source);
	const downloads = imports.some((name) => DOWNLOADING_PACKAGES.has(name));
	return { imports, calls, contacts: calls > 0 || downloads || styleOrScriptUrl || (loadsElement && hasAddress) };
}

const facts = new Map<string, FileFacts>();
function factsOf(file: string): FileFacts {
	let known = facts.get(file);
	if (!known) facts.set(file, (known = readFacts(file, fs.readFileSync(path.join(root, file), "utf8"))));
	return known;
}

function resolveImport(from: string, specifier: string): string | null {
	const base = specifier.startsWith("@/") ? path.join(root, "src", specifier.slice(2)) : specifier.startsWith(".") ? path.resolve(root, path.dirname(from), specifier) : null;
	if (!base) return null;
	for (const file of [base, ...[".tsx", ".ts", ".js", ".jsx", "/index.ts", "/index.tsx"].map((end) => base + end)]) {
		if (/\.[jt]sx?$/.test(file) && fs.existsSync(file) && fs.statSync(file).isFile()) return path.relative(root, file);
	}
	return null;
}

/** Every file a component can load. The engine bundles are left out, except as the start: see ENGINE_NETWORK_CALLS. */
function reachable(entry: string): Set<string> {
	const seen = new Set<string>();
	const queue = [entry];
	for (let file = queue.pop(); file; file = queue.pop()) {
		if (seen.has(file) || (file !== entry && file.startsWith("src/lib/engines/")) || file.startsWith("src/data/") || file.startsWith("src/constants/")) continue;
		seen.add(file);
		for (const name of factsOf(file).imports) {
			const next = resolveImport(file, name);
			if (next) queue.push(next);
		}
	}
	return seen;
}

const { entries } = readDispatcher(root);
const registry = readRegistry(root);
const tools = registry.filter((tool) => entries.has(tool.id));
const engineFiles = fs.readdirSync(path.join(root, "src/lib/engines")).filter((name) => /\.[jt]sx?$/.test(name)).map((name) => `src/lib/engines/${name}`);
const engineTools = new Set(Object.values(ENGINE_NETWORK_CALLS).flatMap((entry) => entry.tools));

/** The files of a tool that contact another host. */
function networkFilesOf(id: string): string[] {
	const entry = entries.get(id);
	if (!entry) return [];
	if (entry.file === ENGINE_WORKSPACE && engineTools.has(id)) return ["src/lib/engines/developer.js"];
	return [...reachable(entry.file)].filter((file) => file in NETWORK_FILES);
}

describe("data processing badge", () => {
	it("knows every file of a tool that can contact another host", () => {
		const unknown = new Set<string>();
		for (const tool of tools) {
			for (const file of reachable(entries.get(tool.id)!.file)) {
				if (factsOf(file).contacts && !(file in NETWORK_FILES) && !(file in LOCAL_FILES)) unknown.add(`${file} (${tool.id})`);
			}
		}
		// Add the file to NETWORK_FILES with its hosts and describe the tool in NETWORK_TOOLS (archetypes.ts),
		// or add it to LOCAL_FILES with the reason.
		expect([...unknown]).toEqual([]);
	});

	it("lists no file that no longer contacts anything", () => {
		const stale = Object.keys(NETWORK_FILES).filter((file) => !fs.existsSync(path.join(root, file)) || !factsOf(file).contacts);
		expect(stale).toEqual([]);
	});

	it("knows every network call in the engine bundles", () => {
		const found: Record<string, number> = {};
		const libraries = new Set<string>();
		for (const engine of engineFiles) {
			const { calls } = factsOf(engine);
			if (calls) found[engine] = calls;
			for (const file of reachable(engine)) {
				// The components that an engine opens are checked with their own tool above.
				if (file !== engine && !file.startsWith("src/components/") && factsOf(file).contacts && !(file in NETWORK_FILES) && !(file in LOCAL_FILES)) libraries.add(`${file} (${engine})`);
			}
		}
		expect([...libraries]).toEqual([]);
		expect(found).toEqual(Object.fromEntries(Object.entries(ENGINE_NETWORK_CALLS).map(([file, entry]) => [file, entry.calls])));
	});

	it("says so for each tool that contacts another host, and names the host", () => {
		const wrong: string[] = [];
		for (const tool of tools) {
			const files = networkFilesOf(tool.id);
			if (files.length === 0) continue;
			const info = resolveDataProcessing(tool);
			if (info.type === "LOCAL") wrong.push(`${tool.id} says "${info.badgeText}" but contacts another host`);
			for (const host of files.flatMap((file) => NETWORK_FILES[file] ?? [])) {
				if (!info.description.includes(host)) wrong.push(`${tool.id} does not name ${host}`);
			}
		}
		expect(wrong).toEqual([]);
	});

	it("says that all other tools run in the browser", () => {
		const wrong = tools.filter((tool) => networkFilesOf(tool.id).length === 0 && resolveDataProcessing(tool).type !== "LOCAL").map((tool) => tool.id);
		expect(wrong).toEqual([]);
	});

	it("describes only tools that exist", () => {
		const ids = new Set(registry.map((tool) => tool.id));
		expect(NETWORK_TOOL_IDS.filter((id) => !ids.has(id))).toEqual([]);
	});

	it("uses the button names that are on the page", () => {
		const wrong: string[] = [];
		for (const { id } of tools) {
			if (!resolveDataProcessing({ id }).description.includes('"')) continue;
			const entry = entries.get(id)!;
			const files = [...(entry.file === ENGINE_WORKSPACE ? engineFiles.flatMap((file) => [...reachable(file)]) : reachable(entry.file))].filter((file) => /^src\/(components\/tools|lib\/engines)\//.test(file));
			const code = files.map((file) => fs.readFileSync(path.join(root, file), "utf8")).join("\n");
			for (const [, name] of resolveDataProcessing({ id }).description.matchAll(/"([^"]+)"/g)) {
				if (!code.includes(name)) wrong.push(`${id}: "${name}"`);
			}
		}
		expect(wrong).toEqual([]);
	});

	it("keeps the texts short enough for the badge", () => {
		for (const tool of tools) {
			const info = resolveDataProcessing(tool);
			expect(info.badgeText.length, tool.id).toBeLessThanOrEqual(26);
			expect(info.description.length, tool.id).toBeLessThanOrEqual(260);
		}
	});

	it("does not judge a tool by its category or by a part of its id", () => {
		for (const tool of [
			{ id: "robots-txt-generator", category: "seo" },
			{ id: "youtube-title-generator", category: "youtube" },
			{ id: "ai-prompt-improver", category: "ai" },
			{ id: "png-lossless-optimizer", category: "image" },
			{ id: "constructor" },
		]) {
			expect(resolveDataProcessing(tool).type).toBe("LOCAL");
		}
		expect(resolveDataProcessing({ id: "some-new-tool", executionType: "external" }).type).toBe("REMOTE");
	});
});

describe("network scan", () => {
	const contacts = (code: string) => readFacts("a.tsx", code).contacts;

	it("finds the ways a component can contact another host", () => {
		expect(contacts("await fetch(url)")).toBe(true);
		expect(contacts("await window.fetch(url)")).toBe(true);
		expect(contacts("new WebSocket(url)")).toBe(true);
		expect(contacts("navigator.sendBeacon(url)")).toBe(true);
		expect(contacts('const x = await import("kokoro-js")')).toBe(true);
		expect(contacts('link.href = "https://fonts.googleapis.com/css2"')).toBe(true);
		expect(contacts("const src = `https://img.youtube.com/vi/${id}/0.jpg`; const a = <img src={src} />")).toBe(true);
	});

	it("ignores code samples, links and names", () => {
		expect(contacts("const sample = `await fetch(url)`")).toBe(false);
		expect(contacts("// fetch(url)\nconst a = <a href=\"https://www.openstreetmap.org/\">Map</a>")).toBe(false);
		expect(contacts('const ns = "http://www.w3.org/2000/svg"; const a = <img src={blob} />')).toBe(false);
	});
});
