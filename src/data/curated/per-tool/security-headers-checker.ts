import type { ManualToolContent } from "../../tool-manual-content";

// Written from SecurityHeadersChecker.tsx and src/lib/privacy/security-headers.ts. HSTS: RFC 6797. Header behaviour: MDN reference pages.
export const content: ManualToolContent = {
	whatItIs: `Enter a web address to see which security headers the site sends and whether browsers would act on them. A header that is present but written wrongly protects nobody, so each value is read and judged, not only ticked off.

## Four that every site should have

- Strict-Transport-Security makes browsers use https without asking, for as long as max-age says.
- Content-Security-Policy limits where scripts may come from. It is the second line of defence if somebody manages to inject code.
- frame-ancestors, or the older X-Frame-Options, stops other sites from showing yours in an invisible frame.
- X-Content-Type-Options: nosniff stops browsers from guessing file types.

The rest are listed as optional, because it depends on your site whether they help. A missing Referrer-Policy, for instance, is no hole: current browsers already send other sites just your domain name.

## Two sites compared

On 30 December 2026 example.com had none of the four. That is acceptable for one static page without a login. github.com had all four, with an HSTS value of 365 days that includes subdomains. Its policy also names frame-ancestors, and the page explains that browsers then ignore X-Frame-Options.

## Values that look right and do nothing

- max-age=300 keeps HTTPS mandatory for five minutes.
- A policy with 'unsafe-inline' for scripts lets injected inline scripts run.
- X-Frame-Options: ALLOW-FROM is obsolete, and current browsers skip the whole header.
- Content-Security-Policy-Report-Only reports problems and blocks nothing.
- HSTS sent over plain http is ignored.

There is no letter grade here. Grades invite people to add headers until the A appears, even if one of them breaks the payment page.

## How to add them without breaking the site

Copy the suggested lines and put them on a test copy first. Start with nosniff and the frame rule, which rarely cause trouble. For the content policy, begin with the Report-Only form, open every type of page, and read the browser console for a week or so. HSTS deserves the most care. Once a browser has seen it, visitors cannot get back to http until the time is over, and includeSubDomains extends that to every subdomain, also the forgotten one with the old camera or intranet.

Where the lines go depends on the host: add_header in nginx, Header set in Apache, a settings page or a file named _headers on hosting platforms. Some platforms, GitHub Pages among them, do not let you set response headers.

## Live check or pasted headers

For a live check, our server opens the address and returns what it received. Firewalls and bot filters sometimes treat a server differently from a browser. If the result looks odd, or the site is not public, use the Paste headers tab with the output of curl -I. That text stays on your computer.`,
	features: [
		"Reads the live headers of any public page, after redirects",
		"Judges the value of each header, not only its presence",
		"Separates four basic protections from optional ones",
		"Offers lines to copy for what is missing or weak",
		"Points out headers that give away software versions",
		"Second tab for pasted headers of internal sites",
	],
	howToUse: {
		name: "How to check security headers",
		steps: [
			{ name: "Enter the page", text: "Type the address under Web address and press Check Headers." },
			{ name: "Confirm the target", text: "Page that answered shows where redirects led. Make sure it is the page you meant." },
			{ name: "Read the results", text: "Missing and Weak come with an explanation. Optional ones can wait." },
			{ name: "Copy the lines", text: "Take them from Headers to start from and try them on a test copy of your site." },
		],
	},
	faqs: [
		{ question: "Which security headers does a website need?", answer: "HSTS, a content policy, a rule against framing and nosniff. The others depend on what the site does." },
		{ question: "Do security headers help with Google ranking?", answer: "Google has not named them as a ranking signal. HTTPS is one, and HSTS only makes sure that HTTPS is used." },
		{ question: "Can I set headers in HTML?", answer: "Only a content policy works in a meta tag, and there without frame-ancestors. HSTS and nosniff must come from the server." },
		{ question: "Why does the result differ from my browser?", answer: "Bot protection, a cached copy or a login page can give our server another answer. Paste what your own browser received to be sure." },
		{ question: "Should I still send X-XSS-Protection?", answer: "No. Browsers have removed the filter behind it, and it opened holes of its own." },
		{ question: "Is it allowed to check a site that is not mine?", answer: "The check opens one public page like any visitor and reads what the server sends to everybody." },
	],
	seoDescription: "Check HSTS, Content-Security-Policy, framing and nosniff on a live site or in pasted headers. Shows values that browsers ignore. No letter grade.",
};
