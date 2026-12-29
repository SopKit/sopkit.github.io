import ToolLayout from "@/components/tools/shared/ToolLayout";
import PDFPillar from "@/components/pillars/PDFPillar";
import { generateToolMetadata } from "@/lib/seo";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";
import CategoryToolGrid from "@/components/seo/CategoryToolGrid";

export const metadata = generateToolMetadata({
	name: "PDF Tools",
	description: "Private PDF Tools: privately compress PDF documents entirely in your browser. Most tools process files on your device, with no AI training on them. Free, no signup.",
	route: "/pdf-tools",
	category: "pdf",
});

export default async function ToolPage() {
	const tool = {
        "id": "pdf-tools",
        "name": "PDF Tools",
        "description": "Merge, split, compress, convert, sign and protect PDF files in your browser, without uploading them.",
        "route": "/pdf-tools",
        "category": "pdf",
        "article": `
## Pick the tool by the problem
**Too large to send:** the PDF compressor shrinks the pictures inside the file and keeps the text selectable. A file that is mostly text has little to lose, and the tool says so.

**Wrong pages or wrong order:** merge files, split them, or use the organizer to move, rotate and remove pages. Removed pages are really gone from the saved file, not only hidden.

**It has to stay private:** protect a file with a password (AES-256), or redact names and numbers so that the text itself is removed. A black box drawn over text in a normal editor does not do that.

**It has to be edited or searched:** turn a PDF into a Word file, or add a text layer to a scan with OCR.

### Limits worth knowing
Files are processed on your own device, so very large ones depend on its memory. A PDF that needs a password to open has to be unlocked with that password first. There is no account, no watermark and no daily limit.
        `
};

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CollectionPageJsonLd groupKey="pdf" name="Free Online PDF Tools Collection" description="Free tools to merge, split, compress, convert, sign and protect PDF files." />
			<PDFPillar />
			<CategoryToolGrid
				categorySlug="pdf"
				heading="All PDF tools"
				intro="Every PDF utility on SopKit: merge, split, compress, convert, protect, and unlock documents. Most tools process files on your device."
			/>
		</ToolLayout>
	);
}
