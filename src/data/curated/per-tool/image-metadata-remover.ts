import type { ManualToolContent } from "../../tool-manual-content";

// Checked with test files that carried a known marker word in every place metadata can sit.
// The cleaned bytes were searched for the marker, and the pixels compared with the original in Pillow.
export const content: ManualToolContent = {
	whatItIs: `This tool removes hidden data from a photo: the GPS position, the date, the camera and its serial number, names, captions and the small preview picture. It lists what the original gave away, cuts it out, and then reads the new file again to confirm that nothing is left.

## A photo before and after

Our test JPG was tagged at the Eiffel Tower. The page reported location 48.858400, 2.294500, taken on 2024-05-17 at 08:31:22, plus the camera make and model, the serial number, the owner and the artist. It then cut nine blocks out of the file, among them EXIF, XMP, IPTC, a comment, a content credentials record and a second picture hidden after the end of the first. The file went from 25.2 KB to 18.6 KB. We searched the clean copy byte by byte for the words we had planted and found none.

## No loss of quality in four formats

JPG, PNG, WebP and GIF files are not compressed again. The tool takes the file apart, leaves out the blocks that only describe the picture and puts the rest back together. Every pixel in our samples was identical to the original, and the animated GIF kept its three frames, their timing and its loop count.

HEIC, AVIF, BMP, TIFF and JPEG XL work differently. The picture is drawn again and saved as a JPG at 95% quality, or as a PNG if it has see-through parts. That leaves the metadata behind, but it changes the format and the size: an iPhone HEIC of 2.08 MB became a JPG of 3.85 MB.

## What stays in the file

- The color profile, because colors shift without it. A switch removes it too.
- For a photo that is stored sideways, a 26-byte note with the rotation and nothing else. Without it the picture would lie on its side.
- Technical values a PNG needs to look the same, such as gamma and print resolution.

## Files it refuses

Camera RAW files (DNG, CR2, NEF and others) cannot be cleaned here, because in them the metadata and the picture depend on each other. Export a JPG first. SVG is text, not a photo, and belongs in an SVG optimizer. PDF and video files are not supported at all. A damaged file is reported as damaged and not half cleaned.

## What no metadata tool can hide

Street signs, faces, reflections and the view from a window are in the pixels. A file name such as IMG_20240517_083122 states the date and time, so the option Replace file names turns it into photo-1. And if the photo is already online, cleaning your copy does not change the one that others have.

HDR photos from recent phones lose one more thing: the extra layer for bright screens is stored as a second picture, and it is removed. The normal picture is not affected.`,
	features: [
		"Removes EXIF, GPS, XMP, IPTC, comments, preview pictures and content credentials",
		"Shows what the original revealed: place, date, camera, serial number and names",
		"Cleans JPG, PNG, WebP and GIF without compressing the picture again",
		"Turns HEIC, AVIF, BMP, TIFF and JPEG XL into a clean JPG or PNG",
		"Reads every finished file a second time and reports anything that is still there",
		"Handles many photos in one go and packs them in a ZIP",
		"Can replace file names that contain a date",
	],
	howToUse: {
		name: "How to remove metadata from a photo",
		steps: [
			{ name: "Add your photos", text: "Drop them on Choose photos to clean, or paste one from the clipboard. Cleaning starts at once." },
			{ name: "Check what was found", text: "Under Your original told people you see the place, date and camera, if the file held them. Cut out of the file lists the removed blocks and their size." },
			{ name: "Set the options", text: "Switch on Replace file names if the names contain dates. Leave Remove the color profile too off, unless you need the smallest file." },
			{ name: "Save the copies", text: "Press Download clean copy, or Download all as ZIP for several. Your original stays as it was, so share the copy." },
		],
	},
	faqs: [
		{ question: "How do I remove the location from a photo?", answer: "Drop the photo here and download the clean copy. The GPS position goes together with all other metadata; there is no need to pick single fields." },
		{ question: "Does removing EXIF data reduce quality?", answer: "Not for JPG, PNG, WebP and GIF, where the picture data is copied unchanged. HEIC, AVIF, BMP and TIFF photos are saved again as JPG at 95% quality." },
		{ question: "Can I remove metadata from an iPhone HEIC photo?", answer: "Yes, but the result is a JPG and usually larger. The browser cannot write HEIC." },
		{ question: "Are my photos uploaded?", answer: "No. The files are opened, cleaned and saved by the page on your own device." },
		{ question: "Does a screenshot contain metadata?", answer: "Often a little, such as the time or the program that made it. It normally has no GPS position, but whatever is visible on the screen is in the picture." },
		{ question: "How can I be sure that it worked?", answer: "Each result says Read again after cleaning. For a second opinion, open the clean copy in the EXIF reader on this site." },
	],
	seoDescription: "Remove EXIF, GPS location, XMP and IPTC from photos. JPG, PNG, WebP and GIF keep every pixel; HEIC and AVIF are saved as JPG. Nothing is uploaded.",
};
