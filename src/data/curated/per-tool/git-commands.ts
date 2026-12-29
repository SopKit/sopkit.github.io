import type { ManualToolContent } from "../../tool-manual-content";

// Every command and fix was run in a test repository with Git 2.43. Facts
// checked against git-reset(1), git-revert(1), git-restore(1) and git-gc(1).
export const content: ManualToolContent = {
	whatItIs: `A Git cheat sheet that starts with the mistakes. The first tab has 13 fixes, such as undoing the last commit, moving a commit to the right branch or getting a deleted branch back, each with the exact commands. The second tab lists the everyday commands by task. Search covers both.

## Undo the last commit: three answers

Which one you need depends on two questions. Is it pushed? Do you want to keep the changes?

- Not pushed, keep the changes: git reset --soft HEAD~1. The commit disappears and its files are staged again.
- Not pushed, throw the changes away: git reset --hard HEAD~1. This also discards everything else you have not committed.
- Pushed: git revert followed by the commit's hash. It adds a new commit with the opposite change, so nobody else has to repair their copy.

HEAD~1 means "one commit before the current one". HEAD~3 goes back three.

## The labels

"Can lose uncommitted work" marks commands that delete edits Git has never stored. There is no way back from those, so run git status or git stash first.

"Rewrites history" marks commands that replace commits. That is harmless on your own machine. After a push, the server refuses the next normal push, and git push --force-with-lease is the careful way to continue: it stops if someone else has pushed in the meantime. Do not do this on a branch that others work on.

## An example you can repeat

You committed to main and wanted a branch. Enter these three lines:

- git switch -c login-form creates the branch with your commit on it.
- git switch - goes back to main.
- git reset --keep HEAD~1 takes the commit off main.

Afterwards git log main ends one commit earlier and git log login-form still has it. Words in angle brackets on this page, such as <new-branch>, are for you to replace, brackets included.

## Almost nothing committed is lost

Git writes down every position of your branches in the reflog. After a bad reset or rebase, git reflog shows the older hashes, and git branch rescue with one of them brings the work back. By default such unreachable entries are kept for 30 days, only on your machine. What was never committed is not in there.

## Older versions

The list uses git switch and git restore, which arrived in Git 2.23 in August 2019. They split the old git checkout into two clearer commands. On an older system use git checkout <branch> and git checkout -- <file>.`,
	features: [
		"13 fixes for common mistakes, each with commands to copy",
		"Everyday commands grouped by task, from cloning to stashing",
		"Marks commands that can lose work and commands that rewrite history",
		"One search for commands, descriptions and fixes",
		"Every line was run in a test repository with Git 2.43",
	],
	howToUse: {
		name: "How to find the right Git command",
		steps: [
			{ name: "Look under Fix a mistake", text: "The entries describe the situation, for example I committed to the wrong branch." },
			{ name: "Or search", text: "Type a word such as stash, amend or remote into Search commands and fixes." },
			{ name: "Read the label", text: "If an entry can lose work or rewrites history, check with git status first." },
			{ name: "Copy and fill in", text: "Press Copy, paste into the terminal and replace the parts in angle brackets. Run several lines one at a time." },
		],
	},
	faqs: [
		{ question: "What is the difference between git reset and git revert?", answer: "Reset moves the branch back, as if the commit had not happened. Revert keeps it and adds a new commit that cancels it, which is right for anything already shared." },
		{ question: "What is the difference between git fetch and git pull?", answer: "Fetch downloads new commits and changes nothing in your files. Pull does a fetch and then merges or rebases them into your branch." },
		{ question: "How do I change the last commit message?", answer: "git commit --amend -m \"new message\". If the commit was already pushed, it needs a forced push after that." },
		{ question: "How do I discard all local changes?", answer: "git restore . puts tracked files back, and git clean -n lists the untracked ones that git clean -f would delete. Neither can be undone." },
		{ question: "How do I undo git add?", answer: "git restore --staged with the file name. Your edits stay in the file." },
	],
	seoDescription: "Git commands by task and 13 fixes: undo a commit, move it to another branch, recover a deleted branch. Risky ones are marked.",
};
