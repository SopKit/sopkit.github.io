import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A digital signature in a PDF is a kind of seal. If one character of the document changes after signing, the seal no longer fits. This page tests that seal and tells you whether the document is still what was signed. It does not tell you who really signed it.

## What is checked

- Integrity: the signed part of the file is measured again and compared with the signature, using the key in the certificate that comes with the file.
- Coverage: whether the signature covers the whole file, or only an earlier version to which something was added.

## What is not checked

- The certificate chain. Anyone can make a certificate with any name in five minutes. Whether the issuer is a recognized authority is not tested.
- Revocation. A certificate can be withdrawn, for example after a stolen key. Finding out needs a request to the issuer, and this page sends none.
- Time stamps, and whether later changes were allowed by the signer.

A program with a list of trusted issuers, such as Adobe Acrobat Reader, is the right place for those questions. Use both: a green result there covers more than this page can.

## Four files we made

We signed a one-page agreement with a certificate we had made ourselves, then made variations.

- Untouched: signed content is unchanged, covers the whole file. The report adds that the certificate is self-signed.
- One digit changed: does not match.
- Something added at the end: the signed content is unchanged, but the signature covers an earlier version.
- Signed with a certificate from a test authority: unchanged, with the name of the issuer and the remark that it was not verified.

A separate program, pdfsig, came to the same results.

## Reading the result

A match with an unknown or self-signed certificate means: nobody has altered the file since that person, whoever it was, signed it. For a contract, ask the signer through another channel to confirm.

An addition after signing is not always bad. The second person to sign adds to the file as well, and so does a tool that stores proof for later. But look at what was added.

The signing time comes from the computer of the signer and can be wrong. An expired certificate is common in older documents and does not by itself make the signature worthless; what counts is the day of signing.

## Pictures of signatures

A drawn or scanned signature is only an image. If a PDF contains nothing else, the page says that no digital signature was found.`,
	features: [
		"Tells you whether signed content was changed",
		"Shows if something was added after signing",
		"Name, issuer and dates of the certificate in plain text",
		"Points out self-signed certificates",
		"Says in every report what was not checked",
		"RSA and ECDSA signatures with SHA-256, SHA-384 or SHA-512",
	],
	howToUse: {
		name: "How to check a digital signature in a PDF",
		steps: [
			{ name: "Use the original file", text: "Take the PDF as you received it. A copy that was printed, merged or compressed has lost its signature." },
			{ name: "Load it", text: "Drop the PDF into the box and press Check signatures." },
			{ name: "Read the first line", text: "It says unchanged or DOES NOT MATCH for each signature." },
			{ name: "Look at the certificate", text: "Compare name and issuer with the person or company you expect, then confirm trust in Acrobat Reader." },
		],
	},
	faqs: [
		{ question: "Does a match mean the signature is valid?", answer: "It means the document was not altered. Whether the signer is who the certificate says is a second question that this page does not answer." },
		{ question: "Why does my PDF reader say the validity is unknown?", answer: "It does not have the issuer of the certificate on its list of trusted issuers. That is a question of trust and not a sign of a changed file." },
		{ question: "Can I check a PDF that opens only with a password?", answer: "No. Do not unlock it for this purpose either: the unlocked copy is a different file, and its signature will not match. Check it in Acrobat Reader." },
		{ question: "Why is my signature of a kind that cannot be checked?", answer: "It was probably made with the old SHA-1 method or stored in an older format. Desktop readers may still show it, often with a warning." },
		{ question: "Is this check good enough for a court or an authority?", answer: "No. Use the service they name, or a qualified validation service, which also checks issuer, revocation and time." },
		{ question: "Can I repair a signature that does not match?", answer: "No. Ask the signer to send the file again or to sign the current version." },
	],
	seoDescription: "Check if a signed PDF was changed after signing and what the signature covers. Shows the certificate, but does not check its issuer or revocation.",
};
