// Codes checked against the test vectors in RFC 6238, appendix B, and an independent Node script; QR code read back with jsQR.
// otpauth links: https://github.com/google/google-authenticator/wiki/Key-Uri-Format
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Enter the secret key of a two-factor login and this page shows the current six-digit code, the next one and the seconds left, just like an authenticator app. It also makes the setup QR code, so developers can test a login page without reaching for a phone.

## How the code comes about

Server and app share a secret, written in Base32 with the letters A to Z and the digits 2 to 7. Both count how many periods of 30 seconds have passed since 1 January 1970, calculate an HMAC of that number with the secret, and turn part of the result into six digits. No message goes between them. That is why the codes work in flight mode, and why both clocks have to be right.

The method is called TOTP and is described in RFC 6238. The secret in the field when you open the page, JBSWY3DPEHPK3PXP, is the public example used in most manuals. Enter it in any authenticator app and you will see the same digits there at the same moment.

## Input it understands

- a secret key, in capitals or small letters, with or without spaces and hyphens
- a complete otpauth://totp/ link, from which it also takes digits, period, algorithm, service and account

If a key contains 0, 1 or 8, somebody misread the letter O, I or B. The page says so instead of showing a wrong code. Links for counter-based codes (otpauth://hotp/) are not supported.

## Testing your own login

New test secret makes a random key of 160 bits, the length RFC 4226 recommends. Fill in Service name and Account name, press Show QR code and scan it, or copy the setup link into your test script.

Keep to SHA-1, 6 digits and 30 seconds for real users. SHA-1 is fine here, as the weakness that breaks signatures does not touch HMAC. The other settings are in the standard, but according to Google's own description its Authenticator ignores algorithm and period. Such a user scans your code without an error and then gets wrong digits every time.

On the server, accept the code before and after the current one to allow for slow typing and clocks that are a little off, never accept the same code twice, and limit the number of tries: a six-digit code has only a million values.

## When a code is refused

First check the clock. If the device is more than half a minute off, set date and time to automatic. Then compare the settings with the ones the service names. Last, look at the key itself: when 2FA is set up again, the old one stops working.

## Do not run your accounts from here

The secret is the second factor. Whoever has it can make your codes for ever, without your phone. For real accounts use an authenticator app or, better, a passkey or security key, which cannot be typed into a fake website. Use this page for test accounts, or once, when you need a code and only have the written backup key at hand. The key is forgotten when you close the tab.`,
	features: [
		"Current and next code with a countdown",
		"Accepts Base32 keys and otpauth:// links",
		"6, 7 or 8 digits, periods from 5 to 600 seconds, SHA-1, SHA-256 or SHA-512",
		"QR code and setup link for authenticator apps",
		"Random 160-bit test secrets",
		"Points to the exact character that cannot be part of a key",
	],
	howToUse: {
		name: "How to get a TOTP code",
		steps: [
			{ name: "Enter the key", text: "Paste it into Secret key or otpauth:// link, or press New test secret." },
			{ name: "Check the Settings", text: "Leave 6 digits, 30 seconds and SHA-1 unless the service says something else. A link fills them in." },
			{ name: "Use the code", text: "Press Copy code. If only a few seconds are left, wait for the next one." },
			{ name: "Make a QR code", text: "For your own login page, fill in Service name and Account name and press Show QR code." },
		],
	},
	faqs: [
		{ question: "Where do I find my secret key?", answer: "It is shown once, when you turn on two-factor login, often behind a link like \"can't scan the code?\". Later the service will not show it again; you have to set 2FA up anew." },
		{ question: "Can I get into an account with this if I lost my phone?", answer: "Only if you wrote down the secret key or saved the QR code. Otherwise use the backup codes of the service or its recovery form." },
		{ question: "Why is my code different from the app?", answer: "Either the clocks differ, or the app has an older key. Test both with JBSWY3DPEHPK3PXP: if those codes match, the clocks are fine." },
		{ question: "Is it safe to enter my key here?", answer: "It is not sent or stored, and the page works offline once loaded. Still, a key belongs in as few places as possible, so keep to test accounts." },
		{ question: "How long is a code valid?", answer: "It changes every 30 seconds. Many servers also accept the one before, so a code that has just run out may still work." },
		{ question: "Does it work for Steam?", answer: "No. Steam Guard shows five letters and digits and uses its own way to form them from the same kind of secret." },
	],
	seoDescription: "Get the current 2FA code from a Base32 secret or otpauth link, see the next one and the countdown, and make a setup QR code to test your login.",
};
