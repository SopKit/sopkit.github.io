import { describe, expect, test } from "bun:test";
import {
	doneText,
	isOrdered,
	isShown,
	missingField,
	runsLive,
	sameValues,
	sampleFields,
	startingValues,
	takesFolder,
	toPercent,
} from "@/components/tools/shared/engine-workspace-logic";
import { describeAccept, matchesAccept } from "@/components/tools/shared/design-system/accept";
import { readFolders, sortFilesByName, usableFolderFiles } from "@/components/tools/shared/design-system/folder-files";
import { moveItem } from "@/components/tools/shared/design-system/reorder";
import { createEffectTools } from "@/lib/engines/effect-tools.js";
import type { EngineFieldDefinition } from "@/lib/engines/types";

const field = (name: string, type: string, extra: Partial<EngineFieldDefinition> = {}): EngineFieldDefinition => ({
	name,
	label: name,
	type,
	...extra,
});

const file = (name: string, type = "") => new File(["x"], name, { type });

describe("live results", () => {
	const numbers = { fields: [field("value", "number", { default: 1 })], run: () => "" };

	test("run only for tools on the reviewed list", () => {
		expect(runsLive("calculators", "ratio-calculator", numbers)).toBe(true);
		expect(runsLive("filesSecurity", "pin-generator", numbers)).toBe(false);
		expect(runsLive("developer", "ulid-generator", numbers)).toBe(false);
		// A slug only counts in its own bundle.
		expect(runsLive("visual", "ratio-calculator", numbers)).toBe(false);
	});

	test("a definition can opt in or out", () => {
		expect(runsLive("developer", "something-new", { ...numbers, live: true })).toBe(true);
		expect(runsLive("calculators", "ratio-calculator", { ...numbers, live: false })).toBe(false);
	});

	test("files, passwords and long text never run on their own, even when a tool asks for it", () => {
		for (const type of ["file", "password", "textarea", "datetime-local"]) {
			expect(runsLive("data", "x", { live: true, fields: [field("a", "number"), field("b", type)] })).toBe(false);
		}
		expect(runsLive("data", "x", { live: true, fields: [] })).toBe(false);
		expect(runsLive("data", "x", { ...numbers, live: true, actions: [{ label: "Decode", run: () => "" }] })).toBe(false);
	});

	test("every listed tool exists, qualifies and gives the same quick answer twice", async () => {
		const { calculators } = await import("@/lib/engines/calculators.js");
		const { design } = await import("@/lib/engines/design.js");
		const { developer } = await import("@/lib/engines/developer.js");
		const live: string[] = [];
		for (const [bundle, tools] of Object.entries({ calculators, design, developer }) as [any, Record<string, any>][]) {
			for (const [slug, definition] of Object.entries(tools)) {
				if (!runsLive(bundle, slug, definition)) continue;
				live.push(slug);
				const values = startingValues(definition.fields);
				await definition.run(values, {}); // loads the module
				// The best of three, so that a busy machine does not fail the test.
				const times: number[] = [];
				let first: unknown;
				for (let i = 0; i < 3; i++) {
					const startedAt = performance.now();
					first = await definition.run(values, {});
					times.push(performance.now() - startedAt);
				}
				expect(Math.min(...times)).toBeLessThan(50);
				const shape = (result: unknown) => JSON.stringify(result);
				expect(shape(await definition.run(values, {}))).toBe(shape(first));
			}
		}
		// 17 calculators, 5 design tools, 2 developer tools. A renamed engine would drop out silently.
		expect(live).toHaveLength(24);
	});

	test("an emptied number or main text waits; optional text does not", () => {
		const fields = [field("width", "number", { default: 5 }), field("label", "text", { default: "A" }), field("note", "text", { default: "" })];
		expect(missingField(fields, { width: "5", label: "A", note: "" })).toBeUndefined();
		expect(missingField(fields, { width: "", label: "A", note: "" })?.name).toBe("width");
		expect(missingField(fields, { width: 0, label: "  ", note: "" })?.name).toBe("label");
	});
});

describe("files", () => {
	test("order controls show for order-dependent tools and flagged fields with several files", () => {
		const many = field("files", "file", { multiple: true });
		expect(isOrdered("pdf-bates", many)).toBe(true);
		expect(isOrdered("file-hash", many)).toBe(false);
		expect(isOrdered("file-hash", { ...many, ordered: true })).toBe(true);
		expect(isOrdered("pdf-bates", { ...many, ordered: false })).toBe(false);
		expect(isOrdered("pdf-bates", field("files", "file"))).toBe(false);
	});

	test("folder picking", () => {
		expect(takesFolder("file-hash", field("files", "file", { multiple: true }))).toBe(true);
		expect(takesFolder("pdf-bates", field("files", "file", { multiple: true }))).toBe(false);
		expect(takesFolder("anything", field("files", "file", { directory: true }))).toBe(true);
	});

	test("moveItem keeps every item and ignores impossible moves", () => {
		expect(moveItem(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
		expect(moveItem(["a", "b", "c", "d"], 3, 0)).toEqual(["d", "a", "b", "c"]);
		expect(moveItem(["a", "b"], 0, 2)).toEqual(["a", "b"]);
		expect(moveItem(["a", "b"], -1, 0)).toEqual(["a", "b"]);
	});

	test("names sort with numbers in counting order", () => {
		const names = sortFilesByName([file("page10.png"), file("Page2.png"), file("page1.png")]).map((f) => f.name);
		expect(names).toEqual(["page1.png", "Page2.png", "page10.png"]);
	});

	test("a folder gives only files the tool accepts, without system files", () => {
		const folder = [file("b.png", "image/png"), file(".DS_Store"), file("Thumbs.db"), file("notes.txt", "text/plain"), file("a.heic")];
		expect(usableFolderFiles(folder, "image/*,.heic").map((f) => f.name)).toEqual(["a.heic", "b.png"]);
		expect(usableFolderFiles(folder).map((f) => f.name)).toEqual(["a.heic", "b.png", "notes.txt"]);
	});
});

test("a dropped folder is read through its subfolders and its batches", async () => {
	const fileEntry = (path: string) => ({
		isFile: true,
		isDirectory: false,
		fullPath: path,
		file: (resolve: (f: File) => void) => resolve(file(path.split("/").pop()!)),
	});
	const folder = (path: string, children: unknown[]) => ({
		isFile: false,
		isDirectory: true,
		fullPath: path,
		createReader: () => {
			// Browsers hand out a folder in batches and end with an empty one.
			const batches = [children.slice(0, 2), children.slice(2), []];
			return { readEntries: (resolve: (entries: unknown[]) => void) => resolve(batches.shift() ?? []) };
		},
	});
	const root = folder("/scans", [fileEntry("/scans/2.png"), folder("/scans/old", [fileEntry("/scans/old/2.png")]), fileEntry("/scans/1.png")]);
	const files = await readFolders([root as unknown as FileSystemEntry]);
	expect(files.map((f) => f.webkitRelativePath)).toEqual(["scans/2.png", "scans/old/2.png", "scans/1.png"]);
});

describe("accept lists", () => {
	test("read as short format names", () => {
		expect(describeAccept("image/*,.svg,.ico,.heic,.heif,.tif,.tiff,.jxl,.qoi")).toBe("PNG, JPG, WebP, SVG and more");
		expect(describeAccept(".pdf,application/pdf")).toBe("PDF");
		expect(describeAccept(".png,image/png")).toBe("PNG");
		expect(describeAccept(".csv,.tsv,text/csv,text/tab-separated-values")).toBe("CSV or TSV");
		expect(describeAccept(".srt,.vtt,text/vtt,application/x-subrip")).toBe("SRT or VTT");
		expect(describeAccept("video/*,.m4v,.mkv,.webm")).toBe("MP4, WebM, MOV, M4V and more");
		expect(describeAccept("audio/*, video/*, .mp3, .m4a, .wav, .ogg, .opus, .flac, .mp4, .mov, .webm, .mkv")).toBe(
			"MP3, WAV, MP4, WebM and more",
		);
		expect(describeAccept(".heic,.heif,.heics,.heifs,image/heic,image/heif")).toBe("HEIC");
		expect(describeAccept(".vcf,.vcard,text/vcard,text/x-vcard")).toBe("vCard");
		expect(describeAccept(".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")).toBe("Excel (XLSX)");
		expect(describeAccept("image/png,image/jpeg,image/webp,image/avif,.png,.jpg,.jpeg,.webp,.avif,.heic,.heif,.tiff,.tif")).toBe(
			"PNG, JPG, WebP, AVIF and more",
		);
		expect(describeAccept("")).toBe("Any file type");
		expect(describeAccept(undefined)).toBe("Any file type");
	});

	test("no engine tool shows a MIME type, a wildcard or a long line", async () => {
		const bundles = [
			(await import("@/lib/engines/visual.js")).visual,
			(await import("@/lib/engines/pdf.js")).pdf,
			(await import("@/lib/engines/files-security.js")).filesSecurity,
			(await import("@/lib/engines/data.js")).data,
		] as Record<string, any>[];
		const accepts = new Set<string>();
		for (const bundle of bundles) {
			for (const definition of Object.values(bundle)) {
				for (const f of definition.fields ?? []) if (f.type === "file") accepts.add(f.accept ?? "");
			}
		}
		expect(accepts.size).toBeGreaterThan(20);
		for (const accept of accepts) {
			const text = describeAccept(accept);
			expect(text).not.toMatch(/[/*]|^\.|, \./);
			expect(text.length).toBeLessThanOrEqual(48);
		}
	});

	test("match like a file picker does", () => {
		expect(matchesAccept(file("photo.HEIC"), ".heic")).toBe(true);
		expect(matchesAccept(file("a.png", "image/png"), "image/*")).toBe(true);
		expect(matchesAccept(file("a.txt", "text/plain"), "image/*,.svg")).toBe(false);
		expect(matchesAccept(file("a.bin"), "")).toBe(true);
	});
});

describe("values", () => {
	const fields = [
		field("files", "file", { multiple: true }),
		field("mode", "select", { options: ["One", "Two"] }),
		field("on", "checkbox"),
		field("count", "number", { default: 3 }),
		field("text", "text"),
	];

	test("start from presets, then defaults", () => {
		expect(startingValues(fields, { count: 9 })).toEqual({ files: [], mode: "One", on: false, count: 9, text: "" });
	});

	test("a result is out of date only when something really differs", () => {
		const a = file("a.png");
		const b = file("b.png");
		const run = { files: [a, b], mode: "One", count: 3 };
		expect(sameValues(run, { files: [a, b], mode: "One", count: 3 })).toBe(true);
		expect(sameValues(run, { ...run, mode: "Two" })).toBe(false);
		expect(sameValues(run, { ...run, files: [b, a] })).toBe(false);
		expect(sameValues(run, { ...run, files: [a] })).toBe(false);
	});

	test("Clear takes the sample input and leaves settings alone", () => {
		const text = (name: string, value: string) => field(name, "text", { default: value });
		const area = (name: string, value: string) => field(name, "textarea", { default: value });
		expect(sampleFields([area("input", "a,b"), text("table", "records")])).toEqual(["input"]);
		expect(sampleFields([text("a", "100"), text("b", "125")])).toEqual(["a", "b"]);
		expect(sampleFields([text("input", "* * * * *"), text("zone", "UTC"), text("origin", "")])).toEqual(["input"]);
		expect(sampleFields([field("people", "number", { default: 6 }), text("currency", "USD")])).toEqual([]);
		expect(sampleFields([field("files", "file"), text("caption", "A caption")])).toEqual([]);
		expect(sampleFields([area("input", "")])).toEqual([]);
	});

	test("progress is a whole percentage", () => {
		expect(toPercent(41.6)).toBe(42);
		expect(toPercent(-5)).toBe(0);
		expect(toPercent(250)).toBe(100);
		expect(toPercent(Number.NaN)).toBeNull();
		expect(toPercent(undefined)).toBeNull();
	});
});

describe("settings that belong to one choice", () => {
	const { "image-effects": effects } = createEffectTools({
		imageFiles: () => field("files", "file"),
		number: (name: string, label: string, value: number) => field(name, "number", { label, default: value }),
		color: (name: string, label: string, value: string) => field(name, "color", { label, default: value }),
		choice: (name: string, label: string, options: string[]) => field(name, "select", { label, options, default: options[0] }),
		flag: (name: string, label: string) => field(name, "checkbox", { label }),
		quality: (value: number) => field("quality", "number", { default: value }),
		filesOrThrow: () => [],
	} as any) as any;

	test("a field without showWhen always shows; the others follow the choice", () => {
		const ink = field("ink", "color", { showWhen: { field: "style", is: ["One ink", "Two inks"] } });
		expect(isShown(field("style", "select"), {})).toBe(true);
		expect(isShown(ink, { style: "Two inks" })).toBe(true);
		expect(isShown(ink, { style: "Photo" })).toBe(false);
	});

	test("image effects show exactly the settings that the chosen effect reads", async () => {
		const always = ["files", "effect", "format", "quality"];
		for (const effect of effects.fields.find((item: EngineFieldDefinition) => item.name === "effect").options) {
			const values = { ...startingValues(effects.fields), effect };
			const read = new Set<string>();
			await effects.run(new Proxy(values, { get: (all, name: string) => (read.add(name), all[name as keyof typeof all]) })).catch(() => {});
			const shown = effects.fields.filter((item: EngineFieldDefinition) => isShown(item, values)).map((item: EngineFieldDefinition) => item.name);
			expect(shown.filter((name: string) => !always.includes(name)), effect).toEqual(effects.fields.map((item: EngineFieldDefinition) => item.name).filter((name: string) => read.has(name) && !always.includes(name)));
		}
	});
});

test("the status line does not say that a request to a server ran in the browser", async () => {
	const { developer } = await import("@/lib/engines/developer.js");
	expect(doneText({}, {})).toBe("Done on your device. Nothing was uploaded.");
	expect(doneText({ done: "Saved." }, {})).toBe("Saved.");
	const client = (developer as any)["http-client"];
	expect(doneText(client, { send: true })).not.toContain("locally");
	expect(doneText(client, { send: false })).toBe("Nothing was sent.");
});
