// Files tested with ssh-keygen -l, -y and -p. GitHub: https://docs.github.com/en/authentication/connecting-to-github-with-ssh
// ssh-rsa signatures: https://www.openssh.com/txt/release-8.8
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make an SSH key pair in the browser and download it in the format OpenSSH writes itself: id_ed25519 and id_ed25519.pub, or the matching names for ECDSA and RSA. Put the private file into your .ssh folder, give the .pub line to GitHub or your server, and you can log in without a password.

If you have a terminal, ssh-keygen -t ed25519 does the same and asks for a passphrase on the way. This page is for the other cases: a computer where you may not install anything, a phone, a key for a deployment that you paste into a web form.

## Which type to pick

Ed25519 is the default. The public key is one short line of about 80 characters, every OpenSSH since 2014 knows it, and there is no size to choose. GitHub's current instructions make an ECDSA P-384 key instead, so that type is here too. RSA 4096 is for old devices, such as network switches that know nothing else. An RSA key starts with ssh-rsa even today; that is only its name. Since version 8.8 OpenSSH refuses the old SHA-1 signatures, not the keys.

## Putting the files in place

On macOS and Linux, move the private file into .ssh and make it readable for you only:

- mv ~/Downloads/id_ed25519 ~/.ssh/
- chmod 600 ~/.ssh/id_ed25519

Without the second step ssh answers "Permissions 0644 are too open" and ignores the key. Do not overwrite a file with the same name; if one exists, you already have a key.

Then add a passphrase, because the file from this page has none:

- ssh-keygen -p -f ~/.ssh/id_ed25519

On a server, the .pub line goes into ~/.ssh/authorized_keys as one single line. On GitHub it goes under Settings, SSH and GPG keys. Test it with ssh -T git@github.com, which greets you by name.

## The comment

The text at the end of the public line, for instance ada@laptop, has no function in the login. It tells you in two years which of five keys belongs to the machine you sold. Remember that everyone who gets the public key can read it.

## Fingerprint

The third file holds the fingerprint, which begins with SHA256: and is what GitHub shows beside a saved key. ssh-keygen -lf id_ed25519.pub prints the same value, so you can see which local file belongs to which entry.

## One key per device

Do not copy a private key between computers. If a laptop is lost, you want to delete one line on the server and keep working from the others. For a build server, make a key of its own and give it read access only, for example as a deploy key in the repository.

If a private key was ever pasted into a chat, a ticket or a repository, removing the message is not enough. Make a new pair and take the old public line off all servers.`,
	features: [
		"Ed25519, ECDSA P-256 and P-384, RSA 3072 and 4096",
		"Private key in the OpenSSH format, no conversion needed",
		"Public key as the one line that authorized_keys and GitHub expect",
		"SHA256 fingerprint as a third file",
		"Comment of your choice",
		"Files carry the names that ssh looks for, such as id_ed25519",
	],
	howToUse: {
		name: "How to create an SSH key",
		steps: [
			{ name: "Choose the Key type", text: "Leave Ed25519 unless the server is old." },
			{ name: "Write a Comment", text: "Name the person and the device. It is public." },
			{ name: "Press Make SSH key pair", text: "Download the private file, which has no ending, and the .pub file." },
			{ name: "Protect the private file", text: "Move it to .ssh, run chmod 600 and add a passphrase with ssh-keygen -p." },
			{ name: "Hand out the public key", text: "Paste the .pub line into GitHub or into authorized_keys on the server." },
		],
	},
	faqs: [
		{ question: "Which file do I paste into GitHub?", answer: "The one ending in .pub. It is a single line that starts with ssh-ed25519, ecdsa-sha2-nistp384 or ssh-rsa." },
		{ question: "Why am I still asked for a password?", answer: "Run ssh -v and look which keys are offered. Common causes are a private file with the wrong rights, a different file name, or a public line that was broken in two when pasted." },
		{ question: "Does it work with PuTTY?", answer: "Yes, after one step: load the private file in PuTTYgen through Conversions, Import key, and save it as .ppk." },
		{ question: "Is a key without a passphrase dangerous?", answer: "Anybody who copies the file can use it. For your own computer add a passphrase; for an automatic job limit what the key may do on the server." },
		{ question: "Can I use the same key for several servers?", answer: "Yes, the public part may be on any number of them. Separate keys only make it easier to withdraw one." },
		{ question: "Does SopKit keep a copy of my key?", answer: "No. It is created in the tab and disappears with it. If you lose the file, make a new pair." },
	],
	seoDescription: "Create an Ed25519, ECDSA or RSA key pair as OpenSSH files with public line and fingerprint. With the steps for GitHub, servers and chmod.",
};
