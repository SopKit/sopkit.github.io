import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against chmod(1) and ls in GNU coreutils, chmod(2) and
// umask(2), and ssh(1) (private key must not be accessible by others).
export const content: ManualToolContent = {
	whatItIs: `chmod 755 means: the owner can read, write and execute, and everyone else can read and execute. This calculator converts in every direction. Type a number, type letters such as rw-r--r--, or tick the boxes, and the others follow, together with the full command for your file.

## How the number is made

Each digit is a sum. Read is 4, write is 2, execute is 1. The first digit is for the owner, the second for the group, the third for everyone else.

For 640: 6 is 4 + 2, so the owner reads and writes. 4 lets the group read. 0 gives others nothing. ls -l shows it as rw-r-----, and with letters the command is chmod u=rw,g=r,o= file.

## Which one do I need?

- Web pages and images: 644. The server only has to read them.
- Directories: 755. Without execute on a directory nobody can enter it, even to open a file they may read.
- Scripts you start directly: 755, or 700 if only you use them.
- SSH private keys: 600. The ssh program refuses a key that other accounts can read.
- .env and other files with passwords: 600, or 640 with the web server's group.

777 is almost never the answer. It lets every account and every hacked website on the machine change the file. When something "only works with 777", the owner is wrong, and chown fixes that.

## Files and directories together

chmod -R 755 on a project makes every text file executable. A capital X avoids it: chmod -R u=rwX,go=rX project gives execute to directories, and to files that already had it, and leaves the rest alone.

## The fourth digit

A mode may have a digit in front, as in 4755 or 1777. Tick Setuid, Setgid or Sticky to see it.

- 4, setuid: the program runs as its owner. passwd works this way.
- 2, setgid: on a directory, new files take the directory's group, which suits a team folder (2775).
- 1, sticky: on a directory, only the owner of a file can delete it. /tmp has 1777.

In letters they take the place of x: rwsr-xr-x is 4755. A capital S or T means the special bit is set but execute is not.

## Umask

New files start from 666 and new directories from 777, and the umask takes bits away. With 022 you get 644 and 755; with 027, 640 and 750. It removes bits rather than subtracting numbers: umask 033 gives 644 for a file, although 666 minus 033 would be 633.`,
	features: [
		"Converts between octal, rwx letters, checkboxes and u=,g=,o= clauses",
		"Accepts 755, 0755, 4755, rwxr-xr-x and the first column of ls -l",
		"Setuid, setgid and sticky bits, including capital S and T",
		"Builds the chmod command with your file name, quoted when it contains spaces",
		"Umask calculator for new files and new directories",
		"Warns about modes that let every account write",
	],
	howToUse: {
		name: "How to work out a chmod number",
		steps: [
			{ name: "Start from what you know", text: "Enter a number or letters in Mode, as a number or letters, or tick Read, Write and Execute for Owner, Group and Others." },
			{ name: "Or start from a common mode", text: "Pick an entry under Common modes, such as 600 for private files." },
			{ name: "Read the meaning", text: "The lines under the results say what each group of users can do, and flag risky settings." },
			{ name: "Copy the command", text: "Type your file name and copy the line labelled Command." },
		],
	},
	faqs: [
		{ question: "What is the difference between 644 and 755?", answer: "The execute bit. 644 suits files that are only read, and 755 suits directories and programs." },
		{ question: "What does chmod +x do?", answer: "It adds execute for owner, group and others, except where your umask blocks it, and leaves the other bits alone. A file with 644 becomes 755." },
		{ question: "Why do I get Permission denied with 755?", answer: "One of the directories above may lack execute, or the disk may be mounted with noexec. A script can also fail because its first line names an interpreter that does not exist." },
		{ question: "What does the plus sign after rwxr-xr-x mean?", answer: "The file has an access control list with extra rules. Use getfacl to see them, because the nine letters do not tell the whole story." },
		{ question: "Does chmod work on Windows?", answer: "Only inside WSL, Git Bash or similar. Windows itself uses its own access lists, which have no octal number." },
	],
	seoDescription: "Convert chmod numbers to rwx letters and back with checkboxes, including 4755 and sticky bits, plus a umask calculator and ready command.",
};
