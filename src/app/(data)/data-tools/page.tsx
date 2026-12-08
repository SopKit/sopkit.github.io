import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { getAllToolsByCategory } from "@/lib/tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Data Tools — CSV, JSON, SQLite & GeoJSON | SopKit",
	description: "Clean, query, transform, and convert CSV, JSON, Excel, YAML, XML, SQLite databases, and GeoJSON datasets locally inside your browser.",
	pathname: "/data-tools",
});

export default function DataToolsHub() {
	return (
		<HubPage
			title="Data & Spreadsheet Tools"
			description="Explore tables, run local SQLite queries, convert between JSON, CSV, XLSX, YAML, XML, and GeoJSON, and validate datasets without uploading files."
			route="/data-tools"
			tools={getAllToolsByCategory("data")}
			guideTitle="Browser-Local Data Workflows"
			guidePoints={[
				"Inspect, clean, pivot, and join multi-column CSV or Excel workbooks locally inside memory.",
				"Query SQLite files interactively with WebAssembly SQLite and export query results cleanly.",
				"Validate JSON Schema, apply RFC 6902 patches, and convert GeoJSON, GPX, KML, and WKT files offline.",
			]}
			faqs={[
				{
					question: "Are my spreadsheets or SQLite databases uploaded?",
					answer: "No. CSV Studio, Excel converters, JSON tools, and SQLite WASM run strictly in your local browser memory.",
				},
				{
					question: "What tabular and spatial formats are supported?",
					answer: "You can work with CSV, TSV, JSON, JSONL, JSON5, JSONC, XLSX, YAML, XML, SQLite, vCard, iCalendar, GeoJSON, GPX, KML, and WKT.",
				},
			]}
		/>
	);
}
