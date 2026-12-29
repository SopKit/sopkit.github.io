import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn the title of a ticket into a branch name. "SHOP-142: Café menu loads twice" becomes feature/SHOP-142-cafe-menu-loads-twice. The name is safe for Git, for a shell and for the address of a build server.

## What Git forbids

A branch name may not contain a space, a tilde, a caret, a colon, a question mark, an asterisk, an opening square bracket or a backslash. It may not have two dots in a row, end with a dot or with .lock, or begin with a hyphen. Titles of tickets break these rules all the time. The tool removes accents and writes everything else as single hyphens.

## Conventions teams use

- feature/ for something new, fix/ for a repair, hotfix/ for a repair on the live system
- the number of the ticket at the front, so Jira, GitHub or GitLab can link it
- three to six words that a person understands

A ticket number keeps its capitals by default, because Jira looks for SHOP-142. If your team wants small letters only, switch that off. On Windows and macOS there is one more reason for a fixed rule: Feature/login and feature/login are two branches for Git but the same folder for the system, and that ends in confusing errors.

## Length

50 characters for the part after the prefix is a good limit. Names are cut at a whole word. Some systems build web addresses from the branch, and a part of a host name may not be longer than 63 characters.

One more trap: if a branch called feature exists, feature/login cannot be created, since Git stores names like folders.`,
	features: [
		"Follows the rules of git check-ref-format",
		"Keeps ticket numbers such as SHOP-142 in capitals",
		"Any prefix, or none",
		"Cuts long titles at a whole word",
		"Accents and other scripts in plain letters",
	],
	howToUse: {
		name: "How to name a branch",
		steps: [
			{ name: "Paste the title", text: "Put the ticket with its number into Input." },
			{ name: "Set the prefix", text: "Write feature, fix or whatever your team uses." },
			{ name: "Run it", text: "Press Run Git Branch Name." },
			{ name: "Create the branch", text: "Type git switch -c followed by the copied name." },
		],
	},
	faqs: [
		{ question: "How do I rename a branch?", answer: "git branch -m newname while you are on it. If it was pushed, push the new name and delete the old one on the server." },
		{ question: "Can a branch name contain a slash?", answer: "Yes. It only groups names, and many programs show the groups as folders." },
		{ question: "Can I convert several titles?", answer: "Yes. Put one on each line." },
		{ question: "Should my name be in the branch?", answer: "Some teams do that, as in ana/fix-login. It helps to clean up later, but a ticket number says more." },
	],
	seoDescription: "Make a valid Git branch name from a ticket title. Keeps SHOP-142, removes forbidden signs and accents, adds a prefix and limits the length.",
};
