import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Fill in an address, a method, headers and a body, and get a curl command that you can paste into a terminal. Quotes are set correctly, which is the part that goes wrong most often by hand.

## Quotes in a shell

A JSON body is full of double quotes, so the command puts it into single quotes. An apostrophe in the text would end them too early. {"a":"it's"} is therefore written as '{"a":"it'\\''s"}'. It looks strange and is the correct way in bash and zsh.

The Windows command prompt does not know single quotes. Run the command in Git Bash or WSL there. In PowerShell, write curl.exe, because plain curl was another program in older versions.

## What the result contains

- --request only if the method is not the one curl would choose anyway
- one --header for each line
- --data-raw for the body, which sends an @ at the start as an ordinary sign and does not look for a file
- a backslash at the end of each line, so a long command stays readable

## Useful additions

Type these behind the command yourself. -i also shows the headers of the answer. -v shows the whole exchange, including the certificate. -L follows redirects. -o file saves the answer. --fail-with-body gives an error code for 4xx and 5xx, which a script needs.

Do not write a token into a command that others can see. It stays in the history of the shell and appears in the list of processes. curl can read it from a file with -H @headers.txt.

If you already have a command and need code for a program, use the converter instead.`,
	features: [
		"Correct quotes for bash and zsh, apostrophes included",
		"All common methods",
		"One header per line",
		"Body without surprises from @ or line breaks",
		"Long form of the options, so the command explains itself",
	],
	howToUse: {
		name: "How to create a curl command",
		steps: [
			{ name: "Enter the address", text: "Put the full address into URL." },
			{ name: "Choose the method", text: "GET reads, POST and PUT send, DELETE removes." },
			{ name: "Add headers and body", text: "One Name: Value on each line. JSON needs Content-Type: application/json." },
			{ name: "Run and paste", text: "Press Run and paste the command into a terminal." },
		],
	},
	faqs: [
		{ question: "How do I send JSON with curl?", answer: "Choose POST, add Content-Type: application/json and put the JSON into the body. Since version 7.82 curl also has --json, which does both." },
		{ question: "Does this page send the request?", answer: "No. It only writes the command." },
		{ question: "How do I send a login?", answer: "Add the header Authorization: Bearer followed by the token, or use curl -u name for a password it asks for." },
		{ question: "Is curl installed on my computer?", answer: "On macOS, Windows 10 and 11 and nearly every Linux, yes. Type curl --version to see." },
	],
	seoDescription: "Create a curl command from an address, method, headers and body. Quotes are set correctly for bash and zsh, also with JSON and apostrophes.",
};
