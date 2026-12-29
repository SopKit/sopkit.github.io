import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Find the MIME type of a file ending, or the endings that belong to a type. photo.webp gives image/webp, and font/woff2 gives .woff2. Enter several, one on each line.

## Where the type is used

A web server sends it in the Content-Type header, and browsers trust that header more than the name of the file. A style sheet sent as text/plain is ignored. A JavaScript module with the wrong type is refused. A download sent as application/octet-stream is saved and not opened. Forms use the same names in the accept attribute, and mails use them for attachments.

## Names that cause trouble

- .js is text/javascript. The older application/javascript still works but was declared obsolete in RFC 9239
- .jpg is image/jpeg. There is no image/jpg, though some programs write it
- .ico is image/vnd.microsoft.icon on paper and image/x-icon in most server settings. Browsers accept both
- .xml is application/xml, and text/xml means the same
- .docx has the long name application/vnd.openxmlformats-officedocument.wordprocessingml.document. If a server sends application/zip for it, the setting is missing, because a .docx file is a ZIP archive inside

## Endings are a promise and not a proof

Anybody can rename a file. If your site accepts uploads, look at the first bytes of the file as well. A PNG always begins with the bytes 89 50 4E 47, whatever its name says.

The list here follows the official register at IANA, plus a few types that are common without being registered. If nothing is found, send application/octet-stream, which means "unknown bytes".`,
	features: [
		"Works in both directions, from ending to type and from type to ending",
		"Takes file names, endings with or without a dot, and types",
		"Many entries at once",
		"Follows the IANA register",
		"Says so when an entry is unknown",
	],
	howToUse: {
		name: "How to look up a MIME type",
		steps: [
			{ name: "Enter the names", text: "Type .webp, photo.webp or image/webp, one on each line." },
			{ name: "Run it", text: "Press Run MIME Lookup." },
			{ name: "Use the answer", text: "Put the type into the server setting, header or form." },
			{ name: "Test the server", text: "Open the network panel of your browser and compare the Content-Type of the file." },
		],
	},
	faqs: [
		{ question: "What is the MIME type of a PDF?", answer: "application/pdf." },
		{ question: "What is the MIME type for CSV?", answer: "text/csv. Older Windows programs may send application/vnd.ms-excel for the same file." },
		{ question: "What is application/octet-stream?", answer: "The type for unknown bytes. Browsers offer such a file as a download." },
		{ question: "Is a MIME type the same as a media type?", answer: "Yes. Media type is the current official name, MIME type the older one that most people use." },
	],
	seoDescription: "Look up the MIME type of a file ending or the endings of a type, such as .webp or font/woff2. Several at once, based on the IANA register.",
};
