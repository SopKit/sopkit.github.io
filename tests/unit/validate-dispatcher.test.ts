import { describe, expect, it } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { findEmbedTool, getRetiredToolIds } from "../../src/app/embed-tool/embed-ids";
import {
	DISPATCHER_FILE,
	ENGINE_WORKSPACE,
	checkDispatcher,
	describeComponent,
	fixTexts,
	readDispatcher,
	readPage,
	readRegistry,
	type RegistryTool,
} from "../../scripts/validate-dispatcher";
import { calculators } from "../../src/lib/engines/calculators.js";
import { data } from "../../src/lib/engines/data.js";
import { design } from "../../src/lib/engines/design.js";
import { developer } from "../../src/lib/engines/developer.js";
import { filesSecurity } from "../../src/lib/engines/files-security.js";
import { pdf } from "../../src/lib/engines/pdf.js";
import { textTools } from "../../src/lib/engines/text.js";
import { visual } from "../../src/lib/engines/visual.js";
import { intentData } from "../../src/lib/intent-data";
import redirects from "../../src/seo/redirects/tools.json";

const root = path.resolve(import.meta.dir, "../..");
const registry = readRegistry(root);
const { entries } = readDispatcher(root);

const tool: RegistryTool = { id: "sample-tool", name: "Sample Tool", description: "A sample.", route: "/sample-tool" };
const pageOf = (imports: string, tag: string) => readPage(root, "src/app/(sample)/sample-tool/page.tsx", tool, `${imports}\nexport default function Page() { return <ToolLayout tool={tool}>${tag}</ToolLayout>; }`);
const tableOf = (lines: string, body: string) => readDispatcher(root, `${lines}\nexport const INTENT_TOOL_REGISTRY = {\n${body}\n};`);

describe("tool pages and embeds", () => {
	it("show the same component with the same props", () => {
		const { checked, violations } = checkDispatcher(root);
		expect(violations).toEqual([]);
		expect(checked).toBeGreaterThan(900);
	});

	it("point engine tools at an engine that exists", () => {
		const bundles: Record<string, Record<string, unknown>> = { calculators, data, design, developer, filesSecurity, pdf, text: textTools, visual };
		const missing = [...entries.values()]
			.filter((entry) => entry.file === ENGINE_WORKSPACE)
			.filter((entry) => !bundles[String(entry.props.bundle)]?.[String(entry.props.engineSlug)])
			.map((entry) => entry.id);
		expect(missing).toEqual([]);
	});

	it("cover the tools that the search landing pages show", () => {
		const missing = Object.values(intentData).filter((intent) => !entries.has(intent.parentToolId)).map((intent) => intent.slug);
		expect(missing).toEqual([]);
	});
});

describe("old embeds", () => {
	const retired = getRetiredToolIds(registry, redirects);

	it("of a merged tool show the tool that replaced it", () => {
		for (const [from, to] of [
			["number-to-roman-numerals", "roman-numerals-converter"],
			["base64-decode", "base64-tool"],
			["digital-converter", "data-size-converter"],
			["number-generator", "random-number"],
			["text-to-hashtags-converter", "hashtag-generator"],
			["quote-generator", "quotation-generator"],
			["bill-generator", "receipt-generator"],
			["upsc-photo-resizer-350x350", "upsc-photo-resizer"],
			["qr-code-generator-business", "qr-code-generator"],
			["ean-barcode", "barcode-generator"],
			["json-paths-list", "json-path-extractor"],
			["pdf-duplex-collate", "pdf-interleave"],
			["pascal-case", "case-converter"],
			["constant-case", "case-converter"],
			["dot-case", "case-converter"],
			["path-case", "case-converter"],
			["reading-time", "word-counter"],
			["paragraph-counter", "word-counter"],
			["domain-to-ip-converter", "dns-records-checker"],
			["text-to-binary-hex-octal", "text-to-binary-converter"],
			["hex-to-octal-converter", "number-base-converter"],
			["seotoolkit", "meta-tag-checker"],
			["website-ranking-checker", "meta-tag-checker"],
			["split-bill", "tip-calculator"],
			["amount-in-words", "number-to-words-converter"],
			["hinglish-to-hindi", "hindi-typing-tool"],
			["color-blindness-simulator", "image-color-blindness"],
			["html-entity-encoder", "html-encoder"],
			["png-dpi-editor", "image-dpi-converter"],
			["margin-calculator", "profit-margin-calculator"],
		]) {
			expect(findEmbedTool(from, registry, retired)?.id, from).toBe(to);
			expect(entries.has(to), to).toBe(true);
		}
	});

	it("follow a chain of redirects and the renamed ids", () => {
		const tools = [{ id: "new-tool", route: "/new-tool" }, { id: "moved", route: "/moved-page" }];
		const ids = getRetiredToolIds(tools, [
			{ from: "/first/", to: "/second/" },
			{ from: "/second/", to: "/new-tool/" },
			{ from: "/loop-a/", to: "/loop-b/" },
			{ from: "/loop-b/", to: "/loop-a/" },
			{ from: "/moved/", to: "/new-tool/" },
		]);
		// A current id always wins over a redirect from the same name.
		expect(ids).toEqual({ first: "new-tool", second: "new-tool" });
		expect(findEmbedTool("svg-to-jpg-converter", registry, retired)?.id).toBe("svg-to-png-converter");
	});

	it("find a tool by its id or its route, and nothing for unknown ids", () => {
		expect(findEmbedTool("json-formatter", registry, retired)?.id).toBe("json-formatter");
		expect(findEmbedTool("/json-formatter/", registry, retired)?.id).toBe("json-formatter");
		expect(findEmbedTool("no-such-tool", registry, retired)).toBeUndefined();
		expect(findEmbedTool("constructor", registry, retired)).toBeUndefined();
	});
});

describe("the comparison", () => {
	it("reads a page that asks the dispatcher", () => {
		const page = pageOf(`import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";`, `<IntentToolDispatcher toolId="other-tool" />`);
		expect(page).toEqual({ kind: "dispatcher", toolId: "other-tool" });
	});

	it("sees another component and other props as a difference", () => {
		const imports = `import EngineWorkspace from "@/components/tools/shared/EngineWorkspace";`;
		const page = pageOf(imports, `<EngineWorkspace toolId={tool.id} toolName={tool.name} bundle="text" limit={3} />`);
		if (page.kind !== "component") throw new Error("expected a component");
		const [shown] = page.components;
		expect(shown).toEqual({ file: ENGINE_WORKSPACE, exportName: "default", props: { toolId: "sample-tool", toolName: "Sample Tool", bundle: "text", limit: 3 } });

		const lazy = `const EngineWorkspace = dynamic(() => import("@/components/tools/shared/EngineWorkspace"));`;
		const same = tableOf(lazy, `"sample-tool": { component: EngineWorkspace, props: { limit: 3, bundle: "text", toolName: "Sample Tool", toolId: "sample-tool" } },`).entries.get("sample-tool")!;
		const other = tableOf(lazy, `"sample-tool": { component: EngineWorkspace, props: { limit: 4, bundle: "text", toolName: "Sample Tool", toolId: "sample-tool" } },`).entries.get("sample-tool")!;
		expect(describeComponent(same)).toBe(describeComponent(shown));
		expect(describeComponent(other)).not.toBe(describeComponent(shown));
	});

	it("does not take the page layout for the tool", () => {
		expect(pageOf(`import ToolLayout from "@/components/tools/shared/ToolLayout";`, "<p>Text</p>").kind).toBe("none");
	});

	it("reports missing files, double entries and loaders that nothing uses", () => {
		const { violations } = tableOf(
			`const Gone = dynamic(() => import("@/components/tools/Gone"));
const EngineWorkspace = dynamic(() => import("@/components/tools/shared/EngineWorkspace"));
const Unused = dynamic(() => import("@/components/tools/shared/EngineWorkspace"));`,
			`"a": { component: Gone, props: {} },
"b": { component: EngineWorkspace, props: {} },
"b": { component: EngineWorkspace, props: {} },`,
		);
		expect(violations).toHaveLength(3);
		expect(violations.join("\n")).toContain("a: the entry");
		expect(violations.join("\n")).toContain("b: has two entries");
		expect(violations.join("\n")).toContain("Unused is loaded with dynamic()");
	});

	it("copies names and descriptions from the registry", () => {
		const line = `    "sample-tool": { component: X, props: {"toolId":"sample-tool","toolName":"Old \\"name\\"","toolDescription":"Old."} },`;
		expect(fixTexts(line, [tool])).toBe(`    "sample-tool": { component: X, props: {"toolId":"sample-tool","toolName":"Sample Tool","toolDescription":"A sample."} },`);
		const file = fs.readFileSync(path.join(root, DISPATCHER_FILE), "utf8");
		expect(fixTexts(file, registry)).toBe(file);
	});
});
