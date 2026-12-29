import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { getAllToolsByCategory } from "@/lib/tools";

export const metadata: Metadata = constructPageMetadata({
	title: "File Tools: ZIP, Hex Viewer, Rename, Duplicates | SopKit",
	description: "Pack and open ZIP files, read a file as hex, find out what type it really is, spot duplicates and give many files new names. Nothing is uploaded.",
	pathname: "/file-tools",
});

export default function FileToolsHub() {
	return (
		<HubPage
			title="File & Archive Tools"
			description="Open or pack a ZIP, see the bytes of a file, check whether its extension is right, find copies and rename a whole folder of files."
			route="/file-tools"
			tools={getAllToolsByCategory("files")}
			guideTitle="What each page answers"
			guidePoints={[
				"What is this file? The type detector reads the content, so a PDF that somebody named .jpg is still called a PDF.",
				"What is in this ZIP? Look at the list first and save single files, also from an archive with a password.",
				"Is this the same file? Compare two files byte by byte, or let the duplicate finder go through a folder.",
			]}
			faqs={[
				{
					question: "Do the ZIP pages or the type detector upload my files?",
					answer: "No. Your browser reads the files, and new ZIP files are written on your device.",
				},
				{
					question: "How does duplicate detection work?",
					answer: "By content. Files with the same SHA-256 hash hold the same bytes, whatever they are called. Two photos that only look alike are not duplicates in this sense.",
				},
			]}
		/>
	);
}
