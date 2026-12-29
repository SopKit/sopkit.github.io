import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against gitignore(5), the CC0 templates at
// github.com/github/gitignore, and "git check-ignore" in a test repository.
export const content: ManualToolContent = {
	whatItIs: `A .gitignore file tells Git which files never to add: installed packages, build output, editor settings, passwords. Tick what your project uses and copy one combined file. There are ten stacks, from Node.js and Python to Flutter and Terraform, plus sections for three editors, three operating systems, secrets and logs. The patterns come from GitHub's own public templates.

A Node.js project edited in VS Code on Mac and Windows, with the secrets section, comes to 48 patterns. Each group has a comment above it, so a colleague can see why a line is there. A pattern that two sections share is written once.

## What the sections leave in

An ignore file that hides too much is worse than a missing one, because nobody notices. These stay visible to Git on purpose:

- Lock files such as package-lock.json, yarn.lock and Cargo.lock. Commit them so that everyone installs the same versions.
- .env.example, while .env and its variants are ignored.
- Shared VS Code settings and recommended extensions. Only personal files are hidden.
- gradle-wrapper.jar, which the Gradle wrapper needs to start.

One clash to know about: the .NET section hides every folder called bin. If yours holds scripts, add !bin/ under Your own patterns.

## Pattern rules in short

- A slash at the end, dist/, matches folders only.
- A slash at the start, /build/, matches only next to the .gitignore file and not deeper.
- A star stands for any part of a name. Two stars with slashes, logs/**/debug.log, stand for any number of folders.
- An exclamation mark brings something back, as in !keep.log. Order matters: the last matching line wins. It cannot bring back a file whose whole folder is ignored.

## A file is still tracked after you ignore it

The list only affects files Git does not know yet. For one that was committed before, run git rm --cached config.local.json and commit. It stays on your disk and leaves the repository from then on.

It also stays in the history. If a password or key was ever pushed, change it; hiding the file afterwards does not take it back.

## When a rule does not do what you expect

git check-ignore -v path/to/file prints the file, line number and pattern that decided. No output means that nothing ignores it.`,
	features: [
		"18 sections: ten stacks, three editors, three systems, secrets and logs",
		"Merges them into one commented file and removes repeated patterns",
		"Keeps lock files, .env.example and shared editor settings under version control",
		"Room for your own patterns at the end, where they can override the ones above",
		"Patterns from the CC0-licensed templates at github.com/github/gitignore",
	],
	howToUse: {
		name: "How to make a .gitignore file",
		steps: [
			{ name: "Tick your stack", text: "Choose the languages and frameworks in the repository. A Next.js project needs both Node.js and Next.js." },
			{ name: "Add editors and systems", text: "Tick those your team uses, or leave them to each person's global ignore file." },
			{ name: "Add your own lines", text: "Type project folders such as /uploads/ into Your own patterns, one per line." },
			{ name: "Save it", text: "Copy the text into a file called .gitignore in the top folder of the repository, or download it and rename gitignore.txt." },
			{ name: "Check", text: "Run git status. The folders you wanted to hide should be gone from the list of untracked files." },
		],
	},
	faqs: [
		{ question: "Where does the .gitignore file go?", answer: "In the top folder of the repository. You can add more of them in subfolders, and each one applies to its own folder and below." },
		{ question: "Should .gitignore itself be committed?", answer: "Yes, so that everyone who clones the project gets the same rules. For private rules use .git/info/exclude, which is never shared." },
		{ question: "How do I ignore .DS_Store in all my projects?", answer: "Put it in one file and tell Git about it: git config --global core.excludesFile ~/.gitignore_global." },
		{ question: "Should node_modules be ignored?", answer: "Yes. package.json and the lock file are enough to install it again, and the folder can hold tens of thousands of files." },
		{ question: "How do I keep an empty folder in Git?", answer: "Git does not store empty folders. Put a small file in it, by habit called .gitkeep, and make sure no pattern ignores it." },
	],
	seoDescription: "Make one .gitignore from 18 sections: Node, Next.js, Python, Go, Rust, Java, .NET, editors, OS files and secrets. Lock files stay tracked.",
};
