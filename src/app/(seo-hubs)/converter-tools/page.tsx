import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { pickTools } from "../pick-tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Converter Tools: Images, PDF, Audio and Data | SopKit",
	description: "Convert HEIC, WebP and SVG pictures, Excel and photos to PDF, video to MP3, JSON, CSV and YAML, or text to Base64. Files stay in your browser.",
	pathname: "/converter-tools",
});

const groups = [
	{
		heading: "Pictures",
		blurb: "For an upload form or a program that does not open the file.",
		tools: pickTools(["image-converter", "heic-converter", "svg-to-png-converter", "ico-to-png-converter", "avif-to-jpg", "tiff-converter", "image-to-base64"]),
	},
	{
		heading: "Documents and PDF",
		blurb: "Layout is the hard part here, so check the result before you send it.",
		tools: pickTools(["image-to-pdf", "heic-to-pdf", "xlsx-to-pdf", "word-to-pdf", "epub-to-pdf", "pdf-to-jpg-converter", "pdf-to-word"]),
	},
	{
		heading: "Sound and video",
		blurb: "The conversion runs on your device, so a long video takes a while.",
		tools: pickTools(["audio-to-mp3", "audio-converter", "extract-audio", "video-to-gif"]),
	},
	{
		heading: "Data files",
		blurb: "Between the formats that spreadsheets and programs use.",
		tools: pickTools(["json-to-csv-converter", "csv-to-json-converter", "json-to-yaml-converter", "yaml-to-json-converter", "json-to-xml-converter", "xml-to-json-converter", "markdown-to-html"]),
	},
	{
		heading: "Text and encodings",
		blurb: "For links, tokens and characters.",
		tools: pickTools(["base64-tool", "url-encoder-decoder", "text-to-binary-converter", "number-base-converter", "html-encoder", "html-decoder"]),
	},
];

export default function ConverterToolsHub() {
	return (
		<HubPage
			title="Converter Tools"
			description="Change a file or a piece of text into the format somebody asked for. Pick by what you have, and read what the conversion cannot keep."
			route="/converter-tools"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="Converter tools"
			guideTitle="Before you convert"
			guidePoints={[
				"Find out what the other side accepts. \"PDF or JPG under 2 MB\" already decides the format.",
				"Start from the original. A JPG made from another JPG loses a little more detail each time.",
				"PNG keeps transparent areas and JPG does not. A logo saved as JPG gets a solid background.",
				"Renaming photo.heic to photo.jpg converts nothing. The file inside stays the same.",
			]}
			faqs={[
				{ question: "Is there a file size limit?", answer: "We set none for most tools, but your device does the work, so its memory is the limit. If a phone gives up on a large video, try a computer." },
				{ question: "Are my files uploaded?", answer: "Not by the converters listed here. The file is read and written inside your browser." },
				{ question: "Can I convert many files at once?", answer: "Several pages take a whole batch, among them Image Converter, HEIC to JPG Converter, Image to PDF and MP4 to MP3 Converter. Others, such as PDF to Word, take one file at a time." },
			]}
		/>
	);
}
