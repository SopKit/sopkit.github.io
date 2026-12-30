import type { Metadata } from "next";
import { constructPageMetadata } from "@/seo/metadata";
import GuidePage from "../guide-page";

export const metadata: Metadata = constructPageMetadata({
	title: "Best Free iLovePDF Alternatives (2026)",
	description: "iLovePDF uploads your file and caps the free plan per tool. See which PDF jobs work without an upload, and where iLovePDF is still the better choice.",
	pathname: "/best-free-ilovepdf-alternatives",
});

export default function Page() {
	return (
		<GuidePage
			slug="best-free-ilovepdf-alternatives"
			name="Best Free iLovePDF Alternatives (2026)"
			lead="Two reasons to look for one: the file should not leave your computer, or you have hit a limit of the free plan."
			opening={[
				"iLovePDF is a good service, and this page is not an attack on it. It works on its own servers. Its security page says that a file travels there encrypted and is deleted within two hours, and signed documents are kept for five years. For a flyer that is fine. For a bank statement or a client's contract you may prefer a tool that never receives the file.",
			]}
			sections={[
				{
					heading: "What the free plan allows",
					paragraphs: [
						"The limits differ from tool to tool. When we read the pricing page on 30 December 2026, the free plan allowed 25 files and 100 MB for a merge, 15 MB for Word to PDF, and one file per task for splitting and OCR. It shows ads and does not include the desktop app.",
						"The pages below have no such caps. Your own device does the work, so its memory is the limit: a scan of several hundred megabytes can be too much for a phone.",
					],
				},
				{
					heading: "Same job, no upload",
					items: [
						"Merge: [PDF Merger](/pdf-merger). For the front and back pages of a duplex scan there is [Merge Front and Back Scans](/pdf-interleave).",
						"Split or take pages out: [PDF Splitter](/pdf-splitter) and [Organize PDF Pages](/pdf-organizer).",
						"Compress: the [PDF Compressor](/pdf-compressor) makes the pictures inside a file smaller, and [Compress PDF to 200 KB](/pdf-compressor-under-200kb) works towards a limit you set. A PDF that holds mostly text is small already, and no compressor changes that much.",
						"JPG to PDF: [Image to PDF](/image-to-pdf). For application forms, [JPG to PDF for Exam Forms](/jpg-to-pdf-exam-forms) aims at the usual 50 to 300 KB.",
						"PDF to JPG: [PDF to JPG](/pdf-to-jpg-converter), with all pages in one ZIP.",
						"Protect and unlock: [password protect](/pdf-protect) and [remove a known password](/pdf-unlocker).",
						"Watermark, page numbers, rotate: [watermark](/pdf-watermark), [page numbers](/pdf-page-numbers), [rotate](/pdf-rotation).",
					],
				},
				{
					heading: "Where iLovePDF is better",
					items: [
						"PDF to Word with the layout. Our [PDF to Word](/pdf-to-word) carries over text, simple tables and pictures but not the page design, and [Word to PDF](/word-to-pdf) leaves out headers, footers and colors.",
						"OCR in many languages. Our [OCR page](/pdf-ocr-searchable) reads 16: English, ten Indian languages and five European ones.",
						"Signature requests that are sent to other people and tracked.",
						"Files that already sit in Google Drive or Dropbox.",
						"A slow phone and a large file, because a server does the work.",
					],
				},
				{
					heading: "Other options without an upload",
					paragraphs: [
						"PDFsam Basic is a free, open-source program for Windows, macOS and Linux that merges, splits and rotates offline. On a Mac, Preview joins PDFs when you drag thumbnails from one window into another. Both suit you if you do the same job every day.",
					],
				},
				{
					heading: "How to check whether a site uploads your file",
					paragraphs: [
						"Process a harmless test file once, so that the page has loaded everything it needs. Then switch on airplane mode and process a second one without reloading. If a result comes out, the work was done on your device. That is a better test than any sentence about privacy, including ours.",
					],
				},
			]}
			faqs={[
				{ question: "Is iLovePDF safe?", answer: "We know of no reason to doubt it for ordinary files. It describes its encryption and its deletion times openly. The question is only whether your document may be on somebody else's server at all, and sometimes a contract or an employer says no." },
				{ question: "Is Smallpdf different?", answer: "It is the same kind of service: you upload the file and download the result. If the upload is what bothers you, changing from one to the other does not help." },
				{ question: "Do I have to install something for the browser tools?", answer: "No. They are web pages. They work in current versions of Chrome, Edge, Firefox and Safari." },
			]}
		/>
	);
}
