/** Git command reference and undo recipes. Written for Git 2.23 (August 2019) and later. */

export type GitRisk = "discards" | "rewrites";
export interface GitCommand {
	command: string;
	what: string;
	/** "discards" can lose uncommitted work; "rewrites" changes commits others may have. */
	risk?: GitRisk;
}
export interface GitGroup {
	name: string;
	commands: GitCommand[];
}

export const GIT_GROUPS: GitGroup[] = [
	{
		name: "Start",
		commands: [
			{ command: "git init", what: "Turn the current folder into a repository." },
			{ command: "git clone <url>", what: "Copy a remote repository, with its history, into a new folder." },
			{ command: "git clone --depth 1 <url>", what: "Copy only the latest commit. Much faster for a large repository you just want to build." },
			{ command: 'git config --global user.name "Your Name"', what: "Set the name written into your commits. Do the same with user.email." },
		],
	},
	{
		name: "See what changed",
		commands: [
			{ command: "git status", what: "List changed, staged and untracked files. Add -s for a short form." },
			{ command: "git diff", what: "Show changes you have not staged." },
			{ command: "git diff --staged", what: "Show what the next commit will contain." },
			{ command: "git log --oneline --graph --all", what: "Draw the history of every branch, one line per commit." },
			{ command: "git log -p -- <file>", what: "Show every commit that touched a file, with its changes." },
			{ command: "git show <commit>", what: "Show one commit's message and changes." },
			{ command: "git blame <file>", what: "Show who last changed each line, and in which commit." },
			{ command: 'git log -S "text" --oneline', what: "Find the commits that added or removed a piece of text." },
			{ command: "git grep <text>", what: "Search the tracked files." },
		],
	},
	{
		name: "Commit",
		commands: [
			{ command: "git add <file>", what: "Stage a file. A folder works too, and . means everything below here." },
			{ command: "git add -p", what: "Choose which parts of your changes to stage, one block at a time." },
			{ command: 'git commit -m "message"', what: "Commit what is staged." },
			{ command: 'git commit -am "message"', what: "Stage every change to tracked files and commit. New files are not included." },
			{ command: "git rm --cached <file>", what: "Stop tracking a file but keep it on disk. Needed when a file was committed before it was added to .gitignore." },
			{ command: "git mv <old> <new>", what: "Rename a file and stage the rename." },
		],
	},
	{
		name: "Branches",
		commands: [
			{ command: "git branch", what: "List local branches. Add -a for remote ones, or -vv to see what each one tracks." },
			{ command: "git switch <branch>", what: "Change to a branch." },
			{ command: "git switch -c <branch>", what: "Create a branch here and change to it. The older form is git checkout -b." },
			{ command: "git switch -", what: "Go back to the branch you were on before." },
			{ command: "git branch -m <new-name>", what: "Rename the current branch." },
			{ command: "git branch -d <branch>", what: "Delete a merged branch. Git refuses if it holds unmerged commits; -D overrides that." },
			{ command: "git merge <branch>", what: "Bring another branch into the current one." },
			{ command: "git merge --abort", what: "Give up on a merge with conflicts and go back to where you started." },
			{ command: "git rebase <branch>", what: "Replay your commits on top of another branch, giving them new hashes.", risk: "rewrites" },
			{ command: "git cherry-pick <commit>", what: "Copy one commit onto the current branch." },
		],
	},
	{
		name: "Remotes",
		commands: [
			{ command: "git remote -v", what: "Show the addresses this repository fetches from and pushes to." },
			{ command: "git fetch --prune", what: "Download new commits without touching your files, and drop references to deleted remote branches." },
			{ command: "git pull --rebase", what: "Fetch, then replay your unpushed commits on top, avoiding a merge commit." },
			{ command: "git push", what: "Upload your commits." },
			{ command: "git push -u origin <branch>", what: "Upload a new branch and remember where it goes, so later a plain git push is enough." },
			{ command: "git push --force-with-lease", what: "Replace the remote branch after a rebase or amend, but refuse if someone else pushed since your last fetch.", risk: "rewrites" },
			{ command: "git push origin --delete <branch>", what: "Delete a branch on the remote." },
			{ command: "git remote set-url origin <url>", what: "Point origin at a new address, for example after a rename or a move from HTTPS to SSH." },
		],
	},
	{
		name: "Set work aside",
		commands: [
			{ command: 'git stash push -m "note"', what: "Put uncommitted changes away and get a clean working tree. Add -u to include untracked files." },
			{ command: "git stash list", what: "Show the stashes you have." },
			{ command: "git stash pop", what: "Bring back the latest stash and remove it from the list. After a conflict the stash is kept." },
			{ command: "git worktree add <folder> <branch>", what: "Check out a second branch in another folder, without stashing anything." },
			{ command: "git worktree list", what: "Show the linked working trees." },
		],
	},
	{
		name: "Tags and searching history",
		commands: [
			{ command: 'git tag -a v1.0.0 -m "Release 1.0.0"', what: "Mark the current commit with an annotated tag." },
			{ command: "git push origin <tag>", what: "Upload a tag. A plain git push does not send tags." },
			{ command: "git bisect start", what: "Find the commit that broke something by testing halves of the history. Follow with git bisect bad, git bisect good <commit>, and git bisect reset at the end." },
			{ command: "git reflog", what: "List where HEAD has been. This is how you find commits that seem lost." },
			{ command: "git clean -nd", what: "Preview which untracked files and folders would be deleted. Replace n with f to delete them." },
		],
	},
];

export interface UndoRecipe {
	problem: string;
	steps: string[];
	explain: string;
	risk?: GitRisk;
}

export const UNDO_RECIPES: UndoRecipe[] = [
	{
		problem: "I staged a file by mistake",
		steps: ["git restore --staged <file>"],
		explain: "Takes the file out of the next commit. Your edits stay in the file.",
	},
	{
		problem: "I want to throw away my edits to a file",
		steps: ["git restore <file>"],
		explain: "Puts back the staged version, or the last commit if nothing is staged. Git never saved those edits, so it cannot bring them back.",
		risk: "discards",
	},
	{
		problem: "The last commit message is wrong",
		steps: ['git commit --amend -m "better message"'],
		explain: "Replaces the last commit with a new one, including anything staged now. If you had pushed it, you will need git push --force-with-lease.",
		risk: "rewrites",
	},
	{
		problem: "I forgot a file in the last commit",
		steps: ["git add <file>", "git commit --amend --no-edit"],
		explain: "Adds the file to the last commit and keeps its message.",
		risk: "rewrites",
	},
	{
		problem: "Undo the last commit but keep the changes",
		steps: ["git reset --soft HEAD~1"],
		explain: "The commit goes and its changes are staged again. Leave out --soft to have them unstaged. HEAD~1 does not exist when there is only one commit.",
		risk: "rewrites",
	},
	{
		problem: "Undo the last commit and its changes",
		steps: ["git reset --hard HEAD~1"],
		explain: "Also discards every other uncommitted change to tracked files. The commit itself can still be found with git reflog.",
		risk: "discards",
	},
	{
		problem: "Undo a commit that is already pushed",
		steps: ["git revert <commit>"],
		explain: "Adds a new commit that reverses the old one, so nobody else's history changes. For a merge commit add -m 1.",
	},
	{
		problem: "I committed to the wrong branch",
		steps: ["git switch -c <new-branch>", "git switch -", "git reset --keep HEAD~1"],
		explain: "The new branch keeps the commit, then the old branch steps back by one. Unlike --hard, --keep stops if it would overwrite uncommitted edits.",
		risk: "rewrites",
	},
	{
		problem: "I need a commit back after a bad reset or rebase",
		steps: ["git reflog", "git branch rescue <hash>"],
		explain: "Find the hash from before the mistake in the reflog and give it a branch name. By default unreachable entries are kept for 30 days.",
	},
	{
		problem: "I deleted a branch",
		steps: ["git reflog", "git branch <branch> <hash>"],
		explain: "Git also prints the hash when it deletes the branch, as in “Deleted branch demo (was 1a2b3c4)”.",
	},
	{
		problem: "Get one file back from an older commit",
		steps: ["git restore --source=<commit> -- <file>"],
		explain: "Writes the old version into your working tree and leaves the rest alone. It overwrites unsaved edits to that file.",
		risk: "discards",
	},
	{
		problem: "I committed a file that should be ignored",
		steps: ["git rm --cached <file>", 'git commit -m "Stop tracking file"'],
		explain: "Add the file to .gitignore as well. It stays in the older commits, so if it held a password, change the password.",
	},
	{
		problem: "Get out of a merge or rebase that went wrong",
		steps: ["git merge --abort", "git rebase --abort"],
		explain: "Run the one that matches what you started. Both return the branch to where it was before.",
	},
];

export function searchGit(query: string): { groups: GitGroup[]; recipes: UndoRecipe[]; count: number } {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean);
	const match = (text: string) => words.every((word) => text.toLowerCase().includes(word));
	const groups = GIT_GROUPS.map((group) => ({ ...group, commands: group.commands.filter(({ command, what }) => match(`${group.name} ${command} ${what}`)) })).filter((group) => group.commands.length);
	const recipes = UNDO_RECIPES.filter(({ problem, steps, explain }) => match(`undo ${problem} ${steps.join(" ")} ${explain}`));
	return { groups, recipes, count: recipes.length + groups.reduce((sum, group) => sum + group.commands.length, 0) };
}
