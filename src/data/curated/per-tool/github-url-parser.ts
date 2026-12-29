import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against docs.github.com (permanent links, downloading source
// archives, checking out pull requests) and by requesting the generated raw,
// ZIP, blame, history and .patch links for public repositories.
export const content: ManualToolContent = {
	whatItIs: `Paste any GitHub address and get two things: what it points to (owner, repository, branch, path, line numbers, pull request number) and the related links you would otherwise build by hand, such as the raw file, the ZIP download and the clone commands.

From https://github.com/vitejs/vite/blob/main/README.md you get owner vitejs, repository vite, branch main, path README.md, and:

- https://raw.githubusercontent.com/vitejs/vite/main/README.md, the bare file for curl or a script
- https://github.com/vitejs/vite/archive/main.zip, the whole branch without its history
- git clone git@github.com:vitejs/vite.git, plus the HTTPS and GitHub CLI forms

## Addresses it reads

Web pages of files, folders, commits, releases, issues, pull requests, comparisons and workflow runs. Also raw.githubusercontent.com links, API addresses, ZIP links, the short form owner/repo, and remotes as git remote -v prints them: git@github.com:owner/repo.git or ssh://git@github.com/owner/repo.git.

Gists and GitHub Enterprise servers on a company's own domain are not read, and the message says so.

## The branch name problem

A GitHub address does not show where the branch ends and the path begins. In /blob/feature/login/src/index.js the branch may be feature or feature/login, and only the repository knows. The tool takes the first part and adds a note when it had to guess. Type feature/login into the Branch or tag field and the path becomes src/index.js.

If the address holds a full 40-character commit hash, there is nothing to guess. Such a link also never changes its content, while a link with main in it shows whatever is on main that day. On a file page at GitHub, pressing Y switches to the permanent form, which is the one to use in documentation and bug reports.

## Looking at a pull request on your own machine

Paste the address of a pull request, for example number 1234, and the Commands box starts with git fetch origin pull/1234/head:pr-1234. Run it inside a clone, then git switch pr-1234. This also works when the author's branch is in a fork. Adding .patch to the address gives the same change as a text file.

## What it cannot know

The page only takes the address apart. It does not contact GitHub, so it cannot tell whether the repository, branch or file exists, and links to private repositories need your own sign-in.`,
	features: [
		"Reads web, raw, API, archive and SSH forms, and plain owner/repo",
		"Builds raw, blame, history, patch and ZIP links",
		"Clone commands for HTTPS, SSH and GitHub CLI",
		"Fetch command for checking out a pull request, forks included",
		"Handles branch names with slashes through an extra field, and says when it is guessing",
		"Reads line anchors such as #L10-L20",
	],
	howToUse: {
		name: "How to get the raw link or clone command from a GitHub URL",
		steps: [
			{ name: "Paste the address", text: "Copy it from the browser or from git remote -v into GitHub address or git remote." },
			{ name: "Name the branch if needed", text: "Only when the branch contains a slash, enter it in the second field." },
			{ name: "Read it", text: "Press Read address. Parts shows the pieces, and Raw file, Links and Commands each have their own copy button." },
		],
	},
	faqs: [
		{ question: "How do I get the raw URL of a GitHub file?", answer: "Paste the normal file address here and copy the Raw file box. By hand: change github.com to raw.githubusercontent.com and remove /blob." },
		{ question: "How do I download a repository as a ZIP?", answer: "Open the ZIP link under Links. For the default branch it ends in /archive/HEAD.zip, which works whatever that branch is called." },
		{ question: "Can I download one folder?", answer: "GitHub has no link for that. Clone with --filter=blob:none --sparse and then run git sparse-checkout set with the folder's path." },
		{ question: "Why does a raw link return 404?", answer: "The repository is private, the branch or path is wrong, or the branch contains a slash that was read as part of the path. Capital letters count in paths." },
		{ question: "Does it work with GitLab or Bitbucket?", answer: "No, their addresses are built differently." },
	],
	seoDescription: "Paste a GitHub URL to get owner, repo, branch and path, plus the raw link, ZIP download, clone commands and pull request checkout.",
};
