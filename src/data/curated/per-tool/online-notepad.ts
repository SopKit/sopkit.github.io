import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This online notepad is a plain text editor that opens ready to type and saves your notes in this browser, with no account. You can keep many notes in one list, search them all, find and replace text, and download a note as a .txt file. Your notes are stored on your device only. SopKit does not receive them, which also means nobody can recover them for you.

## How saving works

Typing is written to the browser's local storage within half a second, and again at the moment you close the tab, reload or switch to another app. The line under the editor shows the state: "Saving…", "Saved" with the time, or "Not saved". Press Ctrl+S (Cmd+S on a Mac) if you want to save by hand.

If the browser refuses to save, a red box says so and tells you why, and your text stays on the page. There are two reasons. Either the storage for the site is full, or the browser blocks storage, for example because cookies are switched off. If you try to close the tab while something is unsaved, the browser asks you first.

## Where notes can get lost

Notes live in one browser on one device. Chrome cannot see notes you wrote in Firefox, and your phone cannot see the ones on your laptop. These things delete them:

- Clearing cookies and site data for this site, or for all sites.
- Closing a private or incognito window.
- In Safari, using the browser for seven days without a click, tap or key press on this site. Safari does this to every site that stores data from a script.
- Removing the browser profile or resetting the device.

For anything you cannot afford to lose, use Export all notes. It puts every note, with its title and dates, in one JSON file. Import a backup reads that file here or in another browser, which is also the way to move notes to a new computer. Importing never changes a note that is already here. If the same note exists with different text, the one from the file is added as an "(imported copy)", and importing the same file twice adds nothing the second time.

## Two tabs open

You can have the notepad open in several tabs. A change saved in one appears in the others. If you change the same note in two tabs before either has seen the other, both texts are kept: one stays in the original note, and the other goes into a "(conflicting copy)" with a message that explains it. A note deleted in one tab can be restored from another tab that still has it.

## Worked example: what is counted

Type "Milk, 2 loaves", press Enter, and type "- eggs" on the second line. The line under the editor shows 4 words, 21 characters, 17 without spaces and 2 lines. "2" counts as a word because it has a digit; the hyphen does not, because it has no letter or digit. The line break counts as one character. A hyphenated term such as state-of-the-art is one word. Chinese, Japanese and Thai have no spaces between words, so there the browser's own word list finds the words. Lines are counted by line breaks, not by how the text wraps on your screen.

## Find, replace and undo

Find and replace marks every match in the open note and shows a count such as "Match 2 of 3". Enter goes to the next match and Shift+Enter to the previous one. The search takes your text literally, so a dot or a bracket has no special meaning. After Replace all, use Undo replace or Ctrl+Z to go back. Search all notes is separate: it looks through titles and text, and lists notes that contain every word you type, in any order.

## Limits

- Plain text only: no bold, images, tables or checklists.
- Browsers limit each site to about 5 MB of this storage. In a test in Chromium it was full at about 5.2 million characters, shared by all notes. Most people never get near that.
- Notes are not encrypted. Anyone who can use this browser on this device can read them, so do not keep passwords here, and avoid it on a shared computer.
- There is no sync and no sharing by link.
- Undo delete works until you leave the page. After that the note is gone, unless you have a backup.`,
	features: [
		"Saves while you type and when the tab closes, with the time of the last save shown under the editor",
		"Many notes in one list, with a search across all titles and text",
		"Find and replace with match highlighting, a match-case option and undo",
		"Warns you when storage is full or blocked and keeps the text on the page",
		"Keeps both versions when the same note is edited in two tabs",
		"Downloads a note as a UTF-8 .txt file, prints it without the rest of the page, and backs up all notes to one JSON file",
		"Text size from 12 to 32 px, monospace font and line wrapping, remembered for your next visit",
	],
	howToUse: {
		name: "How to use the online notepad",
		steps: [
			{ name: "Start typing", text: "Click the large text box and write. The line below it changes to Saved with the time." },
			{ name: "Name the note", text: "Type a name in Note title. Without one, the first line of the text is used in the list." },
			{ name: "Add and find notes", text: "Press New note for another note, and type in Search all notes to find an old one. On a phone, open the list with the All notes button." },
			{ name: "Take the text with you", text: "Use Copy, Download .txt or Print above the editor for the open note." },
			{ name: "Make a backup", text: "Press Export all notes under Keep a backup and store the JSON file somewhere safe. Import a backup brings the notes back." },
		],
	},
	faqs: [
		{ question: "Where are my notes saved?", answer: "In the local storage of the browser you are using, on this device. They are not uploaded, and they do not appear in another browser or on another device." },
		{ question: "Will my notes still be there tomorrow?", answer: "Yes, if you use the same browser on the same device and do not clear its site data. Private windows lose them when closed, and Safari removes them after seven days of browser use without a click, tap or key press on this site." },
		{ question: "Can I get back a note I deleted?", answer: "Yes, with Undo delete, until you leave or reload the page. After that you need a backup file made with Export all notes." },
		{ question: "How do I move my notes to another computer?", answer: "Press Export all notes, copy the JSON file to the other computer, open this page there and use Import a backup. Notes already on that computer are not overwritten." },
		{ question: "Does the notepad work without internet?", answer: "Once the page is open, typing, saving, searching and downloading need no connection. You may need one to open or reload the page." },
		{ question: "Is it safe to write private things here?", answer: "The notes do not leave your browser, but they are stored without encryption. Anyone who can open this browser can read them, so keep passwords and similar secrets in a password manager." },
		{ question: "Why does it say Not saved?", answer: "The storage for this site is full, or your browser is blocking it. The red box says which one it is. Download the note or export all notes first, then free some space or allow site data for this site." },
	],
	seoDescription: "Online notepad that saves as you type in your own browser. Keep many notes, search them, find and replace, download as .txt, and back up to one file.",
};
