import type { ManualToolContent } from "../../tool-manual-content";

// The two worked examples are test photos tagged with known values, read back
// in this tool. Coordinates were checked by converting degrees to decimals by hand.
export const content: ManualToolContent = {
	whatItIs: `This EXIF reader shows the data hidden in a photo: where and when it was taken, which camera and lens took it, and the exposure settings. Choose a file and the location, if there is one, comes first, because it is the part most people do not know they are sharing.

## What you see

For a test photo that we tagged as an iPhone picture taken by the harbor in Sydney, the tool shows:

- Location: -33.856767, 151.215367, and the same point as 33° 51' 24.4" S, 151° 12' 55.3" E, 12.5 m above sea level
- Taken: 2023-06-14 18:05:09 (UTC+10:00)
- Last saved: 2024-02-01 09:30:00
- Camera: Apple iPhone 13, with the lens name
- Shutter speed 1/250 s, aperture f/1.6, ISO 64, focal length 5.7 mm (26 mm on 35 mm film)

A second photo, tagged as a Canon EOS 80D picture with no position, gives the camera, date and settings, and the line "No GPS location in this file."

Below that is the full list, 43 tags for the first photo, with a box to filter it. Copy all puts the list on the clipboard and Download JSON saves it with the tag names unchanged.

## Two dates, and only one is the shot

EXIF stores several dates. DateTimeOriginal is the moment the shutter opened. DateTime is the last time a program saved the file, and any editor may rewrite it. They look alike in most tag lists, and mixing them up can move a photo by months, as in the example above. This page labels the first as Taken and the second as Last saved.

Neither is proof. The camera writes whatever its clock says, many cameras store no time zone, and the values can be edited with free software. Treat a date in EXIF as a claim to check against something else.

## Reading the coordinates

Latitude south of the equator and longitude west of Greenwich are negative in decimal form. A reader that drops the minus sign puts Sydney in the Pacific east of Japan. Both forms here carry the direction, so you can paste either into a map.

To convert by hand, divide the minutes by 60 and the seconds by 3600: 33 + 51/60 + 24.4/3600 = 33.8568.

The position is what the phone believed. Indoors or just after switching the camera on, it can be some distance off.

## Why a photo shows nothing

- It is a screenshot, a drawing or an export with metadata switched off.
- It passed through a chat app or social network. Many of them make a smaller copy and leave the metadata behind, so ask the sender for the original file.
- Someone removed the data on purpose.

An empty result therefore does not mean that a picture is fake, and a full one does not mean that it is real.

## Privacy

The file is read on your device and not uploaded. The one thing that can leave the page is the pair of coordinates, and only if you press Show on OpenStreetMap, which opens that website at the spot. This tool reads and never changes your file. If you find a location you would rather not share, run the photo through the image metadata remover on this site before you post it.`,
	features: [
		"Shows GPS position as signed decimals and as degrees, minutes and seconds, with altitude",
		"Separates the date the photo was taken from the date the file was last saved, with the time zone when it is stored",
		"Lists camera, lens, shutter speed, aperture, ISO and focal length in plain words",
		"Shows every other tag it finds, including IPTC and XMP, in a list you can filter",
		"Copies the whole list or saves it as JSON",
		"Reads JPG, HEIC, PNG, WebP and TIFF files",
	],
	howToUse: {
		name: "How to view EXIF data",
		steps: [
			{ name: "Choose the original file", text: "Drop it on Choose a photo to read. Use the file from the camera or phone, not a copy saved from a chat." },
			{ name: "Look at Location", text: "If the photo stores a position, press Copy coordinates, or Show on OpenStreetMap to open it on a map." },
			{ name: "Read Camera and date", text: "Taken is the time of the shot. Last saved appears when another date is stored as well." },
			{ name: "Search the rest", text: "Type part of a name, such as lens or color, in Filter tags. Copy all or Download JSON keeps the full list." },
		],
	},
	faqs: [
		{ question: "How can I see where a photo was taken?", answer: "Choose the original file here and look under Location. If the camera stored a position you get the coordinates and a map link; if not, no tool can read a place from the metadata." },
		{ question: "Why is there no EXIF data in my photo?", answer: "The usual reasons are a screenshot, a copy sent through a messaging app, or an export without metadata. The original on the phone often still has it." },
		{ question: "Can EXIF data be faked?", answer: "Yes. Every field can be edited, and a camera with a wrong clock writes wrong dates without anyone cheating." },
		{ question: "Does EXIF show who took the photo?", answer: "Only if the camera or an editor was set to write a name, in fields such as Artist or Copyright. Most phone photos have neither." },
		{ question: "Does it work with iPhone HEIC photos?", answer: "The tags inside a HEIC file are read like those in a JPG. The preview picture depends on the browser and may be missing." },
		{ question: "How do I remove the location from a photo?", answer: "This page only reads. Use the image metadata remover on this site, or turn off location for the camera app before you take the picture." },
	],
	seoDescription: "See where and when a photo was taken, with camera, lens and exposure settings. Reads GPS, EXIF, IPTC and XMP in your browser, without uploading.",
};
