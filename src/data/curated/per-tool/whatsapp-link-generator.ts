import type { ManualToolContent } from "../../tool-manual-content";

// Written from WhatsAppLinkGeneratorTool.tsx and src/lib/text/wa-link.ts, tested in tests/unit/url-net-tools.test.ts.
// Sources: faq.whatsapp.com/5913398998672934 (wa.me links), faq.whatsapp.com/1294841057948784 (Argentina, Mexico, leading zeros)
export const content: ManualToolContent = {
	whatItIs: `Enter a phone number and, if you like, a first message, and get a wa.me link that opens a WhatsApp chat with that number. Nobody has to save the contact first. The same link comes as a QR code for a counter, a flyer or a car window.

## Writing the number

WhatsApp wants the number in international form: country code, then number, digits only. No plus sign, no spaces or dashes, and no zero in front. This is where most hand-made links fail, since people type the number the way they dial it at home.

You can type it like that here, and it is put right. With the country code 91 and the number 098765 43210, the link becomes:

https://wa.me/919876543210

The 0 is dropped, because it is only for calls inside India. If you paste +91 98765 43210 as a whole, the 91 is not added a second time. A British 07911 123456 with the code 44 turns into 447911123456.

Two countries have their own rule. Argentine mobile numbers need a 9 behind the 54, and Mexican ones a 1 behind the 52. Both are added for you, with a note, as WhatsApp's own help page asks.

A number with too few or too many digits for its country brings an error and no link. What the page cannot know is if the number is yours and if it has WhatsApp at all. Press "Test the link" before you print anything.

## The message

The text appears in the visitor's message box. It is not sent. The visitor can change it, and has to press send. Line breaks and emoji survive, because everything is encoded for the address.

Good openers save the customer typing and tell you where the chat comes from. "Hi, I saw the blue kurta on Instagram. Is size M available?" is more useful to you than "Hello". Use another message for each place, for example one for the shop window and one for the website, and you can tell them apart without any tracking tool.

Leave the number empty and the link does something else: it opens WhatsApp with the text and lets the person choose a chat. That is the way to make a "share this" button.

## Before you publish it

A link shows your number to everyone. If it stands on a public page, programs that collect numbers can find it, so use a business number and not your private one. The link itself has no end date and keeps working until the account changes its number.

The page is not connected with WhatsApp. It only writes the address, and the number stays on your device until somebody opens the link.`,
	features: [
		"Accepts numbers with spaces, dashes, brackets, a leading 0, 00 or +",
		"Checks the length of the number for its country",
		"Adds the 9 for Argentina and the 1 for Mexico",
		"Message with line breaks and emoji",
		"Link without a number, for sharing a text to any chat",
		"QR code to download, 1024 pixels wide",
	],
	howToUse: {
		name: "How to make a WhatsApp link",
		steps: [
			{ name: "Set the country", text: "Enter the Country code, for example 91 for India. The name of the country appears below." },
			{ name: "Enter the number", text: "Type it into WhatsApp number in the way you usually write it." },
			{ name: "Add a message", text: "Message (optional) is the text that the other person finds ready to send." },
			{ name: "Try it", text: "Press Test the link and see that the right chat opens." },
			{ name: "Share it", text: "Press Copy link for a website or a profile, or Download QR code for print." },
		],
	},
	faqs: [
		{ question: "Why does my wa.me link say the phone number is not valid?", answer: "Usually the country code is missing, or a 0 or a + stands in front of the number. It should be wa.me/ followed by digits only, such as wa.me/919876543210." },
		{ question: "Does it work with WhatsApp Business?", answer: "Yes, the format is the same. The Business app also has a short link of its own under its tools menu, which hides the number in the address." },
		{ question: "Can I link to a group?", answer: "Not with a phone number. Open the group in WhatsApp, choose the invite link there, and share that address." },
		{ question: "Does the link work on a computer?", answer: "Yes. It opens a WhatsApp page that continues in the desktop app or in WhatsApp Web." },
		{ question: "Can I see how many people used the link?", answer: "Not from this page. Nothing passes through SopKit, so there is nothing to count. A different first message for each place gives you a rough idea." },
		{ question: "Will it send the message automatically?", answer: "No. WhatsApp always waits for the person to press send." },
	],
	seoDescription: "Make a wa.me link and QR code that open a WhatsApp chat with your number and a ready message. Removes the +, spaces and leading 0 that break such links.",
};
