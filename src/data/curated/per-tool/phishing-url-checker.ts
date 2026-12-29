import type { ManualToolContent } from "../../tool-manual-content";

// Written from PhishingUrlChecker.tsx, src/lib/privacy/url-signals.ts and dns-filter.ts. Cloudflare's malware filter: developers.cloudflare.com/1.1.1.1/setup/
// .bank.in: RBI circular of 22 April 2025, rbi.org.in
export const content: ManualToolContent = {
	whatItIs: `Paste a suspicious link and the page shows in large letters which domain it really opens. It then lists the tricks it finds in the address, such as a famous name in the wrong place or a letter swapped for a look-alike. The link itself is never opened.

## Read a web address from the right

The part that counts is the domain directly before the first single slash. Everything in front of it can be chosen freely by whoever owns that domain.

Take the example on the page: http://amazon.com.account-verify.example/signin?user=you. It starts with amazon.com, and on a phone you may see nothing more. The answer reads "This link goes to account-verify.example", with one strong warning (the name Amazon on a domain that is not Amazon's) and one point to check (no encryption).

## Tricks the page recognises

- A name in front of an @: https://google.com@203.0.113.9/login opens the server 203.0.113.9.
- One character changed: paypa1.com with a digit 1, or a Cyrillic "а" in apple.
- A number instead of a name.
- Free hosting: anybody can publish at something.netlify.app within minutes, and banks do not.
- Short links, forwarding addresses inside the link, and downloads such as .apk.

It knows 16 large brands, among them Google, Amazon, PayPal, Flipkart, Paytm and PhonePe. A fake of your local bank will not trigger the brand warning, so the large line at the top remains the most useful part.

## No warning is not a guarantee

An address can look perfect and still belong to a thief, and an honest shop can have been hacked. This page therefore never says "safe".

With Check Malware List you can ask one more question. Your browser sends the host name, without the rest of the link, to Cloudflare's malware-blocking DNS service. If the name is on its list, the page says so. You can see how that looks with phishing.testcategory.com, a harmless address that Cloudflare keeps for tests. New phishing sites are missing from every list during their first hours, and those are the hours in which most messages go out.

## Indian bank websites

The Reserve Bank of India told banks to move their websites to addresses that end in .bank.in by 31 October 2025. Nobody outside banking can register such a name. The ending has to be the real end of the domain: sbi.bank.in qualifies, sbi.bank.in.example.com does not.

## If you have already clicked

Opening a page is rarely the problem; typing something into it is. If you entered a password, change it now on the real site and wherever else you use it. If you gave card or UPI details, call your bank. In India, report money fraud at once by phone on 1930 or at cybercrime.gov.in. The sooner the bank knows, the better the chance to stop a transfer.`,
	features: [
		"Shows the registered domain that a link really opens",
		"Spots brand names in the wrong place and one-letter changes",
		"Decodes punycode and mixed alphabets",
		"Explains @ signs, IP addresses, short links and forwarding addresses",
		"Optional check against Cloudflare's malware and phishing list",
		"Reads the address as text and never loads the page",
	],
	howToUse: {
		name: "How to check a suspicious link",
		steps: [
			{ name: "Copy the link", text: "Long press it on a phone or right-click it on a computer. Do not open it." },
			{ name: "Paste it", text: "Put it into Web address and read the name under This link goes to." },
			{ name: "Go through the signs", text: "Warning means that a known trick is in use. Check means that you should think about it." },
			{ name: "Ask the list", text: "Press Check Malware List to see whether Cloudflare already blocks the name." },
		],
	},
	faqs: [
		{ question: "How can I tell if a link is fake?", answer: "Find the domain before the first single slash and ask whether the sender owns it. If the message creates pressure, go to the website by typing its address yourself." },
		{ question: "Is a site with a padlock safe?", answer: "The padlock only means that the connection is encrypted. Phishing sites get certificates for free like everybody else." },
		{ question: "Can this check a bit.ly link?", answer: "It tells you that the target is hidden. Add a plus sign to the end of a bit.ly link in your browser to see where it leads before you go there." },
		{ question: "Is it dangerous to paste the link here?", answer: "No. It is handled as text. Only the button for the malware list sends anything, and then just the host name." },
		{ question: "What does xn-- in an address mean?", answer: "It is the technical spelling of a name with letters outside a to z. The page shows the readable form and warns if alphabets are mixed within a word." },
		{ question: "Where do I report a phishing site?", answer: "Google accepts reports at safebrowsing.google.com/safebrowsing/report_phish, and most banks have an address for them. Forward the message there before you delete it." },
	],
	seoDescription: "Paste a link to see which domain it really opens and which tricks it uses, without opening it. Can ask Cloudflare's phishing list. Never says a site is safe.",
};
