import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Create a signed JSON Web Token for a test. Enter the claims and a secret, choose HS256, HS384 or HS512, and you get a token that your server accepts, if it knows the same secret.

## The claims

A token consists of a header, the claims and a signature. The claims are a JSON object. Some names have a fixed meaning:

- sub: who the token is about, usually a user ID
- iss and aud: who issued it and for whom
- iat: when it was issued
- exp: when it ends, in seconds since 1970

{"sub":"42","exp":1798761600} is valid until 1 January 2027. The classic mistake is to give milliseconds, 13 digits long. Then the token is valid for thousands of years. The timestamp converter gives you the right number.

## The secret

For HS256, RFC 7518 asks for a key of at least 32 bytes. A word such as secret can be found by trying a list, and then anyone can create tokens for your server. Use a random one with the password generator, and never the real secret of your live system on any website, even though this page works without a server.

HS means one shared secret for signing and checking. Tokens from Google, Auth0 or Azure mostly use RS256, a pair of keys. This tool does not create those.

## Trying the server

Send the token in the header Authorization: Bearer and the token. A good test has four of them: a valid one, one that has ended, one with another secret, and one with changed claims. The server must refuse the last three.`,
	features: [
		"HS256, HS384 and HS512",
		"Any claims as JSON",
		"Signed in your browser, without a server",
		"Token ready to copy",
		"Secret field is hidden while you type",
	],
	howToUse: {
		name: "How to create a JWT",
		steps: [
			{ name: "Write the claims", text: "A JSON object, with exp in seconds." },
			{ name: "Enter a secret", text: "The one your test server uses." },
			{ name: "Choose the algorithm", text: "HS256 unless your server says otherwise." },
			{ name: "Run it", text: "Press Run JWT Generator and copy the token." },
		],
	},
	faqs: [
		{ question: "Can anyone read the claims?", answer: "Yes. They are only coded and not encrypted, so leave private data out." },
		{ question: "How do I check a token?", answer: "The JWT decoder shows its content and checks the signature." },
		{ question: "Why does my server say invalid signature?", answer: "The secret or the algorithm is different. Some servers expect the secret in Base64." },
		{ question: "Is the time of issue added?", answer: "No. Only the claims you write are in the token." },
	],
	seoDescription: "Create a signed test JWT with HS256, HS384 or HS512 from your own claims and secret. Signed in the browser, with notes on exp and key length.",
};
