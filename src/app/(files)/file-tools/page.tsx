import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { getAllToolsByCategory } from "@/lib/tools";

export const metadata: Metadata = constructPageMetadata({
	title: "File & Archive Tools — ZIP, Hex Viewer & Inspector | SopKit",
	description: "Pack and extract ZIP archives, inspect raw hex bytes, detect magic-byte signatures, find duplicate files, and batch rename files locally.",
	pathname: "/file-tools",
});

export default function FileToolsHub() {
	return (
		<HubPage
			title="File & Archive Tools"
			description="Create or inspect ZIP archives, view raw hexadecimal bytes, verify true file signatures beyond extensions, compare binary files, and batch rename."
			route="/file-tools"
			tools={getAllToolsByCategory("files")}
			guideTitle="Local File & Archive Utilities"
			guidePoints={[
				"Detect binary file headers (PNG, PDF, ZIP, ELF, PE, Wasm) by reading leading magic bytes locally.",
				"Inspect ZIP archive contents before extracting or pack multiple folders into a compressed archive.",
				"Find exact duplicate files by cryptographic SHA-256 digest and compare two files byte-for-byte.",
			]}
			faqs={[
				{
					question: "Does Zip Studio or File Inspector upload files?",
					answer: "No. ZIP compression, extraction, binary inspection, and deduplication run locally inside your browser.",
				},
				{
					question: "How does duplicate detection work?",
					answer: "Files are compared using full-file SHA-256 hashes computed locally so byte-identical files are flagged accurately regardless of filename.",
				},
			]}
		/>
	);
}
