import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { pickTools } from "../pick-tools";

export const metadata: Metadata = constructPageMetadata({
	title: "QR Code Tools: Create, Scan, WiFi and UPI | SopKit",
	description: "Make a QR code for a link, a WiFi login, a UPI payment or a contact card, read one from a screenshot, and create EAN, UPC and Code 128 barcodes.",
	pathname: "/qr-tools",
});

const groups = [
	{
		heading: "Make a QR code",
		blurb: "The type decides what the phone offers to do: open a page, join a network or start a payment.",
		tools: pickTools(["qr-code-generator", "wifi-qr", "qr-code-for-upi-payment", "vcard-qr"]),
	},
	{
		heading: "Read and check",
		blurb: "Look before you tap.",
		tools: pickTools(["qr-code-reader", "upi-id-validator"]),
	},
	{
		heading: "Barcodes",
		blurb: "For products, stock and labels.",
		tools: pickTools(["barcode-generator", "upc-barcode"]),
	},
];

export default function QrToolsHub() {
	return (
		<HubPage
			title="QR Tools"
			description="Make a code for a link, a WiFi network, a UPI payment or a contact, and read a code you were sent before you open what is in it."
			route="/qr-tools"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="QR codes and barcodes"
			guideTitle="Before you print a code"
			guidePoints={[
				"Test the printed code, not the one on your screen, with two different phones.",
				"Keep the code darker than its background and leave the white margin around it. Phones look for that margin.",
				"Size it for the distance. A common rule of thumb is one tenth: a code read from one meter away should be about 10 cm wide.",
				"A WiFi code holds the password as readable text. Put a guest network on it, not the one your own devices use.",
			]}
			faqs={[
				{ question: "Do the codes expire?", answer: "No. A code made here holds the link or text itself and does not run through our server. It stops being useful only if the page behind the link goes away." },
				{ question: "Can I change the link later?", answer: "Not in a printed code. Point it to an address you control, such as a page on your own site, and change what that page shows." },
				{ question: "Can I use one for a restaurant menu?", answer: "Yes. Put the menu online as a web page or PDF, then turn its address into a code with the QR Code Generator. A page that fits a phone reads better than a PDF made for paper." },
			]}
		/>
	);
}
