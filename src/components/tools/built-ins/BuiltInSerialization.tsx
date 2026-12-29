"use client";

import DataConverter, { type ConverterKind } from "@/components/tools/developer/DataConverter";

const KINDS: Record<string, ConverterKind> = {
	"json-to-csv-converter": "json-csv",
	"json-to-tsv-converter": "json-tsv",
	"json-to-text-converter": "json-text",
	"json-to-xml-converter": "json-xml",
	"csv-to-json-converter": "csv-json",
	"tsv-to-json-converter": "tsv-json",
	"xml-to-json-converter": "xml-json",
};

export default function BuiltInSerialization({ toolId }: { toolId: string }) {
	return <DataConverter kind={KINDS[toolId] ?? "json-csv"} />;
}
