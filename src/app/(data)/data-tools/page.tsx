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
			description="Look into a CSV, clean it, pivot it or join two of them. Convert between CSV, JSON, Excel, YAML, XML and GeoJSON, and run SQL on a SQLite file."
			route="/data-tools"
			tools={getAllToolsByCategory("data")}
			guideTitle="Which page to start with"
			guidePoints={[
				"Cleaning, pivot tables and joins work on CSV. For an Excel workbook, turn the sheet into CSV first and back into Excel at the end.",
				"The SQLite page opens a database file, lets you edit its tables and run SQL, and saves the changed copy.",
				"Codes such as 00123 lose their zeros in many programs. The converters here keep them, but check the file after you open it in a spreadsheet.",
			]}
			faqs={[
				{
					question: "Are my spreadsheets or SQLite databases uploaded?",
					answer: "No. Your browser reads the file, and the result is made on your device. That includes the SQLite page, which runs the database engine inside the page.",
				},
				{
					question: "What tabular and spatial formats are supported?",
					answer: "You can work with CSV, TSV, JSON, JSONL, JSON5, JSONC, XLSX, YAML, XML, SQLite, vCard, iCalendar, GeoJSON, GPX, KML, and WKT.",
				},
			]}
		/>
	);
}
