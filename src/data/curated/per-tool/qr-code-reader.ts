import type { ManualToolContent } from "../../tool-manual-content";

// Written from QrReaderPremium.tsx and lib/utilities/qr-read.ts. Field parsing is tested in tests/unit/qr-code-reader.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Drop a screenshot or photo of a QR code on the box, paste it with Ctrl+V, or open the Camera tab and point your camera at the code. The text inside the code appears with a label that says what it is: a web link, a Wi-Fi network, a contact card, a UPI payment and so on.

This is the quick way to read a code that is already on your screen. A phone cannot scan its own display, but it can save a screenshot and open it here.

## What you see after a scan

Nothing opens by itself. You read the content first, then decide. A Wi-Fi poster, for example, holds this line:

- WIFI:T:WPA;S:Cafe Guest;P:pa\\;ss\\:word;;

The reader shows it as Network name Cafe Guest, Password pa;ss:word and Security WPA. The backslashes are part of the Wi-Fi format, not of the password, so they are removed. The untouched text stays below in case you need it.

## Look at a link before you open it

Anyone can print a sticker and place it over a real code on a parking meter or a menu. The code itself cannot tell you who made it. What you can check is the address, and the reader points out four things that deserve a second look:

- http instead of https, which means the page is not encrypted
- a bare number address instead of a site name
- letters borrowed from another alphabet, which can imitate a known name
- text before an @ sign, a trick that makes the wrong site look like the right one

No warning does not mean a link is safe. The address is only read, never looked up in a list of bad sites.

A UPI code gets its own note, because paying with it sends money. You do not scan a code or enter a PIN to receive money.

## When a code will not read

The picture is tried at several sizes, and then again with its contrast stretched, so tilted photos, white-on-dark codes and faded prints usually work. If yours does not:

- Crop the picture so the code fills most of it.
- Keep the blank margin around the code. A code cropped to its edge has lost something the reader needs.
- Check that the three large corner squares are all visible.
- Retake a blurred photo from slightly farther away, and let the camera focus.

Damage is less of a problem than blur. QR codes carry spare data, and the common M level can restore about 15% of a code that is dirty or torn.

## What it does not read

Only standard square QR codes. The striped barcodes on groceries, Data Matrix codes on medicine packs, Aztec codes on some train tickets and the small Micro QR format need a different scanner. A picture that holds several QR codes gives one result for each, although small ones may be missed; crop to the one you want.`,
	features: [
		"Reads PNG, JPG, WebP, GIF and SVG pictures, pasted screenshots and a live camera",
		"Splits Wi-Fi, contact, email, SMS, calendar, location and UPI codes into named fields",
		"Shows the full address and any warning signs before you open a link",
		"Handles tilted, inverted, transparent and low-contrast codes",
		"Finds more than one code in the same picture",
		"Keeps the last 10 results in this browser, with a button to clear them",
		"Switches the camera off as soon as a code is read",
	],
	howToUse: {
		name: "How to read a QR code from a picture or camera",
		steps: [
			{ name: "Choose the source", text: "Stay on Picture or screenshot, or open Camera for a printed code." },
			{ name: "Give it the code", text: "Drop, choose or paste the picture. With the camera, press Start camera and hold the code steady in view." },
			{ name: "Read the result", text: "Check the labelled fields, and any line that begins with Check first." },
			{ name: "Use it", text: "Press Copy text, or Open link for a web address. On a shared computer, finish with Clear recent codes." },
		],
	},
	faqs: [
		{ question: "How do I scan a QR code that is on my phone screen?", answer: "Take a screenshot, open this page on the same phone and choose the screenshot. No second phone is needed." },
		{ question: "Can I get a Wi-Fi password from a QR code?", answer: "Yes. The password is stored in the code as plain text, so it appears under Password. Anyone who photographs the poster can do the same." },
		{ question: "Is my picture or camera video uploaded?", answer: "No. The decoding runs in this browser tab. Results stay in the browser's own storage under Recent codes until you clear them." },
		{ question: "Why does the camera not start?", answer: "The browser needs your permission, and another app such as a video call may be holding the camera. The message on the page names the cause and what to try." },
		{ question: "Can this scan a product barcode?", answer: "No. It reads square QR codes only, not EAN, UPC or Code 128 stripes." },
		{ question: "Can a QR code contain a virus?", answer: "A code holds only a short piece of text, up to about 3,000 bytes. The danger is the page or app that text leads to, so read the address before you open it." },
	],
	seoDescription: "Read a QR code from a screenshot, photo or camera. See the link, Wi-Fi password or contact inside before you open anything. Pictures are not uploaded.",
};
