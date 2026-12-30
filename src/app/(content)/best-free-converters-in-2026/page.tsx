import type { Metadata } from "next";
import { constructPageMetadata } from "@/seo/metadata";
import GuidePage from "../guide-page";

export const metadata: Metadata = constructPageMetadata({
	title: "Best Free Converters in 2026: Files, Data and Media",
	description: "Which free converter to use for pictures, PDF and Word files, spreadsheets, video, subtitles and currency, and what every conversion loses on the way.",
	pathname: "/best-free-converters-in-2026",
});

export default function Page() {
	return (
		<GuidePage
			slug="best-free-converters-in-2026"
			name="Best Free Converters in 2026 (File, Data, and Media)"
			lead="A converter is good when it tells you what it cannot keep. Here is one for each kind of file, with that part included."
			opening={[
				"Start with the question of who asked for the other format. An upload form names the types it accepts, a program refuses what it cannot open, and in both cases the answer decides the converter. If nobody asked, leave the file as it is: most conversions lose something.",
			]}
			sections={[
				{
					heading: "Pictures",
					items: [
						"A form or an old program refuses a WebP or PNG: the [image converter](/image-converter) saves JPG, PNG, WebP or BMP, many pictures at a time. JPG has no transparency, so a logo gets a solid background.",
						"Photos from an iPhone: the [HEIC to JPG converter](/heic-converter) makes files that every program opens.",
						"A drawing or logo as SVG: [SVG to PNG](/svg-to-png) makes a picture in the size you choose. Choose it large enough, because a PNG gets blurred when it is enlarged.",
					],
				},
				{
					heading: "Documents",
					items: [
						"Scans and photos for a portal that wants one PDF: [image to PDF](/image-to-pdf). This is the one conversion here that loses almost nothing.",
						"A spreadsheet: [Excel to PDF](/xlsx-to-pdf) fits all columns on the page width and keeps text you can select.",
						"A PDF you have to edit: [PDF to Word](/pdf-to-word) gives you paragraphs, headings, simple tables and pictures to edit, but not the page design: columns and text boxes become plain text. A scan contains no text at all, so run it through [OCR](/pdf-ocr-searchable) first; that page reads English, Hindi and 14 more languages.",
						"A Word file: [Word to PDF](/word-to-pdf) helps when the device has no Word. The text stays searchable, but headers, footers, colors and text boxes are left out. For an exact copy, save as PDF in Word, Google Docs or LibreOffice instead.",
					],
				},
				{
					heading: "Tables and data",
					paragraphs: [
						"[CSV to JSON](/csv-to-json-converter) and [JSON to CSV](/json-to-csv-converter) go between spreadsheets and programs. CSV has no types and no nesting, so look at dates, long numbers and codes with leading zeros after the conversion. For configuration files there are [YAML to JSON](/yaml-to-json-converter) and [JSON to YAML](/json-to-yaml-converter); comments in the YAML file are lost, because JSON has none.",
					],
				},
				{
					heading: "Video, sound and subtitles",
					items: [
						"The [video converter](/video-converter) plays your video and records it again as WebM or, where the browser can write it, MP4. It takes about as long as the video lasts. For an hour of film, install HandBrake, which is free as well.",
						"[MP4 to MP3](/audio-to-mp3) takes the sound out of a video or changes a WAV or M4A file into MP3.",
						"Subtitles for a web player have to be VTT, and most desktop players want SRT. There is a page for each direction: [SRT to VTT](/convert-srt-to-vtt) and [VTT to SRT](/convert-vtt-to-srt).",
					],
				},
				{
					heading: "Units and money",
					paragraphs: [
						"Units convert exactly, so any calculator will do; ours are sorted by what you measure on the [unit converters](/unit-converters) page. Money is different. The [currency converter](/currency-converter) uses a daily reference rate and shows its date. Your bank or card charges its own rate, so type in the rate you were quoted when the amount matters.",
					],
				},
				{
					heading: "What no converter can do",
					paragraphs: [
						"It cannot bring back detail. Saving a small JPG as PNG gives a larger file with the same blur, and a 200-pixel logo stays a 200-pixel logo in every format. It also cannot turn a renamed file into the real thing: changing the ending in the file name changes nothing inside.",
					],
				},
			]}
			faqs={[
				{ question: "Are the files uploaded?", answer: "Not by the file converters on this page. They read and write the file inside your browser. The currency converter is the only one that fetches something, namely the rates." },
				{ question: "Is there a size limit?", answer: "Your device sets it. Photos and office files are no problem. A video of several gigabytes can fill the memory of the browser tab, and then a desktop program is the better choice." },
				{ question: "Will the result have a watermark?", answer: "No. None of the converters listed here adds one." },
			]}
		/>
	);
}
