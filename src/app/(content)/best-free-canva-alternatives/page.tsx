import type { Metadata } from "next";
import { constructPageMetadata } from "@/seo/metadata";
import GuidePage from "../guide-page";

export const metadata: Metadata = constructPageMetadata({
	title: "Best Free Canva Alternatives (2026)",
	description: "For layouts and photo editing: Photopea, GIMP and Inkscape. For five-minute jobs such as a resize, favicon, watermark or palette: pages that need no account.",
	pathname: "/best-free-canva-alternatives",
});

export default function Page() {
	return (
		<GuidePage
			slug="best-free-canva-alternatives"
			name="Best Free Canva Alternatives (2026)"
			lead="First decide whether you need a design program at all. Many visits to Canva are for one small change to one picture."
			opening={[
				"Canva is strong at templates, multi-page layouts and working in a team. If that is what you use, no free tool replaces all of it. The alternatives below come in two kinds: real editors, and small pages for a single step.",
			]}
			sections={[
				{
					heading: "Real editors",
					items: [
						"Photopea runs in the browser, is free, and opens and saves Photoshop files. It has layers and masks, and it says that your files are not uploaded. Expect to spend an evening learning it.",
						"GIMP is a free, open-source photo editor that you install. Good for retouching, slow for a birthday card.",
						"Inkscape is the open-source choice for logos and other vector drawings that must stay sharp at every size.",
					],
				},
				{
					heading: "Resize and crop",
					paragraphs: [
						"To make a picture 1080 by 1080, use the [image cropper](/image-crop) with the 1:1 shape and then the [image resizer](/image-resizer). For a round profile picture with transparent corners there is [circular crop](/circular-image-crop). If a form asks for less than 100 KB, [this page](/compress-image-to-100kb) works towards that limit.",
					],
				},
				{
					heading: "Remove a background",
					paragraphs: [
						"Our [background remover](/background-remover) clears a backdrop of one plain color, for example around a scanned signature or a product on white paper. It can also cut out a person with a small AI model that runs in your browser; loose hair comes out only roughly. For fur, or an object in a busy room, use the selection tools in Photopea or a paid cutout service.",
					],
				},
				{
					heading: "Icons and simple logos",
					paragraphs: [
						"The [favicon generator](/favicon-generator) makes the icon files for a website from a picture, an emoji or one or two letters, together with the HTML lines you need. The [logo generator](/logo-generator) sets a name next to an icon and saves PNG or SVG. It is meant for a side project. A company that wants to protect its mark should have it drawn.",
					],
				},
				{
					heading: "Colors",
					items: [
						"[Image color picker](/image-color-picker): click a photo or a logo and read the exact color.",
						"[Color palette generator](/color-palette-generator): start from one color and get those that match it by a rule, such as opposite or neighboring colors.",
						"[Contrast checker](/contrast-checker): test whether text stays readable on its background.",
						"[CSS gradient generator](/css-gradient-generator): for a website, not for print.",
					],
				},
				{
					heading: "Memes, watermarks and QR codes",
					paragraphs: [
						"The [meme generator](/meme-generator) puts a line of text at the top and bottom of your picture. The [image watermark](/image-watermark) adds your name or logo before you send a preview to a client. The [QR code generator](/qr-code-generator) makes a code for a poster or a menu; test it with a phone from the distance at which people will stand.",
					],
				},
				{
					heading: "Stay with Canva if you",
					items: [
						"make presentations, brochures or a month of posts in one style,",
						"share designs with people who comment and change them,",
						"want a good-looking result from a template in ten minutes.",
					],
				},
			]}
			faqs={[
				{ question: "Do these pages put a watermark on the picture?", answer: "Only the watermark page does, and there you write it yourself." },
				{ question: "Do my pictures leave my device?", answer: "Not on the SopKit pages linked here. They change the picture inside your browser. Photopea says the same about its editor. Canva stores your designs in your account, which is also what makes sharing them possible." },
				{ question: "Which one works well on a phone?", answer: "The small pages do, since each has only a few buttons. Photopea, GIMP and Inkscape are made for a large screen and a mouse." },
			]}
		/>
	);
}
