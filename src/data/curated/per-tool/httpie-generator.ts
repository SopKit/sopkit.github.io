import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Fill in a request and get it as an HTTPie command. HTTPie is a program for the terminal like curl, with shorter commands and coloured, indented answers.

## The same request in both

With curl, a JSON request needs a method, a header and quotes: curl -X POST -H 'Content-Type: application/json' -d '{"name":"Notebook"}' https://example.com/api/items. HTTPie can write it as http POST https://example.com/api/items name=Notebook, because it makes JSON from name=value by itself.

This page writes the body with --raw. That is longer and works for every body, also for nested JSON and for text that is no JSON at all.

## Signs between name and value

- Name:Value is a header, without a space after the colon
- name=value is a text field in the JSON
- name:=5 is a number, true, a list or an object
- name==value is a parameter in the address

A header with a space after the colon is the most common mistake for people who come from curl. HTTPie then reads two arguments.

## Practical

Install it with pip install httpie, brew install httpie or the package manager of your system. The command is http, or https for addresses without a scheme. --session=name keeps cookies between calls, which is useful to test a login. --offline prints the request without sending it, a safe way to look at a command you copied from here.

In a script, add --check-status. Without it, HTTPie ends with success even when the server answers 404 or 500.`,
	features: [
		"Commands for GET, POST, PUT, PATCH, DELETE, HEAD and OPTIONS",
		"Headers in HTTPie's own notation",
		"Any body through --raw",
		"Correct quotes for bash and zsh",
		"Nothing is sent from this page",
	],
	howToUse: {
		name: "How to create an HTTPie command",
		steps: [
			{ name: "Enter the request", text: "Fill in URL and Method." },
			{ name: "Add the headers", text: "One Name: Value on each line. The tool removes the space." },
			{ name: "Add a body", text: "Paste it into Request body, or leave the field empty." },
			{ name: "Run and copy", text: "Press Run and paste the command into a terminal where HTTPie is installed." },
		],
	},
	faqs: [
		{ question: "Is HTTPie the same as curl?", answer: "No. It is a different program with friendlier commands. curl is installed nearly everywhere, HTTPie has to be added." },
		{ question: "Does HTTPie follow redirects?", answer: "Only with --follow." },
		{ question: "How do I send a file?", answer: "http POST address < file.json, or http --form POST address file@photo.png for an upload like in a web form." },
		{ question: "How do I convert a curl command?", answer: "Use the curl converter and choose httpie." },
	],
	seoDescription: "Create an HTTPie command from URL, method, headers and body, with a short guide to its signs: Name:Value, name=value, name:=5 and name==value.",
};
