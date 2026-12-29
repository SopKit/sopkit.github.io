/** Building a commit message to the Conventional Commits 1.0.0 specification. */

export interface CommitParts {
	type: string;
	scope: string;
	summary: string;
	body: string;
	breaking: boolean;
	breakingNote: string;
	footers: string;
}

const FOOTER = /^(?:BREAKING[ -]CHANGE: |[A-Za-z][A-Za-z0-9-]*(?:: | #))\S/;

export function buildCommitMessage(parts: CommitParts): { header: string; paragraphs: string[]; message: string; breaking: boolean } {
	const scope = parts.scope.trim().replace(/^\((.*)\)$/, "$1");
	const summary = parts.summary.trim();
	if (!summary) throw new Error("Enter a description, such as “add JSON export”.");
	if (/[\r\n]/.test(summary)) throw new Error("Keep the description on one line and put the rest in the body.");
	if (/[()\r\n:]/.test(scope)) throw new Error("A scope is a single noun for part of the code, such as api or parser, without brackets or a colon.");
	const note = parts.breakingNote.trim();
	const breaking = parts.breaking || Boolean(note);
	const footers = parts.footers.split(/\r?\n/).map((line) => line.trimEnd()).filter((line) => line.trim());
	for (const [i, line] of footers.entries()) {
		// An indented line continues the footer above it, as in git trailers.
		if (FOOTER.test(line) || (i > 0 && /^\s/.test(line))) continue;
		throw new Error(`Footer “${line.slice(0, 40)}” needs the form “Token: value” or “Token #value”, for example “Refs: #123”. Use hyphens instead of spaces in the token, as in “Reviewed-by: Ada”.`);
	}
	const header = `${parts.type}${scope ? `(${scope})` : ""}${breaking ? "!" : ""}: ${summary}`;
	const body = parts.body.replace(/\r\n/g, "\n").trim();
	const footer = [...(note ? [`BREAKING CHANGE: ${note.replace(/\s*\n\s*/g, " ")}`] : []), ...footers].join("\n");
	const paragraphs = [header, body, footer].filter(Boolean);
	return { header, paragraphs, message: paragraphs.join("\n\n"), breaking };
}

const quote = (value: string) => `'${value.replace(/'/g, `'\\''`)}'`;

export function checkCommit(header: string, parts: CommitParts, breaking: boolean): string[] {
	const summary = parts.summary.trim();
	const bump = breaking ? "a major release (1.4.2 to 2.0.0)" : parts.type === "feat" ? "a minor release (1.4.2 to 1.5.0)" : parts.type === "fix" ? "a patch release (1.4.2 to 1.4.3)" : "no release by itself";
	const lines = [`Version: under Semantic Versioning this calls for ${bump}.`, `First line: ${Array.from(header).length} characters.`];
	if (header.length > 100) lines.push("Too long: commitlint's conventional preset rejects first lines over 100 characters.");
	else if (header.length > 72) lines.push("Long: GitHub shortens first lines after about 72 characters in its commit lists.");
	if (summary.endsWith(".")) lines.push("commitlint's conventional preset rejects a full stop at the end of the description.");
	if (/^[A-Z][a-z]/.test(summary)) lines.push("commitlint's conventional preset rejects a description that starts with a capital letter.");
	if (/^(?:added|adds|fixed|fixes|updated|updates|removed|removes|changed|changes)\b/i.test(summary)) lines.push("Git's own convention is the command form: “add”, not “added” or “adds”.");
	return lines;
}

export function runConventionalCommit(parts: CommitParts) {
	const { header, paragraphs, message, breaking } = buildCommitMessage(parts);
	return [
		{ name: "commit-message.txt", text: message, blob: new Blob([`${message}\n`], { type: "text/plain" }) },
		{ name: "Command for bash or zsh", text: `git commit ${paragraphs.map((part) => `-m ${quote(part)}`).join(" ")}` },
		{ name: "Check", text: checkCommit(header, parts, breaking).join("\n") },
	];
}
