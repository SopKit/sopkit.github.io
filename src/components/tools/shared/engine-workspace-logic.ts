/**
 * Decisions the shared EngineWorkspace makes about a tool, kept free of React
 * so they can be tested: starting values, live results, sample text, file
 * order and stale results.
 */
import type { EngineBundleKey } from "@/lib/engines/engine-loader";
import type { EngineFieldDefinition, EngineToolDefinition } from "@/lib/engines/types";

/** A file field can say that the order of its files changes the result. */
export type WorkspaceField = EngineFieldDefinition & { ordered?: boolean };

/** A definition can switch live results on or off itself instead of using the list below. */
export type WorkspaceDefinition = EngineToolDefinition & { live?: boolean };

export type WorkspaceValues = Record<string, any>;

/**
 * Tools that compute on first load and after each change. Every one was read
 * and timed before it was added: same input gives the same output, no network,
 * camera, sound, clock or random numbers, no library download, and at most
 * about 25 ms with the largest input it accepts. Do not add a tool that
 * misses any of these; image, QR and barcode tools keep their button.
 */
const LIVE_TOOLS: Partial<Record<EngineBundleKey, ReadonlySet<string>>> = {
	calculators: new Set([
		"amount-in-words",
		"aspect-ratio",
		"dpi-calculator",
		"electricity-cost-calculator",
		"exponent-calculator",
		"factorial-calculator",
		"fraction-calculator",
		"fuel-economy-converter",
		"gcd-lcm",
		"logarithm-calculator",
		"meeting-cost-calculator",
		"modulo-calculator",
		"pace-calculator",
		"percentage-change",
		"prime-checker",
		"quadratic-solver",
		"ratio-calculator",
		"resolution-calculator",
		"scientific-calculator",
		"split-bill",
		"time-unit-converter",
		"unit-converter",
		"week-number",
	]),
	design: new Set([
		"clamp-generator",
		"color-tools",
		"contrast-checker",
		"css-blob-generator",
		"css-button-generator",
		"css-filter-generator",
		"css-grid-generator",
		"flexbox-generator",
		"golden-ratio",
		"neo-brutalism-generator",
		"neumorphism-generator",
		"px-to-rem",
		"responsive-font-calculator",
		"spacing-calculator",
		"type-scale",
		"viewport-calculator",
	]),
	developer: new Set(["cidr-splitter", "gitignore-generator", "regex-library"]),
};

/** Field types a live tool may have. Files, passwords and long text always wait for the button. */
const LIVE_FIELD_TYPES = new Set(["number", "select", "text", "checkbox", "color", "range"]);

export function runsLive(bundle: EngineBundleKey, engineSlug: string, definition: WorkspaceDefinition): boolean {
	const isListed = definition.live ?? LIVE_TOOLS[bundle]?.has(engineSlug) ?? false;
	const fields = definition.fields ?? [];
	return (
		isListed &&
		!definition.Component &&
		!definition.actions?.length &&
		fields.length > 0 &&
		fields.every((field) => LIVE_FIELD_TYPES.has(field.type))
	);
}

/** Tools whose result depends on the order of the files: joined, numbered, animated or compared. */
const ORDERED_FILES = new Set([
	"apng-maker",
	"batch-rename",
	"contact-sheet",
	"document-scanner",
	"image-combine",
	"image-compare",
	"pdf-bates",
	"photo-editor",
	"screenshot-stitch-horizontal",
	"screenshot-stitch-vertical",
	"sprite-sheet-generator",
	"vcard-merge",
	"video-joiner",
]);

export function isOrdered(engineSlug: string, field: WorkspaceField): boolean {
	return Boolean(field.multiple || field.directory) && (field.ordered ?? ORDERED_FILES.has(engineSlug));
}

/** Tools where picking a whole folder is a normal way to start. */
const FOLDER_FILES = new Set([
	"batch-compress",
	"batch-convert",
	"batch-crop",
	"batch-images",
	"batch-rename",
	"batch-resize",
	"batch-rotate",
	"contact-sheet",
	"duplicate-files",
	"file-hash",
	"file-size-analyzer",
	"file-type-detector",
	"image-compress",
	"image-convert",
	"sprite-sheet-generator",
]);

export function takesFolder(engineSlug: string, field: WorkspaceField): boolean {
	return Boolean(field.directory || (field.multiple && FOLDER_FILES.has(engineSlug)));
}

export function startingValues(
	fields: readonly WorkspaceField[],
	presetValues?: Record<string, unknown>,
): WorkspaceValues {
	const values: WorkspaceValues = {};
	for (const field of fields) {
		if (field.type === "file") values[field.name] = [];
		else if (presetValues && field.name in presetValues) values[field.name] = presetValues[field.name];
		else if (field.default !== undefined) values[field.name] = field.default;
		else if (field.type === "select" && field.options?.length) values[field.name] = field.options[0];
		else if (field.type === "checkbox") values[field.name] = false;
		else values[field.name] = "";
	}
	return values;
}

const isBlank = (value: unknown) => value === undefined || value === null || String(value).trim() === "";

/**
 * The first field a live tool still needs. A visitor who deletes a number to
 * type another one is not making a mistake, so this waits instead of failing.
 * Text that starts empty is optional.
 */
export function missingField(fields: readonly WorkspaceField[], values: WorkspaceValues): WorkspaceField | undefined {
	return fields.find(
		(field) =>
			(field.type === "number" || (field.type === "text" && !isBlank(field.default))) && isBlank(values[field.name]),
	);
}

/** Settings that look like text input but are not a sample to clear away. */
const SETTING_FIELDS = new Set(["zone", "currency"]);

/**
 * Names of the text inputs that open with a sample. Long text comes first: a
 * tool with a sample document has short text fields only for its settings.
 * Without one, the short fields are the input when the form starts with them.
 */
export function sampleFields(fields: readonly WorkspaceField[]): string[] {
	const withSample = (type: string) =>
		fields
			.filter((field) => field.type === type && !isBlank(field.default) && !SETTING_FIELDS.has(field.name))
			.map((field) => field.name);
	const documents = withSample("textarea");
	if (documents.length > 0) return documents;
	return fields[0]?.type === "text" ? withSample("text") : [];
}

/** Whether two sets of values would give the same run. Files count as the same only when they are the same objects in the same order. */
export function sameValues(a: WorkspaceValues, b: WorkspaceValues): boolean {
	if (a === b) return true;
	const names = new Set([...Object.keys(a), ...Object.keys(b)]);
	for (const name of names) {
		const left = a[name];
		const right = b[name];
		if (Array.isArray(left) && Array.isArray(right)) {
			if (left.length !== right.length || left.some((item, index) => item !== right[index])) return false;
		} else if (!Object.is(left, right)) {
			return false;
		}
	}
	return true;
}

/** Progress as a whole percentage, or null when an engine reports something that is not a number. */
export function toPercent(value: unknown): number | null {
	const number = typeof value === "number" ? value : Number.NaN;
	return Number.isFinite(number) ? Math.round(Math.min(100, Math.max(0, number))) : null;
}
