import type { ManualToolContent } from "../../tool-manual-content";

// Written from AiImageDetector.tsx and src/lib/privacy/ai-labels.ts. IPTC source types: cv.iptc.org/newscodes/digitalsourcetype and developers.google.com/search/docs/appearance/structured-data/image-license-metadata. C2PA: spec.c2pa.org
export const content: ManualToolContent = {
	whatItIs: `Open a picture and this page tells you whether the file carries a label that says "made with AI". It reads Content Credentials, the source type that press agencies and Google use, and the prompts that Stable Diffusion programs leave behind. It does not judge the picture by how it looks, and a picture without a label can still be AI.

## Why it reads labels and gives no percentage

Programs that guess from pixels are wrong often enough to do harm. They stumble over compression, filters and unfamiliar styles, and a result such as "87% AI" gives no reason that anybody could check. A label is different. It is there or it is not, and you can read what it says.

## The three kinds of marks

- Content Credentials, also called C2PA: a signed record inside the file. Several AI image services write it, and so do some cameras and Photoshop. The page shows the program named in it.
- The IPTC digital source type: one word in the metadata. "trainedAlgorithmicMedia" stands for AI, "compositeWithTrainedAlgorithmicMedia" for a photo with AI parts, and "digitalCapture" for a camera.
- Generation settings in PNG files. AUTOMATIC1111, Forge, ComfyUI and InvokeAI save the prompt, the seed and the model unless the user turns that off.

## Two files we tried

A PNG with Stable Diffusion settings gave "The file says that it was made with AI", followed by the stored text: the prompt "a red bicycle in the rain, street photo", 20 steps, seed 42 and the name of the model.

A photo edited in Photoshop 21.1 gave "No AI label found", and the page listed the software from its EXIF block. Correct, but it is not proof of a real photo.

## Labels get lost easily

WhatsApp, Instagram and most other networks rebuild pictures on upload and drop the metadata. So does a screenshot, and so do many editors on export. That is why most AI pictures you meet online carry no mark at all. Try to find the original: the earliest upload, the photographer's site, the file as an attachment and not as a chat picture.

Labels can also be false. Metadata is plain text that anybody can change with a free program. C2PA records are signed against that, but this page does not verify the signature. For a file that matters, open it on contentcredentials.org/verify, which does.

## If there is no label

- Search for the picture with Google Lens or TinEye. An older copy or the real scene often turns up.
- Ask for the camera original, together with the shots before and after it.
- Look for the event in other sources. A real fire or accident has more than one photographer.
- Be careful with the old advice to count fingers. Current generators usually get hands right.

Never accuse a person, or reject a student's or artist's work, because of a tool like this one.`,
	features: [
		"Finds C2PA Content Credentials in JPEG, PNG, WebP, AVIF and HEIC",
		"Reads the IPTC digital source type from XMP data",
		"Shows Stable Diffusion prompts and ComfyUI workflows stored in PNG files",
		"Lists camera and software from EXIF",
		"Quotes what it found, so you can judge it yourself",
		"Opens the picture on your device without uploading it",
	],
	howToUse: {
		name: "How to check a picture for AI labels",
		steps: [
			{ name: "Get the original", text: "Download the file itself. A screenshot has lost every label." },
			{ name: "Open it", text: "Drop it on Choose a picture or drop it here, or paste it from the clipboard." },
			{ name: "Read the headline", text: "It says whether the file claims to be made with AI, partly with AI, by a camera, or nothing." },
			{ name: "Look at the evidence", text: "Each label is listed with its source. Metadata found shows which blocks the file has at all." },
		],
	},
	faqs: [
		{ question: "Can this prove that an image is real?", answer: "No. It can only report what the file says about itself, and a missing label is the normal case even for AI pictures." },
		{ question: "Does ChatGPT label its images?", answer: "OpenAI says that it adds C2PA data to generated images. It survives a direct download, but not a screenshot or an upload to most social networks." },
		{ question: "Can it recognise Midjourney pictures?", answer: "Only if the file still has metadata that names it. There is no analysis of the drawing style." },
		{ question: "What is SynthID?", answer: "An invisible watermark from Google in the pixels of its AI pictures. This page cannot read it, because only Google's own tools can." },
		{ question: "Can I see the prompt of an AI image?", answer: "For PNG files straight from many Stable Diffusion programs, yes. The settings appear under the finding." },
		{ question: "How do I remove such a label?", answer: "Any program that strips metadata removes it. Think twice before you do: some platforms and laws require AI pictures to stay marked." },
	],
	seoDescription: "Read the AI labels inside an image file: C2PA Content Credentials, IPTC source type and Stable Diffusion prompts. A missing label does not prove a real photo.",
};
