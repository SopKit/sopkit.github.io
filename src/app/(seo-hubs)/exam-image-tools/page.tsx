import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { pickTools } from "../pick-tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Exam Photo and Signature Resizers | SopKit",
	description: "Photo, signature and certificate tools for SSC, UPSC, NEET, JEE, CUET, IBPS, RRB and PAN forms, each with the KB range and the official document it comes from.",
	pathname: "/exam-image-tools",
});

const groups = [
	{
		heading: "By form",
		blurb: "The page names the document its numbers come from.",
		tools: pickTools(["ssc-photo-resizer", "ssc-signature-resizer", "upsc-photo-resizer", "upsc-signature-resizer", "neet-photo-resizer", "jee-photo-resizer", "cuet-photo-resizer", "ibps-photo-resizer", "rrb-group-d-photo-resizer", "pan-card-photo-resizer", "passport-photo-maker"]),
	},
	{
		heading: "By file size",
		blurb: "For a portal that is not listed above.",
		tools: pickTools(["compress-image-to-20kb", "signature-resizer-under-20kb", "compress-image-to-50kb", "photo-compressor-under-50kb", "resize-image-in-cm", "image-dpi-converter"]),
	},
	{
		heading: "Certificates and checks",
		blurb: "Scans as PDF, and a last look at every file.",
		tools: pickTools(["jpg-to-pdf-exam-forms", "pdf-compressor-under-200kb", "photo-name-date-editor", "form-image-size-checker"]),
	},
];

export default function ExamImageToolsHub() {
	return (
		<HubPage
			title="Exam Image Tools"
			description="One page per form, set to the KB range in its latest official document, plus tools for a limit that is not listed. Check your own notification, because rules change between cycles."
			route="/exam-image-tools"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="Exam uploads"
			guideTitle="How to prepare the uploads"
			guidePoints={[
				"Open the notification of your exam and search for \"photograph\" and \"signature\". Write down the KB range, the format and any pixel size.",
				"Check whether the form takes a photo file at all. SSC and the railway boards now take the photo live with your camera.",
				"Crop first and compress second. A signature cut close to the writing stays readable at 10 KB, and one in the middle of a white page does not.",
				"Mind the lower limit. A file of 6 KB is refused when the range starts at 10 KB.",
			]}
			faqs={[
				{ question: "Are these pages official?", answer: "No. SopKit is not connected with any exam body. The pages copy the published rule and link to it, so that you can compare the two." },
				{ question: "Are my photo and signature uploaded?", answer: "No. These tools change the picture in your browser, and nothing is sent to a server." },
				{ question: "Why does the portal still refuse my file?", answer: "Usually it is the format, a file name with spaces or symbols, or a size below the minimum. The size checker compares all of these with the rule for your exam." },
			]}
		/>
	);
}
