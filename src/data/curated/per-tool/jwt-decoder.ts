import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A JSON Web Token looks like noise, but two of its three parts are only Base64URL text. Anybody who has the token can read them. This page does that for you: it writes the header and the payload as indented JSON, turns the dates into readable ones and, if you have the key, checks the signature.

Paste the token with or without the word Bearer in front of it.

## Reading and checking are two things
Decoding shows what a token says. It does not show that the token is genuine, because a forged one decodes just as well. The part after the second dot answers that question, and it needs a key:
- HS256, HS384 and HS512 use one shared secret for signing and checking.
- RS, PS and ES algorithms and EdDSA are checked with the public key of the issuer. Paste it as PEM, as a JWK or as the whole key set.

A private key is refused, since checking never needs one.

## Dates in a token
The claims exp, iat and nbf count seconds since 1 January 1970. The value 1516239022 is 18 January 2018, 01:30:22 UTC. The page says how long the token is still valid or how long ago it ended. It also points out a value in milliseconds, a common mistake that makes a token last for thousands of years.

## What to look for in a review
A header with the algorithm "none" means that nobody signed the token, and a server must refuse it. Fields such as password in the payload are pointed out as well, because the payload is readable for everybody who holds the token.`,
	features: [
		"Header and payload as indented JSON, each with its own copy button",
		"exp, iat and nbf as dates, with a clock that counts the time left",
		"Signature check for HS, RS, PS and ES algorithms and for EdDSA",
		"Public keys as PEM, JWK or a key set, picked by the key ID in the header",
		"Notes about unsigned tokens, dates in milliseconds and secrets in the payload",
		"Tokens and keys stay in the tab and are not sent anywhere",
	],
	howToUse: {
		name: "How to read a JWT",
		steps: [
			{ name: "Paste the token", text: "Copy it from the Authorization header or the cookie. The word Bearer may stay in front." },
			{ name: "Read both parts", text: "The header names the algorithm, the payload holds the claims." },
			{ name: "Look at the dates", text: "Dates and known claims shows when the token was made and when it ends." },
			{ name: "Check the signature", text: "Enter the shared secret or the public key. The line below says whether it fits." },
		],
	},
	faqs: [
		{ question: "Is it safe to paste a real token?", answer: "The page works in your browser and sends the token nowhere. A valid token is still like a password, so do not leave it in chats or screenshots, and end the session if it got out." },
		{ question: "Why does the signature not fit although the secret is right?", answer: "The secret may be stored as Base64. Turn on that switch and look again. A space or line break at the end of the secret also changes the result." },
		{ question: "Can it open a token with five parts?", answer: "No. That is an encrypted token (JWE), and only the receiver has the key for it. The page tells you so." },
		{ question: "What does an expired token mean for my code?", answer: "The server should answer with 401, and the client should ask for a new token with its refresh token or a new sign-in." },
		{ question: "Can I change a claim and sign it again?", answer: "Use the JWT generator for that. A changed payload no longer fits the old signature." },
	],
	seoDescription: "Paste a JSON Web Token to read its header, claims and dates, see how long it is still valid, and check the signature with a secret or public key.",
};
