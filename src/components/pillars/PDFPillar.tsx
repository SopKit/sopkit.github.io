/**
 * @file src/components/pillars/PDFPillar.tsx
 * @description Lead section of /pdf-tools.
 */

import {
	EyeOff,
	FileCode,
	FileDown,
	FileImage,
	FileSpreadsheet,
	FileText,
	Hash,
	LayoutGrid,
	Lock,
	Merge,
	RotateCw,
	Scissors,
	Signature,
	Stamp,
	Tags,
	Type,
	Unlock,
	Zap,
} from "lucide-react";

import { type PillarGroup, PillarGrid, PillarNotes } from "./PillarGrid";

const pdfTools: PillarGroup[] = [
	{
		title: "Pages and size",
		description: "Put the right pages in the right order, then bring the file under a limit.",
		tools: [
			{ name: "PDF Merger", icon: Merge, href: "/pdf-merger", desc: "Join several PDFs in the order you set" },
			{ name: "PDF Splitter", icon: Scissors, href: "/pdf-splitter", desc: "Save page ranges or single pages as their own files" },
			{ name: "Organize PDF Pages", icon: LayoutGrid, href: "/pdf-organizer", desc: "Drag thumbnails to reorder, rotate or delete pages" },
			{ name: "Rotate PDF", icon: RotateCw, href: "/pdf-rotation", desc: "Turn one page, odd or even pages, or all of them" },
			{ name: "Compress PDF to 200 KB", icon: FileDown, href: "/pdf-compressor-under-200kb", desc: "Aim for a limit in KB and keep typed text selectable where possible" },
			{ name: "PDF Compressor", icon: Zap, href: "/pdf-compressor", desc: "Makes the pictures inside smaller and leaves typed text as text" },
		],
	},
	{
		title: "Convert",
		description: "Each card says what survives, because no converter keeps everything.",
		tools: [
			{ name: "Image to PDF", icon: FileImage, href: "/image-to-pdf", desc: "JPG, PNG, WebP or HEIC pictures on A4 or fitted pages" },
			{ name: "PDF to JPG", icon: FileImage, href: "/pdf-to-jpg-converter", desc: "Every page as a JPG, PNG or WebP picture" },
			{ name: "Excel to PDF", icon: FileSpreadsheet, href: "/xlsx-to-pdf", desc: "All columns on one page width, with text you can select" },
			{ name: "Word to PDF", icon: FileText, href: "/word-to-pdf", desc: "Searchable text with headings, tables, links and pictures. Headers and footers are left out" },
			{ name: "PDF to Word", icon: FileText, href: "/pdf-to-word", desc: "Paragraphs, headings, simple tables and pictures to edit, without the page design" },
			{ name: "HTML to PDF", icon: FileCode, href: "/html-to-pdf", desc: "Turns one HTML file into pages whose words you can search" },
		],
	},
	{
		title: "Mark, sign and lock",
		description: "Finish a document before you send it.",
		tools: [
			{ name: "Sign PDF", icon: Signature, href: "/pdf-sign", desc: "Draw or type a signature and put it in place" },
			{ name: "Redact PDF", icon: EyeOff, href: "/pdf-redact", desc: "Removes the words under the black box instead of only covering them" },
			{ name: "PDF Editor", icon: Type, href: "/pdf-editor", desc: "Write your own text on top of a page. Existing text stays as it is" },
			{ name: "Add Page Numbers", icon: Hash, href: "/pdf-page-numbers", desc: "Choose the start number, style and position, and skip the cover" },
			{ name: "PDF Watermark", icon: Stamp, href: "/pdf-watermark", desc: "Text or a logo across every page" },
			{ name: "PDF Metadata Editor", icon: Tags, href: "/pdf-metadata-editor", desc: "Change the title, author, subject and keywords" },
			{ name: "Password Protect a PDF", icon: Lock, href: "/pdf-protect", desc: "An open password with AES-256 encryption" },
			{ name: "PDF Unlocker", icon: Unlock, href: "/pdf-unlocker", desc: "Removes a password you already know" },
		],
	},
];

const notes = [
	{
		title: "Where your files go",
		text: "Nowhere. Every tool on these cards reads and writes the PDF inside your browser. A very large file therefore needs memory on your own device, and an old phone can run out of it.",
	},
	{
		title: "Text or picture?",
		text: "Try to select a word in your PDF. If you can, the page holds real text, and a tool that keeps it is the better choice. If you cannot, the page is a scan: run it through OCR to search it, or through the compressor to send it.",
	},
	{
		title: "Edit first, lock last",
		text: "Merge, order and number the pages before you compress, and set a password at the very end. Most tools cannot open a locked file, and compressing twice costs quality.",
	},
];

export default function PDFPillar() {
	return (
		<div className="space-y-16">
			<PillarGrid groups={pdfTools} />
			<PillarNotes title="Before you start" notes={notes} />
		</div>
	);
}
