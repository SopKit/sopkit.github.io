/**
 * @file src/components/pillars/ImagePillar.tsx
 * @description Lead section of /image-tools.
 */

import {
	CircleUserRound,
	Clapperboard,
	Crop,
	Eraser,
	FileCode,
	FileImage,
	Globe,
	Images,
	MapPinOff,
	Maximize,
	Pipette,
	Printer,
	Ruler,
	SlidersHorizontal,
	Type,
	Zap,
} from "lucide-react";

import { type PillarGroup, PillarGrid, PillarNotes } from "./PillarGrid";

const imageTools: PillarGroup[] = [
	{
		title: "Size and weight",
		description: "Fewer pixels, fewer kilobytes, or the right measurements for a print.",
		tools: [
			{ name: "Image Compressor", icon: Zap, href: "/image-compressor", desc: "Set the quality or a target in KB and compare the result with the original" },
			{ name: "Image Resizer", icon: Maximize, href: "/image-resizer", desc: "Exact pixels or a percentage, with the shape kept or the edges cropped" },
			{ name: "Image Cropper", icon: Crop, href: "/image-crop", desc: "Cut to a fixed shape such as 1:1 or 16:9" },
			{ name: "Resize Image in CM", icon: Ruler, href: "/resize-image-in-cm", desc: "Type the size on paper; the DPI is written into the file" },
			{ name: "Image DPI Converter", icon: Printer, href: "/image-dpi-converter", desc: "Change only the DPI, or resize a picture to a print size" },
			{ name: "Image Metadata Remover", icon: MapPinOff, href: "/remove-image-metadata", desc: "Save a copy without location, date and camera details" },
		],
	},
	{
		title: "Change the format",
		description: "For a website or program that refuses the file you have.",
		tools: [
			{ name: "Image Converter", icon: FileImage, href: "/image-converter", desc: "Many pictures at once to PNG, JPG or WebP, saved as a ZIP" },
			{ name: "HEIC to JPG Converter", icon: FileImage, href: "/heic-converter", desc: "iPhone photos to JPEG, PNG or WebP" },
			{ name: "SVG to PNG", icon: FileImage, href: "/svg-to-png", desc: "Turn a vector drawing into a picture of the size you need" },
			{ name: "Favicon Generator", icon: Globe, href: "/favicon-generator", desc: "A site icon from an image, an emoji or one or two letters" },
			{ name: "GIF Generator", icon: Images, href: "/gif-generator", desc: "Play several pictures as one animated GIF" },
			{ name: "Video to GIF", icon: Clapperboard, href: "/video-to-gif", desc: "A GIF from part of a video, with the file size shown first" },
		],
	},
	{
		title: "Edit the picture",
		description: "Small jobs that do not need a full photo editor.",
		tools: [
			{ name: "Background Remover", icon: Eraser, href: "/background-remover", desc: "Clears a plain backdrop, or cuts out a person with a small AI model in your browser" },
			{ name: "Circular Crop", icon: CircleUserRound, href: "/circular-image-crop", desc: "A round picture with transparent corners" },
			{ name: "Photo Enhancer", icon: SlidersHorizontal, href: "/photo-enhancer", desc: "Auto fix or six sliders for a dull or soft photo" },
			{ name: "Add Watermark to Photos", icon: Type, href: "/image-watermark", desc: "Your name or logo on one photo or a whole set" },
			{ name: "Color Picker", icon: Pipette, href: "/image-color-picker", desc: "Read the HEX and RGB value of any pixel" },
			{ name: "Image to Base64", icon: FileCode, href: "/image-to-base64", desc: "A data URI to paste into HTML, CSS or JSON" },
		],
	},
];

const notes = [
	{
		title: "Where your pictures go",
		text: "The tools on these cards open, change and save the picture inside your browser. Nothing is uploaded. The AI Image Generator further down is different: it sends your text prompt to an outside service, Pollinations.",
	},
	{
		title: "JPG, PNG or WebP?",
		text: "JPG suits photos. PNG keeps transparent areas and sharp edges, so it suits logos and screenshots. WebP is usually smaller than both and works in all current browsers, but some upload forms still refuse it.",
	},
	{
		title: "Quality you cannot get back",
		text: "Every save as JPG or lossy WebP throws a little detail away, and enlarging a small picture does not add any. Keep the original and always start from it, not from a copy you have already compressed.",
	},
];

export default function ImagePillar() {
	return (
		<div className="space-y-16">
			<PillarGrid groups={imageTools} />
			<PillarNotes title="Before you start" notes={notes} />
		</div>
	);
}
