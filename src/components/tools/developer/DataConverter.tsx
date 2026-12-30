"use client";

import { Trash2 } from "lucide-react";
import { type ReactNode, useDeferredValue, useEffect, useState } from "react";
import { CopyButton, ErrorNote, NoteList, ResultHeader, SaveButton, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DELIMITER_NAMES, decodeCsv, type Source } from "@/lib/csv/table";
import { type JsonShape, jsonToTable, jsonToText, jsonToXml, jsonToYaml, type TextStyle, tableToJson, xmlToJson, yamlToJson } from "@/lib/text/convert-data";
import { repeatedKeysNote } from "@/lib/text/json-doc";

export type ConverterKind = "json-csv" | "json-tsv" | "csv-json" | "tsv-json" | "json-xml" | "xml-json" | "json-text" | "json-yaml" | "yaml-json";

interface Settings {
	flatten: boolean;
	header: boolean;
	delimiter: "," | ";" | "\t" | "|";
	bom: boolean;
	disarm: boolean;
	typed: boolean;
	nest: boolean;
	shape: JsonShape;
	indent: "2" | "4" | "0";
	root: string;
	item: string;
	attributes: boolean;
	lists: boolean;
	prefixes: boolean;
	style: TextStyle;
	names: boolean;
	quotes: boolean;
	old: boolean;
}

const DEFAULTS: Settings = {
	flatten: true, header: true, delimiter: ",", bom: false, disarm: false, typed: true, nest: false, shape: "objects", indent: "2", root: "root", item: "item",
	attributes: true, lists: false, prefixes: false, style: "outline", names: true, quotes: false, old: false,
};

const ORDERS = `[
  { "id": 1001, "customer": { "name": "Ada Lovelace", "city": "London" }, "total": 24.50 },
  { "id": 1002, "customer": { "name": "Lin Chen", "city": "Paris, 11e" }, "total": 80, "coupon": "MAY10" }
]`;

interface Definition {
	from: string;
	to: string;
	sample: string;
	accept: string;
	extension: string;
	mime: string;
	start?: Partial<Settings>;
}

const KINDS: Record<ConverterKind, Definition> = {
	"json-csv": { from: "JSON", to: "CSV", sample: ORDERS, accept: ".json,application/json,text/plain", extension: "csv", mime: "text/csv" },
	"json-tsv": { from: "JSON", to: "TSV", sample: ORDERS, accept: ".json,application/json,text/plain", extension: "tsv", mime: "text/tab-separated-values", start: { delimiter: "\t" } },
	"csv-json": { from: "CSV", to: "JSON", sample: 'sku,name,price,zip\nA-7,"Lamp, small",24.50,00501\nB-3,Desk,180,10001', accept: ".csv,.txt,.tsv,text/csv,text/plain", extension: "json", mime: "application/json" },
	"tsv-json": { from: "TSV", to: "JSON", sample: "sku\tname\tprice\tzip\nA-7\tLamp, small\t24.50\t00501\nB-3\tDesk\t180\t10001", accept: ".tsv,.txt,.tab,text/tab-separated-values,text/plain", extension: "json", mime: "application/json" },
	"json-xml": { from: "JSON", to: "XML", sample: '{\n  "order": {\n    "@id": "1001",\n    "customer": "Ada & Sons",\n    "line": [\n      { "sku": "A-7", "count": 2 },\n      { "sku": "B-3", "count": 1 }\n    ]\n  }\n}', accept: ".json,application/json,text/plain", extension: "xml", mime: "application/xml" },
	"xml-json": { from: "XML", to: "JSON", sample: '<order id="1001">\n  <customer>Ada &amp; Sons</customer>\n  <line sku="A-7">2</line>\n  <line sku="B-3">1</line>\n</order>', accept: ".xml,.rss,.svg,text/xml,application/xml,text/plain", extension: "json", mime: "application/json", start: { typed: false } },
	"json-text": { from: "JSON", to: "Text", sample: '{\n  "orderId": 1001,\n  "customer": { "first_name": "Ada", "city": "London" },\n  "items": [\n    { "name": "Lamp", "count": 2 },\n    { "name": "Desk", "count": 1 }\n  ]\n}', accept: ".json,application/json,text/plain", extension: "txt", mime: "text/plain" },
	"json-yaml": { from: "JSON", to: "YAML", sample: '{\n  "service": "billing",\n  "version": "1.10",\n  "replicas": 3,\n  "ports": [8080, 8443],\n  "env": { "REGION": "no", "DEBUG": false }\n}', accept: ".json,application/json,text/plain", extension: "yaml", mime: "application/yaml" },
	"yaml-json": { from: "YAML", to: "JSON", sample: "service: billing\nreplicas: 3\nports:\n  - 8080\n  - 8443\ndefaults: &defaults\n  retries: 2\nlive:\n  <<: *defaults\n  region: no", accept: ".yaml,.yml,text/yaml,application/yaml,text/plain", extension: "json", mime: "application/json" },
};

const MAX_FILE = 25 * 1024 * 1024;

interface Outcome {
	output: string;
	notes: string[];
	error: string;
}

const rows = (count: number) => `${count.toLocaleString("en-US")} ${count === 1 ? "row" : "rows"}`;

async function convert(kind: ConverterKind, source: Source, settings: Settings): Promise<Omit<Outcome, "error">> {
	const indent = " ".repeat(Number(settings.indent));
	const repeated = kind.startsWith("json-") ? repeatedKeysNote(source.text, "Only the last value of each is kept.") : "";
	const notes: string[] = repeated ? [repeated] : [];
	switch (kind) {
		case "json-csv":
		case "json-tsv": {
			const table = jsonToTable(source.text, settings.delimiter, settings);
			notes.push(`${rows(table.rows)}, ${table.columns} ${table.columns === 1 ? "column" : "columns"}.${table.from ? ` The records come from the list "${table.from}".` : ""}`);
			if (table.formulas.length) notes.push(`Text that starts with =, +, - or @ in: ${table.formulas.slice(0, 8).join(", ")}${table.formulas.length > 8 ? " and more" : ""}. ${settings.disarm ? "An apostrophe was put in front of it, so a spreadsheet reads it as text." : "A spreadsheet can run it as a formula. Turn on \"Stop formulas\" if the data comes from strangers."}`);
			return { output: table.output, notes };
		}
		case "csv-json":
		case "tsv-json": {
			const result = tableToJson(source, { ...settings, indent, delimiter: kind === "tsv-json" ? "\t" : undefined });
			notes.push(`${rows(result.rows)}, read with ${DELIMITER_NAMES[result.delimiter] ?? result.delimiter}${result.encoding === "UTF-8" ? "" : ` as ${result.encoding}`}.`);
			if (kind === "tsv-json" && result.columns === 1) notes.push("There is no tab in the first row, so the table has one column. Copying from a web page or a chat often turns tabs into spaces.");
			if (settings.typed && result.typedNames.length) notes.push(`Written as values, not text: ${result.typedNames.slice(0, 12).join(", ")}${result.typedNames.length > 12 ? " and more" : ""}.`);
			if (result.repeated.length) notes.push(`Repeated in the first column: ${result.repeated.slice(0, 8).join(", ")}${result.repeated.length > 8 ? " and more" : ""}. An object keeps only the last row for each key, so choose List of objects to keep every row.`);
			if (result.uneven.length) notes.push(`These rows have more or fewer cells than the first row: ${result.uneven.slice(0, 12).join(", ")}${result.uneven.length > 12 ? " and more" : ""}.`);
			return { output: result.output, notes };
		}
		case "json-xml": {
			const result = jsonToXml(source.text, { root: settings.root, item: settings.item, attributePrefix: settings.attributes ? "@" : "", indent });
			if (result.renamed.length) notes.push(`Changed because XML does not allow these names: ${result.renamed.slice(0, 8).join(", ")}${result.renamed.length > 8 ? " and more" : ""}.`);
			if (result.undeclared.length) notes.push(`Not declared: ${result.undeclared.join(", ")}. Most XML programs refuse a prefix without a namespace. Add a key such as "@xmlns:${result.undeclared[0]}" with the address to the outer object.`);
			if (result.output.includes("\ufffd") && !source.text.includes("\ufffd")) notes.push("The text holds control characters that XML does not allow. They were replaced by �.");
			return { output: result.output, notes };
		}
		case "xml-json":
			return { output: xmlToJson(source.text, { attributePrefix: settings.attributes ? "@" : "", typed: settings.typed, alwaysLists: settings.lists, dropPrefixes: settings.prefixes }, indent), notes };
		case "json-text":
			return { output: jsonToText(source.text, settings.style, settings.names), notes };
		case "json-yaml":
			return { output: await jsonToYaml(source.text, { indent: settings.indent === "4" ? 4 : 2, quoteAll: settings.quotes }), notes };
		case "yaml-json": {
			const result = await yamlToJson(source.text, { indent, old: settings.old });
			if (result.documents > 1) notes.push(`The file holds ${result.documents} documents, so the result is a list.`);
			if (result.comments) notes.push("JSON has no comments, so the comments are gone.");
			if (result.tags.length) notes.push(`JSON has no tags, so only the values of ${result.tags.slice(0, 6).join(", ")} are kept.`);
			if (result.notFinite) notes.push("JSON has no infinity and no NaN, so .inf and .nan became null.");
			if (result.differs.length) notes.push(`Older YAML 1.1 programs read these in another way: ${result.differs.slice(0, 6).join(", ")}${result.differs.length > 6 ? " and more" : ""}. Turn on the YAML 1.1 rules to see their version, or put the value in quotation marks.`);
			return { output: result.output, notes };
		}
	}
}

export default function DataConverter({ kind }: { kind: ConverterKind }) {
	const definition = KINDS[kind];
	const [source, setSource] = useState<Source>({ text: definition.sample, encoding: "UTF-8", bom: false });
	const [settings, setSettings] = useState<Settings>({ ...DEFAULTS, ...definition.start });
	const [name, setName] = useState("");
	const [fileError, setFileError] = useState("");
	const [result, setResult] = useState<Outcome>({ output: "", notes: [], error: "" });
	const settled = useDeferredValue(source);

	useEffect(() => {
		let live = true;
		if (!settled.text.trim()) {
			setResult({ output: "", notes: [], error: "" });
			return;
		}
		convert(kind, settled, settings)
			.then((done) => {
				if (live) setResult({ ...done, error: "" });
			})
			.catch((error: unknown) => {
				if (live) setResult({ output: "", notes: [], error: error instanceof RangeError ? "The document is nested too deeply to convert." : error instanceof Error ? error.message : String(error) });
			});
		return () => {
			live = false;
		};
	}, [kind, settled, settings]);

	const change = <K extends keyof Settings>(key: K) => (value: Settings[K]) => setSettings((current) => ({ ...current, [key]: value }));
	const type = (text: string) => setSource({ text, encoding: "UTF-8", bom: false });
	const open = async (file: File | undefined) => {
		if (!file) return;
		if (file.size > MAX_FILE) {
			setFileError(`${file.name} is larger than 25 MB.`);
			return;
		}
		try {
			// Also reads UTF-16 and the Windows-1252 files that Excel writes.
			setSource(decodeCsv(new Uint8Array(await file.arrayBuffer())));
			setName(file.name.replace(/\.[^.]+$/, ""));
			setFileError("");
		} catch (error) {
			setFileError(error instanceof Error ? error.message : "The file could not be read.");
		}
	};

	const indentField = <SelectField label="Indentation" value={settings.indent} onChange={change("indent")} options={kind === "json-yaml" ? [{ value: "2", label: "2 spaces" }, { value: "4", label: "4 spaces" }] : [{ value: "2", label: "2 spaces" }, { value: "4", label: "4 spaces" }, { value: "0", label: "One line" }]} />;
	const toggle = (key: "flatten" | "header" | "bom" | "disarm" | "typed" | "nest" | "attributes" | "lists" | "prefixes" | "names" | "quotes" | "old", label: string, hint?: string) => <SwitchRow id={`convert-${key}`} label={label} hint={hint} checked={settings[key]} onChange={change(key)} />;

	const options: Record<ConverterKind, ReactNode> = {
		"json-csv": (
			<>
				<SelectField label="Separator" value={settings.delimiter} onChange={change("delimiter")} options={[{ value: ",", label: "Comma" }, { value: ";", label: "Semicolon" }, { value: "\t", label: "Tab" }, { value: "|", label: "Pipe" }]} />
				{toggle("flatten", "Give nested fields their own columns", "customer.name and customer.city, not one cell of JSON")}
				{toggle("header", "First row holds the names")}
				{toggle("bom", "Mark the file as UTF-8 for Excel", "Without it Excel can show é as Ã©")}
				{toggle("disarm", "Stop formulas", "Puts ' in front of text such as =1+1, so a spreadsheet does not run it")}
			</>
		),
		"json-tsv": (
			<>
				{toggle("flatten", "Give nested fields their own columns", "customer.name and customer.city, not one cell of JSON")}
				{toggle("header", "First row holds the names")}
				{toggle("disarm", "Stop formulas", "Puts ' in front of text such as =1+1, so a spreadsheet does not run it")}
			</>
		),
		"csv-json": (
			<>
				<SelectField label="Shape" value={settings.shape} onChange={change("shape")} options={[{ value: "objects", label: "List of objects" }, { value: "arrays", label: "List of lists" }, { value: "keyed", label: "Object by first column" }]} />
				{indentField}
				{toggle("typed", "Numbers and true/false as values", "Codes with leading zeros stay text")}
				{toggle("nest", "Dots in names make nested objects", "address.city becomes an object in an object")}
			</>
		),
		"tsv-json": (
			<>
				<SelectField label="Shape" value={settings.shape} onChange={change("shape")} options={[{ value: "objects", label: "List of objects" }, { value: "arrays", label: "List of lists" }, { value: "keyed", label: "Object by first column" }]} />
				{indentField}
				{toggle("typed", "Numbers and true/false as values", "Codes with leading zeros stay text")}
				{toggle("nest", "Dots in names make nested objects", "address.city becomes an object in an object")}
			</>
		),
		"json-xml": (
			<>
				<ToolField label="Root tag" fieldId="convert-root" hint="Used when the JSON has no single outer key.">
					<Input id="convert-root" value={settings.root} onChange={(event) => change("root")(event.target.value)} autoComplete="off" />
				</ToolField>
				<ToolField label="Tag for items without a name" fieldId="convert-item">
					<Input id="convert-item" value={settings.item} onChange={(event) => change("item")(event.target.value)} autoComplete="off" />
				</ToolField>
				{indentField}
				{toggle("attributes", "Keys that start with @ become attributes")}
			</>
		),
		"xml-json": (
			<>
				{indentField}
				{toggle("typed", "Numbers and true/false as values", "12 and true instead of \"12\" and \"true\"")}
				{toggle("lists", "Always write child elements as lists", "One <line> then looks the same as several")}
				{toggle("attributes", "Put @ before attribute names", "Keeps an attribute apart from a child element of the same name")}
				{toggle("prefixes", "Drop namespace prefixes", "soap:Body becomes Body")}
			</>
		),
		"json-text": (
			<>
				<SelectField label="Layout" value={settings.style} onChange={change("style")} options={[{ value: "outline", label: "Indented outline" }, { value: "lines", label: "One line for each value" }, { value: "values", label: "Values only" }]} />
				{settings.style !== "values" && toggle("names", "Turn key names into words", "first_name becomes first name")}
			</>
		),
		"json-yaml": (
			<>
				{indentField}
				{toggle("quotes", "Put every text in double quotes")}
			</>
		),
		"yaml-json": (
			<>
				{indentField}
				{toggle("old", "Use the YAML 1.1 rules", "As PyYAML does: yes, no, on and off are true or false, and 0644 is octal")}
			</>
		),
	};

	const isTable = kind === "json-csv" || kind === "json-tsv";
	const extension = kind === "json-csv" && settings.delimiter === "\t" ? "tsv" : definition.extension;
	const file = isTable && settings.bom ? `\ufeff${result.output}` : result.output;

	return (
		<ToolShell>
			<ToolPanel>
				<ResultHeader title={`${definition.from} input`}>
					<Button type="button" size="sm" variant="ghost" disabled={!source.text} onClick={() => { type(""); setName(""); setFileError(""); }}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</ResultHeader>
				<ToolField label={`${definition.from} text`} fieldId="convert-input">
					<Textarea id="convert-input" value={source.text} onChange={(event) => type(event.target.value)} spellCheck={false} className="min-h-52 font-mono text-sm" placeholder={`Paste ${definition.from} here`} />
				</ToolField>
				{(source.text === definition.sample || !source.text.trim()) && (
					<ToolDropzone title={`Open a ${definition.from} file`} subtitle="Drop a file here, or select one. Up to 25 MB." accept={definition.accept} onFiles={(files) => void open(files[0])} enablePaste={false} />
				)}
				{fileError && <ErrorNote>{fileError}</ErrorNote>}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle>Options</ToolSectionTitle>
				<div className="grid gap-4 sm:grid-cols-2">{options[kind]}</div>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title={`${definition.to} result`}>
					<CopyButton text={result.output} label={`Copy ${definition.to}`} variant="default" />
					<SaveButton content={file} name={`${name || "converted"}.${extension}`} type={`${definition.mime};charset=utf-8`} label={`Download .${extension}`} disabled={!result.output} />
				</ResultHeader>
				{result.error ? <ErrorNote>{result.error}</ErrorNote> : <Textarea readOnly aria-label={`${definition.to} result`} value={result.output} spellCheck={false} className="min-h-52 bg-(--color-background-muted) font-mono text-sm" placeholder="The result appears here" />}
				<NoteList notes={result.notes} />
			</ToolPanel>
		</ToolShell>
	);
}
