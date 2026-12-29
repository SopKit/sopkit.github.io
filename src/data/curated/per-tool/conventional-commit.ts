import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against conventionalcommits.org/en/v1.0.0, semver.org and the
// source of commitlint's config-conventional preset.
export const content: ManualToolContent = {
	whatItIs: `Conventional Commits is a small set of rules for the first line of a commit message: a type, an optional scope in brackets, a colon and a description, as in feat(export): add JSON export. Fill in the fields and this builder writes the message, the matching git commit command and a check of the usual slips.

## Which type?

Only two have a meaning in the specification itself:

- feat adds something users can use.
- fix repairs a bug.

The specification allows others and names the usual set, which grew out of the Angular project's convention: docs, style (formatting, not CSS design), refactor, perf, test, build, ci and chore. The list here has those and revert. If you hesitate between two, the change may be two commits.

## Marking a breaking change

Suppose your API returned created_at as a number and now returns a string. Choose feat, scope api, description "return dates as ISO strings", and write "created_at is now a string, not a number" under What breaks. The result has an exclamation mark in the first line and a footer in capitals:

- feat(api)!: return dates as ISO strings
- BREAKING CHANGE: created_at is now a string, not a number

Either of the two is enough for the specification. With both, a reader of the short log sees the warning and the changelog gets the explanation.

## What the version number does with it

Tools such as semantic-release read these messages and choose the next version. A fix takes 1.4.2 to 1.4.3, a feat to 1.5.0 and a breaking change to 2.0.0. Before 1.0.0 the rules of Semantic Versioning allow any change, and projects configure this differently.

The Check box shows which of these your message calls for, along with the length of the first line.

## Style rules people add on top

These are not in the specification, but many repositories enforce them with commitlint, whose standard preset rejects a first line above 100 characters, a full stop at its end and a description that starts with a capital letter. GitHub shortens long first lines in its lists after about 72 characters.

Write the description as a command, "add" and not "added". It completes the sentence "If applied, this commit will ...".

## Footers

Footers go last, one per line, as Token: value or Token #value: Refs: #123, Reviewed-by: Ada, Closes #42. The token has hyphens where a phrase would have spaces, with BREAKING CHANGE as the only exception. A line that does not fit is reported, because Git tools would read it as part of the body.`,
	features: [
		"Builds the header, body and footers in the order the specification asks for",
		"Adds ! and a BREAKING CHANGE footer for incompatible changes",
		"Says whether the message means a patch, minor or major release",
		"Points out long first lines, full stops, capitals and past tense",
		"Writes a git commit command for bash and zsh with quotes escaped",
		"Downloads the message as a file for git commit -F",
	],
	howToUse: {
		name: "How to write a conventional commit message",
		steps: [
			{ name: "Type and scope", text: "Choose the Type and, if your project uses them, enter the part of the code under Scope." },
			{ name: "Describe the change", text: "Keep Description on one line. Reasons and background go into Body." },
			{ name: "Mark what breaks", text: "Tick Breaking change, or write a sentence under What breaks to add the footer as well." },
			{ name: "Build and use it", text: "Press Build commit message, read the Check box, and copy the message or the whole command." },
		],
	},
	faqs: [
		{ question: "Is the scope required?", answer: "No. Leave it empty and the brackets disappear. If you use one, keep to a short list of nouns that everybody knows, such as api, ui or deps." },
		{ question: "Which type is right for updating a dependency?", answer: "Often build or chore, with the scope deps. Use fix if the update repairs a bug for your users, since only that leads to a release." },
		{ question: "Do I need this for every commit?", answer: "If you squash pull requests, only the final message counts, which is usually the title of the pull request." },
		{ question: "How do I write a revert?", answer: "The specification leaves it open. Its suggestion is the type revert with a footer such as Refs: 676104e that names the commits." },
		{ question: "Does the command work in Windows PowerShell?", answer: "Not always, because quotes are escaped differently there. Download the message and run git commit -F commit-message.txt instead." },
	],
	seoDescription: "Build a Conventional Commits message with type, scope, body and breaking change footer. Shows the version bump and the git command to run.",
};
