import type { ManualToolContent } from "../../tool-manual-content";

// Written from EnvFileConverterTool.tsx and src/lib/dev/env-file.ts, tested in tests/unit/url-net-tools.test.ts.
// Sources: docs.docker.com/reference/cli/docker/container/run (env files), docs.docker.com/reference/compose-file/interpolation ($$),
// kubernetes.io "Define Dependent Environment Variables" ($$(VAR)) and "Secrets", github.com/motdotla/dotenv lib/main.js
export const content: ManualToolContent = {
	whatItIs: `Paste a .env file and get the same variables as JSON, docker run flags, a Compose block, Kubernetes YAML, shell exports or PowerShell lines. The conversion happens in your browser, and the file is not sent anywhere.

## Why copying the lines is not enough

A .env file has no official standard, and each program treats quotes, dollar signs and # in its own way. The same password can arrive changed without any error. This file shows the usual traps:

API_URL=https://api.example.com/v1#beta
export GREETING="Good\\nmorning"
PASS='a$b'
MODE=live # production

The converter reads it as API_URL with #beta included, GREETING with a real line break, PASS as a$b and MODE as live. From there, each format gets what it needs:

- Compose: PASS becomes "a$$b". With one dollar sign, Compose would look for a variable called b and leave the password as "a".
- docker run -e and shell export: every value stands in single quotes, so the shell leaves the dollar sign alone.
- docker run --env-file: no quotes at all, because Docker would make them a part of the value. GREETING is left out with a note, since that format cannot hold a line break.
- Kubernetes: values are always in quotes. Otherwise YAML would read true or 3000 as something else than text, and the cluster refuses that.
- JSON: every value is text, as it is in a real environment. PORT is "3000" and not 3000.

## The # sign

Programs disagree about this one. In Docker Compose, a # starts a comment only after a space. The dotenv package for Node.js cuts an unquoted value at the first #, wherever it stands. A password like abc#123 can therefore work in Compose and fail in Node. The page follows Compose and points out the line. Quotes around the value settle it for both.

## Lines that are left out

A name with a space, a line without an equals sign or text behind a closing quote is reported with its line number and skipped. If a name appears twice, the last value counts. References such as \${HOME}/data are kept as they are and not filled in, because the value of HOME on your computer would be wrong on the server.

## Secrets

The Kubernetes Secret output uses stringData, so you can read what you apply. The cluster stores it as base64, which is only another spelling and no encryption. Keep that file, and the .env file itself, out of Git.

Values in a docker run command stay in the history of your shell and can be seen in the list of running processes for a moment. On a shared server, use a file.

PowerShell lines set the variables for the open window only. They are gone when you close it.`,
	features: [
		"Eight output formats from one file",
		"Quotes, comments, export and values over several lines",
		"Escapes $ for Compose and $( ) for Kubernetes",
		"Names the lines it could not read",
		"Notes where Docker Compose and dotenv read a line differently",
		"Copy, or download with a fitting file name",
	],
	howToUse: {
		name: "How to convert a .env file",
		steps: [
			{ name: "Add the file", text: "Paste it into Contents of the .env file or use Open a .env file. If your system hides names that begin with a dot, pasting is quicker." },
			{ name: "Choose the format", text: "Pick one under Convert to. The hint below it says where the result belongs." },
			{ name: "Read the notes", text: "They name skipped lines and values that other programs would read differently." },
			{ name: "Take the result", text: "Press Copy result or Download." },
		],
	},
	faqs: [
		{ question: "Do I need quotes in a .env file?", answer: "Only for values with spaces at the ends, a #, quotes or a line break. Single quotes also stop programs from replacing $NAME." },
		{ question: "How do I use a .env file with docker run?", answer: "docker run --env-file app.env image. That file must not contain quotes or export, so convert it with the format docker run --env-file first." },
		{ question: "Can it turn JSON back into a .env file?", answer: "No, it works in one direction only." },
		{ question: "Should I use env or a Secret in Kubernetes?", answer: "Use a Secret for passwords and keys, because access to it can be limited separately. Plain settings can stand under env." },
		{ question: "Is it safe to paste real passwords?", answer: "The page makes no request with your text and does not store it. Extensions that may read all pages could still see it, so example values are the better choice if you only need the format." },
	],
	seoDescription: "Convert a .env file to JSON, docker run, Docker Compose, Kubernetes env or Secret, shell or PowerShell. Handles $ and # and stays in your browser.",
};
