/**
 * Note model, file names, and the JSON backup format of the online notepad.
 */

export interface Note {
	id: string;
	title: string;
	text: string;
	/** Milliseconds since 1970. */
	created: number;
	updated: number;
}

export const BACKUP_FORMAT = "sopkit-notepad";
export const BACKUP_VERSION = 1;
export const MAX_TITLE_LENGTH = 200;
/** Larger than any backup a browser's 5 MB of local storage can produce. */
export const MAX_BACKUP_BYTES = 40 * 1024 * 1024;

const VALID_ID = /^[A-Za-z0-9_-]{1,64}$/;
/** The largest time value a JavaScript Date can hold. */
const MAX_TIME = 8.64e15;

export function isValidNoteId(value: unknown): value is string {
	return typeof value === "string" && VALID_ID.test(value);
}

/** The title, or the first line with text when the note has no title. */
export function displayTitle(note: Pick<Note, "title" | "text">): string {
	const title = note.title.trim();
	if (title) return title;
	const firstLine = /\S[^\n]*/u.exec(note.text)?.[0].trim() ?? "";
	if (!firstLine) return "Untitled note";
	const points = Array.from(firstLine.slice(0, 240));
	return points.length > 60 ? `${points.slice(0, 60).join("").trimEnd()}…` : firstLine;
}

/** A name Windows, macOS, Linux and Android all accept. */
export function noteFileName(note: Pick<Note, "title" | "text">): string {
	let base = displayTitle(note)
		.replace(/[\u0000-\u001f\u007f\\/:*?"<>|]/gu, " ")
		.replace(/\s+/gu, " ")
		.trim();
	base = Array.from(base).slice(0, 80).join("").replace(/^[. ]+|[. ]+$/gu, "");
	if (!base) base = "note";
	if (/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/iu.test(base)) base = `_${base}`;
	return `${base}.txt`;
}

export function backupFileName(date: Date): string {
	const pad = (n: number) => String(n).padStart(2, "0");
	return `notes-backup-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}

export function serializeBackup(notes: Note[], exportedAt: number): string {
	return JSON.stringify(
		{
			format: BACKUP_FORMAT,
			version: BACKUP_VERSION,
			exportedAt: new Date(exportedAt).toISOString(),
			notes: notes.map(({ id, title, text, created, updated }) => ({ id, title, text, created, updated })),
		},
		null,
		2,
	);
}

export type ParsedBackup =
	| { status: "ok"; notes: Note[]; skipped: number }
	| { status: "invalid"; message: string };

function validTime(value: unknown, fallback: number): number {
	return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= MAX_TIME ? value : fallback;
}

/** Normalises one untrusted record, or returns null when it holds no usable note. */
export function readNoteRecord(value: unknown, fallbackId: () => string, now: number): Note | null {
	if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
	const record = value as Record<string, unknown>;
	if (typeof record.text !== "string") return null;
	if (record.title !== undefined && typeof record.title !== "string") return null;
	const created = validTime(record.created, now);
	return {
		id: isValidNoteId(record.id) ? record.id : fallbackId(),
		title: ((record.title as string | undefined) ?? "").replace(/[\r\n]+/gu, " ").slice(0, MAX_TITLE_LENGTH),
		// A text area only ever holds \n; keeping \r\n would make every note look edited.
		text: record.text.replace(/\r\n?/gu, "\n"),
		created,
		updated: validTime(record.updated, created),
	};
}

export function parseBackup(json: string, makeId: () => string, now: number): ParsedBackup {
	let data: unknown;
	try {
		data = JSON.parse(json.replace(/^\uFEFF/u, ""));
	} catch {
		return { status: "invalid", message: "This file is not valid JSON. Choose a backup made with Export all notes." };
	}
	const backup = data as { format?: unknown; version?: unknown; notes?: unknown } | null;
	if (typeof backup !== "object" || backup === null || backup.format !== BACKUP_FORMAT || !Array.isArray(backup.notes)) {
		return { status: "invalid", message: "This JSON file is not a notes backup from this page." };
	}
	if (typeof backup.version !== "number" || backup.version > BACKUP_VERSION) {
		return {
			status: "invalid",
			message: "This backup was made by a newer version of this notepad. Reload the page and import it again.",
		};
	}
	const notes: Note[] = [];
	const seen = new Set<string>();
	for (const entry of backup.notes) {
		const note = readNoteRecord(entry, makeId, now);
		if (!note) continue;
		if (seen.has(note.id)) note.id = makeId();
		seen.add(note.id);
		notes.push(note);
	}
	const skipped = backup.notes.length - notes.length;
	if (notes.length === 0) {
		return {
			status: "invalid",
			message: skipped > 0 ? "None of the entries in this backup could be read as a note." : "This backup holds no notes.",
		};
	}
	return { status: "ok", notes, skipped };
}

export interface ImportPlan {
	add: Note[];
	/** Notes already here with the same title and text. */
	unchanged: number;
	/** How many of `add` are second copies because the note here has different text. */
	copies: number;
}

/**
 * Decides what an import adds. Existing notes are never changed: a note that
 * exists here with other text is added as a copy, and an identical one is left
 * out, so importing the same file twice adds nothing the second time.
 */
export function planImport(existing: Note[], incoming: Note[], makeId: () => string): ImportPlan {
	const contentKey = (title: string, text: string) => `${title}\u0000${text}`;
	const ids = new Set(existing.map((n) => n.id));
	const contents = new Set(existing.map((n) => contentKey(n.title, n.text)));
	const plan: ImportPlan = { add: [], unchanged: 0, copies: 0 };
	for (const note of incoming) {
		const isCopy = ids.has(note.id);
		const title = isCopy ? `${displayTitle(note)} (imported copy)`.slice(0, MAX_TITLE_LENGTH) : note.title;
		if (contents.has(contentKey(note.title, note.text)) || contents.has(contentKey(title, note.text))) {
			plan.unchanged++;
			continue;
		}
		plan.add.push({ ...note, title, id: isCopy ? makeId() : note.id });
		if (isCopy) plan.copies++;
		contents.add(contentKey(title, note.text));
	}
	return plan;
}
