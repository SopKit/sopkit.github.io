// Keeps the embeds in step with the tool pages.
//
// A tool can be shown in two places: on its own page
// (src/app/(<group>)/<id>/page.tsx) and in an embed on another site
// (/embed-tool/?id=<id>), which always goes through
// src/components/tools/shared/IntentToolDispatcher.tsx. A page may render
// its component directly, so a rewrite that only touches the page leaves the
// embeds on the old tool without any error. This check compares the two.
//
// For every tool in src/constants/tools.json that is a tool (hub, list and
// company pages have nothing to embed) it reports:
//   - no dispatcher entry, so the embed says "Tool component not found";
//   - a page that renders another component, or the same one with other
//     props, than the dispatcher;
//   - a page that asks the dispatcher for a different tool's id;
//   - toolName or toolDescription texts that differ from the registry
//     (`--fix-texts` copies them from the registry).
// It also reports entries whose id is not in the registry, import lines that
// no entry uses, and imports of files that do not exist.
//
// Components are compared by the file that defines them: a re-export
// (`export { X } from "./Y"`) counts as the file it points to. The files are
// read with the TypeScript compiler API and never run.
//
// Run: npx tsx scripts/validate-dispatcher.ts [--fix-texts]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __filename = fileURLToPath(import.meta.url);
const rootDir = path.resolve(path.dirname(__filename), "..");

export const DISPATCHER_FILE = "src/components/tools/shared/IntentToolDispatcher.tsx";
export const ENGINE_WORKSPACE = "src/components/tools/shared/EngineWorkspace.tsx";

/** Where a page's tool comes from. Anything else on a page is layout or text. */
const TOOL_FOLDERS = ["src/components/tools/", "src/components/features/", "src/components/pillars/"];
const PAGE_FURNITURE = new Set([
	"src/components/tools/shared/ToolLayout.tsx",
	"src/components/tools/shared/RelatedToolsServer.tsx",
	"src/components/tools/shared/ToolSharedComponents.tsx",
]);

/** Components that only pick another component by toolId, with the name of their table. */
const WRAPPERS: Record<string, string> = {
	"src/components/tools/privacy/PrivacyToolWrapper.tsx": "PRIVACY_TOOL_REGISTRY",
};

/** Dispatcher entries for pages that show a list on their own page. */
const EMBED_ONLY: Record<string, string> = {
	"api-key-tester": "the page lists the testers; the embed is the tester itself, with its provider list",
};

export type PropValue = string | number | boolean | null | PropValue[] | { [key: string]: PropValue };

export interface RenderedComponent {
	/** Repo-relative file that defines the component. */
	file: string;
	exportName: string;
	props: Record<string, PropValue>;
}

export interface DispatcherEntry extends RenderedComponent {
	id: string;
}

export interface RegistryTool {
	id: string;
	name: string;
	description: string;
	route: string;
}

export type PageContent =
	| { kind: "dispatcher"; toolId: string }
	| { kind: "component"; components: RenderedComponent[] }
	| { kind: "none" };

export interface DispatcherReport {
	checked: number;
	violations: string[];
}

interface ImportTarget {
	specifier: string;
	exportName: string;
	/** Set for `dynamic(() => import(...))`. */
	lazy?: boolean;
}

function parse(sourceText: string, fileName: string): ts.SourceFile {
	return ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
}

function resolveSpecifier(root: string, fromFile: string, specifier: string): string | null {
	const base = specifier.startsWith("@/")
		? path.join(root, "src", specifier.slice(2))
		: specifier.startsWith(".")
			? path.resolve(root, path.dirname(fromFile), specifier)
			: null;
	if (!base) return null;
	for (const candidate of [base, `${base}.tsx`, `${base}.ts`, `${base}.jsx`, `${base}.js`, path.join(base, "index.tsx"), path.join(base, "index.ts")]) {
		if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return path.relative(root, candidate);
	}
	return null;
}

const definitionCache = new Map<string, { file: string; exportName: string }>();

/** Follows re-exports until the file that holds the component. */
function findDefinition(root: string, file: string, exportName: string, depth = 0): { file: string; exportName: string } {
	const key = `${root}\n${file}\n${exportName}`;
	const cached = definitionCache.get(key);
	if (cached) return cached;
	let found = { file, exportName };
	if (depth < 5) {
		const sf = parse(fs.readFileSync(path.join(root, file), "utf8"), file);
		const imports = readImports(sf);
		let target: ImportTarget | undefined;
		for (const statement of sf.statements) {
			if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
				for (const item of statement.exportClause.elements) {
					if (item.name.text !== exportName) continue;
					const local = (item.propertyName ?? item.name).text;
					target =
						statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)
							? { specifier: statement.moduleSpecifier.text, exportName: local }
							: imports.get(local);
				}
			}
			if (exportName === "default" && ts.isExportAssignment(statement) && ts.isIdentifier(statement.expression)) {
				target = imports.get(statement.expression.text);
			}
		}
		const next = target && resolveSpecifier(root, file, target.specifier);
		if (target && next) found = findDefinition(root, next, target.exportName, depth + 1);
	}
	definitionCache.set(key, found);
	return found;
}

/** `dynamic(() => import("x").then((m) => m.Y))` as an import target. */
function readDynamicImport(node: ts.Expression): ImportTarget | null {
	if (!ts.isCallExpression(node) || node.expression.getText() !== "dynamic") return null;
	const loader = node.arguments[0];
	if (!loader || !ts.isArrowFunction(loader) || ts.isBlock(loader.body)) return null;
	let body: ts.Expression = loader.body;
	let exportName = "default";
	if (ts.isCallExpression(body) && ts.isPropertyAccessExpression(body.expression) && body.expression.name.text === "then") {
		const pick = body.arguments[0];
		if (!pick || !ts.isArrowFunction(pick) || !ts.isPropertyAccessExpression(pick.body)) return null;
		exportName = pick.body.name.text;
		body = body.expression.expression;
	}
	if (!ts.isCallExpression(body) || body.expression.kind !== ts.SyntaxKind.ImportKeyword) return null;
	const specifier = body.arguments[0];
	return specifier && ts.isStringLiteral(specifier) ? { specifier: specifier.text, exportName, lazy: true } : null;
}

/** Names a file can render: static imports and `const X = dynamic(...)`. */
function readImports(sf: ts.SourceFile): Map<string, ImportTarget> {
	const imports = new Map<string, ImportTarget>();
	for (const statement of sf.statements) {
		if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier) && statement.importClause) {
			const specifier = statement.moduleSpecifier.text;
			const { name, namedBindings } = statement.importClause;
			if (name) imports.set(name.text, { specifier, exportName: "default" });
			if (namedBindings && ts.isNamedImports(namedBindings)) {
				for (const item of namedBindings.elements) {
					imports.set(item.name.text, { specifier, exportName: (item.propertyName ?? item.name).text });
				}
			}
		}
		if (ts.isVariableStatement(statement)) {
			for (const declaration of statement.declarationList.declarations) {
				const target = declaration.initializer && readDynamicImport(declaration.initializer);
				if (target && ts.isIdentifier(declaration.name)) imports.set(declaration.name.text, target);
			}
		}
	}
	return imports;
}

/** A literal as plain data. Anything that needs running is returned as `{ $code }`. */
function readLiteral(node: ts.Expression): PropValue {
	if (ts.isStringLiteralLike(node)) return node.text;
	if (ts.isNumericLiteral(node)) return Number(node.text);
	if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
	if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
	if (node.kind === ts.SyntaxKind.NullKeyword) return null;
	if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand)) {
		return -Number(node.operand.text);
	}
	if (ts.isAsExpression(node) || ts.isParenthesizedExpression(node)) return readLiteral(node.expression);
	if (ts.isArrayLiteralExpression(node)) return node.elements.map((item) => readLiteral(item));
	if (ts.isObjectLiteralExpression(node) && node.properties.every(ts.isPropertyAssignment)) {
		return Object.fromEntries(
			node.properties.map((property) => {
				const { name, initializer } = property as ts.PropertyAssignment;
				return [ts.isIdentifier(name) || ts.isStringLiteral(name) ? name.text : name.getText(), readLiteral(initializer)];
			}),
		);
	}
	return { $code: node.getText() };
}

function sortKeys(value: PropValue): PropValue {
	if (Array.isArray(value)) return value.map(sortKeys);
	if (value === null || typeof value !== "object") return value;
	return Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, item]) => [key, sortKeys(item)]));
}

export function describeComponent({ file, exportName, props }: RenderedComponent): string {
	return `${file}#${exportName} ${JSON.stringify(sortKeys(props))}`;
}

/** Reads a `const NAME = { "tool-id": { component: X, props: {...} } }` table. */
function readTable(root: string, file: string, tableName: string, sourceText = fs.readFileSync(path.join(root, file), "utf8")) {
	const sf = parse(sourceText, file);
	const imports = readImports(sf);
	const entries = new Map<string, DispatcherEntry>();
	const violations: string[] = [];
	const used = new Set<string>();

	const visit = (node: ts.Node): void => {
		if (ts.isVariableDeclaration(node) && node.name.getText() === tableName && node.initializer && ts.isObjectLiteralExpression(node.initializer)) {
			for (const property of node.initializer.properties) {
				if (!ts.isPropertyAssignment(property) || !ts.isObjectLiteralExpression(property.initializer)) {
					violations.push(`${file}: cannot read the entry ${property.getText().slice(0, 60)}`);
					continue;
				}
				const id = ts.isStringLiteral(property.name) ? property.name.text : property.name.getText();
				let target: ImportTarget | null | undefined;
				let props: PropValue = {};
				for (const part of property.initializer.properties) {
					if (!ts.isPropertyAssignment(part)) continue;
					if (part.name.getText() === "props") props = readLiteral(part.initializer);
					if (part.name.getText() === "component") {
						if (ts.isIdentifier(part.initializer)) used.add(part.initializer.text);
						target = ts.isIdentifier(part.initializer) ? imports.get(part.initializer.text) : readDynamicImport(part.initializer);
					}
				}
				const componentFile = target && resolveSpecifier(root, file, target.specifier);
				if (!target || !componentFile) {
					violations.push(`${id}: the entry in ${file} points to a component file that does not exist`);
					continue;
				}
				if (entries.has(id)) violations.push(`${id}: has two entries in ${file}`);
				entries.set(id, { id, ...findDefinition(root, componentFile, target.exportName), props: props as Record<string, PropValue> });
			}
			return;
		}
		ts.forEachChild(node, visit);
	};
	visit(sf);

	for (const [name, target] of imports) {
		if (target.lazy && !used.has(name)) {
			violations.push(`${file}: ${name} is loaded with dynamic() but no entry uses it`);
		}
	}
	return { entries, violations };
}

export function readDispatcher(root: string, sourceText?: string) {
	return readTable(root, DISPATCHER_FILE, "INTENT_TOOL_REGISTRY", sourceText);
}

/** What a page renders as its tool. `tool.id` and `tool.name` are filled in from the registry. */
export function readPage(root: string, pageFile: string, tool: RegistryTool, sourceText = fs.readFileSync(path.join(root, pageFile), "utf8")): PageContent {
	const sf = parse(sourceText, pageFile);
	const imports = readImports(sf);
	const components: RenderedComponent[] = [];
	let dispatched: string | null = null;

	const readAttribute = (initializer: ts.JsxAttributeValue | undefined): PropValue => {
		if (!initializer) return true;
		if (ts.isStringLiteral(initializer)) return initializer.text;
		if (!ts.isJsxExpression(initializer) || !initializer.expression) return { $code: initializer.getText() };
		const code = initializer.expression.getText();
		const fromTool = /^tool!?\.(id|name|description|route)$/.exec(code);
		return fromTool ? tool[fromTool[1] as keyof RegistryTool] : readLiteral(initializer.expression);
	};

	const visit = (node: ts.Node): void => {
		if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
			const target = imports.get(node.tagName.getText());
			const file = target && resolveSpecifier(root, pageFile, target.specifier);
			if (target && file) {
				const props: Record<string, PropValue> = {};
				for (const attribute of node.attributes.properties) {
					if (ts.isJsxAttribute(attribute)) props[attribute.name.getText()] = readAttribute(attribute.initializer);
					else props["..."] = { $code: attribute.getText() };
				}
				if (file === DISPATCHER_FILE) {
					// A toolId that comes from a list belongs to a page that shows several tools.
					if (typeof props.toolId === "string") dispatched = props.toolId;
				} else if (WRAPPERS[file]) {
					const inner = readTable(root, file, WRAPPERS[file]).entries.get(String(props.toolId));
					if (inner) components.push({ file: inner.file, exportName: inner.exportName, props: inner.props });
				} else if (TOOL_FOLDERS.some((folder) => file.startsWith(folder)) && !PAGE_FURNITURE.has(file)) {
					components.push({ ...findDefinition(root, file, target.exportName), props });
				}
			}
		}
		ts.forEachChild(node, visit);
	};
	visit(sf);

	if (dispatched !== null) return { kind: "dispatcher", toolId: dispatched };
	return components.length ? { kind: "component", components } : { kind: "none" };
}

export function readRegistry(root: string): RegistryTool[] {
	const data = JSON.parse(fs.readFileSync(path.join(root, "src/constants/tools.json"), "utf8")) as {
		categories: Record<string, { tools: RegistryTool[] }>;
	};
	return Object.values(data.categories).flatMap((category) => category.tools);
}

/** Every page.tsx under src/app by route, with route groups removed: "/api-key-tester/[slug]". */
export function listPages(root: string): Map<string, string> {
	const pages = new Map<string, string>();
	const walk = (dir: string, route: string): void => {
		for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
			const child = `${dir}/${entry.name}`;
			if (entry.isDirectory()) walk(child, entry.name.startsWith("(") ? route : `${route}/${entry.name}`);
			else if (entry.name === "page.tsx") pages.set(route || "/", child);
		}
	};
	walk("src/app", "");
	return pages;
}

export function findPage(pages: Map<string, string>, route: string): string | undefined {
	const clean = route.replace(/\/$/, "");
	return pages.get(clean) ?? pages.get(clean.replace(/\/[^/]+$/, "/[slug]"));
}

export function checkDispatcher(root: string): DispatcherReport {
	const { entries, violations } = readDispatcher(root);
	const tools = readRegistry(root);
	const pages = listPages(root);
	const known = new Set(tools.map((tool) => tool.id));
	let checked = 0;

	for (const tool of tools) {
		const pageFile = findPage(pages, tool.route);
		const page: PageContent = pageFile ? readPage(root, pageFile, tool) : { kind: "none" };
		const entry = entries.get(tool.id);
		if (!pageFile) violations.push(`${tool.id}: no page.tsx found for ${tool.route}`);
		if (page.kind === "none") {
			if (entry && !EMBED_ONLY[tool.id]) violations.push(`${tool.id}: has a dispatcher entry, but its page shows no tool`);
			continue;
		}
		checked += 1;
		if (!entry) {
			violations.push(`${tool.id}: no dispatcher entry, so its embed is empty`);
			continue;
		}
		if (page.kind === "dispatcher" && page.toolId !== tool.id) {
			violations.push(`${tool.id}: the page asks the dispatcher for ${page.toolId}`);
		}
		if (page.kind === "component" && !page.components.some((component) => describeComponent(component) === describeComponent(entry))) {
			violations.push(`${tool.id}: page renders ${page.components.map(describeComponent).join(" and ")}; embed renders ${describeComponent(entry)}`);
		}
		for (const [prop, expected] of [["toolName", tool.name], ["toolDescription", tool.description]] as const) {
			const text = entry.props[prop];
			if (text !== undefined && text !== expected) violations.push(`${tool.id}: ${prop} is "${text}", the registry says "${expected}"`);
		}
	}
	for (const id of entries.keys()) {
		if (!known.has(id)) violations.push(`${id}: has a dispatcher entry but is not in the registry`);
	}
	return { checked, violations };
}

/** Copies tool names and descriptions from the registry into the dispatcher's props. */
export function fixTexts(sourceText: string, tools: RegistryTool[]): string {
	const byId = new Map(tools.map((tool) => [tool.id, tool]));
	return sourceText
		.split("\n")
		.map((line) => {
			const id = /^\s*"([^"]+)": \{ component:/.exec(line)?.[1];
			const tool = id ? byId.get(id) : undefined;
			if (!tool) return line;
			return line.replace(/("?)(toolName|toolDescription)\1:(\s*)"(?:[^"\\]|\\.)*"/g, (_match, quote: string, prop: string, space: string) => {
				return `${quote}${prop}${quote}:${space}${JSON.stringify(prop === "toolName" ? tool.name : tool.description)}`;
			});
		})
		.join("\n");
}

const invokedAsScript = process.argv[1] !== undefined && path.resolve(process.argv[1]) === path.resolve(__filename);

if (invokedAsScript) {
	if (process.argv.includes("--fix-texts")) {
		const file = path.join(rootDir, DISPATCHER_FILE);
		fs.writeFileSync(file, fixTexts(fs.readFileSync(file, "utf8"), readRegistry(rootDir)));
	}
	const { checked, violations } = checkDispatcher(rootDir);
	if (violations.length > 0) {
		console.error(`validate-dispatcher: FAILED with ${violations.length} difference(s):`);
		for (const violation of violations) console.error(`  - ${violation}`);
		process.exit(1);
	}
	console.log(`validate-dispatcher: OK, ${checked} tools show the same component on their page and in an embed.`);
}
