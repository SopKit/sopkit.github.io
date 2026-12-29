/**
 * Notepad state and storage, independent of React and the DOM.
 *
 * Each note has its own storage key, so two tabs editing different notes never
 * touch each other's data. Every write carries a new revision and the last
 * write its author had seen from each tab. A tab about to save compares the
 * stored revision with the one it last saw. A tab that finds its own last write
 * missing from a newer version knows it was overwritten: browsers do not lock
 * storage, so two tabs can save in the same instant. In both cases this tab's
 * text goes into a second note and neither version is lost.
 */

import { type ImportPlan, type Note, displayTitle, isValidNoteId, MAX_TITLE_LENGTH, planImport, readNoteRecord } from "./notes";

export type StorageLike = Pick<Storage, "length" | "key" | "getItem" | "setItem" | "removeItem">;

export const NOTE_KEY_PREFIX = "sopkit-notepad:note:";
/** Longest time typed text waits before it is written. */
export const SAVE_DELAY_MS = 400;

export type SaveProblem = "full" | "blocked";

export type SaveState =
	| { status: "empty" }
	| { status: "pending" }
	| { status: "saved"; at: number }
	| { status: "failed"; problem: SaveProblem };

export interface NotepadState {
	ready: boolean;
	/** Newest first by creation, so the list does not move while typing. */
	notes: Note[];
	activeId: string;
	/** Changes whenever the editor must reload its text from the store. */
	editorKey: number;
	save: SaveState;
	/** Most recently deleted note that can still be restored. */
	lastDeleted: { note: Note; elsewhere: boolean } | null;
	/** What another tab did to this tab's notes, in words. */
	notice: string | null;
	/** Stored entries that could not be read. They are left alone. */
	unreadable: number;
}

export type ImportResult =
	| { status: "imported"; plan: ImportPlan }
	| { status: "failed"; problem: SaveProblem };

/** Number of the last write by each tab that a version builds on, oldest first. */
type Writers = [tab: string, write: number][];

interface Version {
	rev: string;
	writers: Writers;
}

interface StoredNote extends Version {
	note: Note;
}

/** A tab dropped from a full list can at worst cause an unneeded second copy. */
const MAX_WRITERS = 12;

const BLANK: Note = { id: "blank", title: "", text: "", created: 0, updated: 0 };

/** Rendered on the server and until the browser's storage has been read. */
export const INITIAL_STATE: NotepadState = {
	ready: false,
	notes: [BLANK],
	activeId: BLANK.id,
	editorKey: 0,
	save: { status: "empty" },
	lastDeleted: null,
	notice: null,
	unreadable: 0,
};

const isBlank = (note: Note) => note.text === "" && note.title === "";
const byNewest = (a: Note, b: Note) => b.created - a.created || (a.id < b.id ? -1 : 1);

function problemFrom(error: unknown, storage: StorageLike): SaveProblem {
	const { name, code } = (error ?? {}) as { name?: string; code?: number };
	const isQuota = name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED" || code === 22;
	// A browser that refuses the very first byte is blocking storage, not full.
	return isQuota && storage.length > 0 ? "full" : "blocked";
}

export class NotepadStore {
	private state: NotepadState = INITIAL_STATE;
	private storage: StorageLike | null = null;
	private listeners = new Set<() => void>();
	/** Version of each note as this tab last read or wrote it. */
	private versions = new Map<string, Version>();
	private tab = "";
	private writes = 0;
	/** This tab's last write to each note. */
	private ownWrites = new Map<string, number>();
	private dirty = new Set<string>();
	private deleted: { note: Note; elsewhere: boolean }[] = [];
	private timer: ReturnType<typeof setTimeout> | null = null;

	constructor(
		private readonly makeId: () => string,
		private readonly now: () => number = Date.now,
	) {}

	getState = (): NotepadState => this.state;

	subscribe = (listener: () => void): (() => void) => {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	};

	/** Reads every note from storage. `null` means the browser refuses access. */
	attach(storage: StorageLike | null, preferredId?: string | null): void {
		if (this.state.ready) return;
		this.tab = this.makeId();
		this.storage = storage;
		const { stored, unreadable } = this.readAll();
		const notes = stored.map((entry) => this.adopt(entry));
		if (notes.length === 0) notes.push(this.blankNote());
		notes.sort(byNewest);
		const preferred = notes.find((n) => n.id === preferredId);
		const latest = notes.reduce((a, b) => (b.updated > a.updated ? b : a));
		this.set({
			ready: true,
			notes,
			activeId: (preferred ?? latest).id,
			editorKey: this.state.editorKey + 1,
			unreadable,
			save: this.storage
				? stored.length > 0
					? { status: "saved", at: latest.updated }
					: { status: "empty" }
				: { status: "failed", problem: "blocked" },
		});
	}

	get active(): Note {
		return this.state.notes.find((n) => n.id === this.state.activeId) ?? this.state.notes[0];
	}

	/** True when some text exists only in this tab's memory. */
	get hasUnsaved(): boolean {
		return this.dirty.size > 0;
	}

	edit(patch: { title?: string; text?: string }): void {
		const note = this.active;
		const next = { ...note, ...patch, updated: this.now() };
		next.title = next.title.slice(0, MAX_TITLE_LENGTH);
		if (next.text === note.text && next.title === note.title) return;
		this.dirty.add(note.id);
		this.set({
			notes: this.state.notes.map((n) => (n.id === note.id ? next : n)),
			save: this.state.save.status === "failed" ? this.state.save : { status: "pending" },
		});
		// Counted from the first unsaved keystroke, so steady typing is saved too.
		this.timer ??= setTimeout(() => this.flush(), SAVE_DELAY_MS);
	}

	/** Writes everything unsaved now. Synchronous, so it is safe while a page closes. */
	flush(): boolean {
		if (this.timer !== null) {
			clearTimeout(this.timer);
			this.timer = null;
		}
		if (this.dirty.size === 0) return true;
		let problem: SaveProblem | null = null;
		for (const id of [...this.dirty]) {
			const note = this.state.notes.find((n) => n.id === id);
			if (!note) this.dirty.delete(id);
			else problem = this.save(note) ?? problem;
		}
		this.set({ save: problem ? { status: "failed", problem } : { status: "saved", at: this.now() } });
		return problem === null;
	}

	create(): void {
		this.flush();
		if (isBlank(this.active)) return;
		const note = this.blankNote();
		this.set({
			notes: [note, ...this.state.notes],
			activeId: note.id,
			editorKey: this.state.editorKey + 1,
		});
	}

	open(id: string): void {
		if (id === this.state.activeId || !this.state.notes.some((n) => n.id === id)) return;
		this.flush();
		const leaving = this.active;
		// A note that was created but never written in leaves no trace.
		const drop = isBlank(leaving) && !this.versions.has(leaving.id);
		this.set({
			notes: drop ? this.state.notes.filter((n) => n.id !== leaving.id) : this.state.notes,
			activeId: id,
			editorKey: this.state.editorKey + 1,
		});
	}

	/** Deletes from this device. `undoDelete` can bring the note back until the page closes. */
	remove(id: string): void {
		this.flush();
		const note = this.state.notes.find((n) => n.id === id);
		if (!note) return;
		try {
			this.storage?.removeItem(NOTE_KEY_PREFIX + id);
		} catch {
			// Access was withdrawn; the note only exists in memory from here on.
		}
		this.dirty.delete(id);
		this.forget(id);
		if (!isBlank(note)) this.deleted.push({ note, elsewhere: false });
		this.dropFromList([id]);
		// Deleting may have made room for text that did not fit before.
		if (this.dirty.size > 0) this.flush();
		else if (this.state.save.status === "failed" && this.storage) this.set({ save: { status: "empty" } });
	}

	undoDelete(): void {
		const entry = this.deleted.pop();
		if (!entry) return;
		this.flush();
		const { note } = entry;
		const notes = this.state.notes.filter((n) => n.id !== note.id && !(isBlank(n) && !this.versions.has(n.id)));
		this.dirty.add(note.id);
		this.set({
			notes: [...notes, note].sort(byNewest),
			activeId: note.id,
			editorKey: this.state.editorKey + 1,
			lastDeleted: this.deleted[this.deleted.length - 1] ?? null,
		});
		this.flush();
	}

	/** Gives up the chance to restore deleted notes and forgets their text. */
	forgetDeleted(): void {
		this.deleted = [];
		this.set({ lastDeleted: null });
	}

	dismissNotice(): void {
		this.set({ notice: null, unreadable: 0 });
	}

	/** Adds imported notes: either all of them are stored, or none. */
	importNotes(incoming: Note[]): ImportResult {
		this.flush();
		const plan = planImport(this.state.notes, incoming, this.makeId);
		const written: string[] = [];
		for (const note of plan.add) {
			const problem = this.write(note);
			if (!problem) {
				written.push(note.id);
				continue;
			}
			for (const id of written) {
				this.storage?.removeItem(NOTE_KEY_PREFIX + id);
				this.forget(id);
			}
			return { status: "failed", problem };
		}
		if (plan.add.length > 0) {
			const kept = this.state.notes.filter((n) => !(isBlank(n) && !this.versions.has(n.id)));
			const notes = [...kept, ...plan.add].sort(byNewest);
			const stillOpen = notes.some((n) => n.id === this.state.activeId);
			this.set({
				notes,
				activeId: stillOpen ? this.state.activeId : notes[0].id,
				editorKey: stillOpen ? this.state.editorKey : this.state.editorKey + 1,
				save: { status: "saved", at: this.now() },
			});
		}
		return { status: "imported", plan };
	}

	/**
	 * Takes over what other tabs have written. Call it on a `storage` event and
	 * when the page is shown again. Notes with unsaved typing here are skipped;
	 * the next save sorts those out.
	 */
	syncFromStorage(): void {
		if (!this.state.ready || !this.storage) return;
		const { stored } = this.readAll();
		const byId = new Map(stored.map((entry) => [entry.note.id, entry]));
		const gone: string[] = [];
		for (const note of this.state.notes) {
			const entry = byId.get(note.id);
			byId.delete(note.id);
			if (this.dirty.has(note.id)) continue;
			if (!entry) {
				if (this.versions.has(note.id)) gone.push(note.id);
			} else if (entry.rev !== this.versions.get(note.id)?.rev) {
				// If there is no room for the second copy, keep this tab's text as unsaved.
				if (this.wasOverwritten(entry, note)) {
					if (this.keepBoth(note, entry)) this.markUnsaved(note.id);
				} else {
					this.replaceNote(this.adopt(entry), note);
				}
			}
		}
		if (byId.size > 0) {
			const added = [...byId.values()].map((entry) => this.adopt(entry));
			this.set({ notes: [...this.state.notes, ...added].sort(byNewest) });
		}
		if (gone.length > 0) {
			// Another tab deleted these. This tab still holds the text, so offer it back.
			for (const id of gone) {
				this.forget(id);
				const note = this.state.notes.find((n) => n.id === id);
				if (!isBlank(note)) this.deleted.push({ note, elsewhere: true });
			}
			this.dropFromList(gone);
		}
	}

	private set(patch: Partial<NotepadState>): void {
		this.state = { ...this.state, ...patch };
		for (const listener of this.listeners) listener();
	}

	/** Takes a stored version as the one this tab has seen. */
	private adopt({ note, rev, writers }: StoredNote): Note {
		this.versions.set(note.id, { rev, writers });
		return note;
	}

	private forget(id: string): void {
		this.versions.delete(id);
		this.ownWrites.delete(id);
	}

	private markUnsaved(id: string): void {
		this.dirty.add(id);
		this.timer ??= setTimeout(() => this.flush(), SAVE_DELAY_MS);
	}

	private replaceNote(fresh: Note, old: Note): void {
		const editorChanged = old.id === this.state.activeId && fresh.text !== old.text;
		this.set({
			notes: this.state.notes.map((n) => (n.id === old.id ? fresh : n)).sort(byNewest),
			editorKey: editorChanged ? this.state.editorKey + 1 : this.state.editorKey,
		});
	}

	/** True when a stored version was written without having seen this tab's last write. */
	private wasOverwritten({ note: other, writers }: StoredNote, note: Note): boolean {
		const own = this.ownWrites.get(note.id);
		if (own === undefined || (other.text === note.text && other.title === note.title)) return false;
		return (writers.find(([tab]) => tab === this.tab)?.[1] ?? 0) < own;
	}

	private blankNote(): Note {
		const now = this.now();
		return { id: this.makeId(), title: "", text: "", created: now, updated: now };
	}

	private dropFromList(ids: string[]): void {
		const position = this.state.notes.findIndex((n) => n.id === this.state.activeId);
		const notes = this.state.notes.filter((n) => !ids.includes(n.id));
		if (notes.length === 0) notes.push(this.blankNote());
		const stillOpen = notes.some((n) => n.id === this.state.activeId);
		this.set({
			notes,
			activeId: stillOpen ? this.state.activeId : notes[Math.min(position, notes.length - 1)].id,
			editorKey: stillOpen ? this.state.editorKey : this.state.editorKey + 1,
			lastDeleted: this.deleted[this.deleted.length - 1] ?? null,
		});
	}

	private readAll(): { stored: StoredNote[]; unreadable: number } {
		const stored: StoredNote[] = [];
		let unreadable = 0;
		if (!this.storage) return { stored, unreadable };
		try {
			for (let i = 0; i < this.storage.length; i++) {
				const key = this.storage.key(i);
				if (!key?.startsWith(NOTE_KEY_PREFIX)) continue;
				const note = this.readOne(key.slice(NOTE_KEY_PREFIX.length));
				if (note) stored.push(note);
				else unreadable++;
			}
		} catch {
			this.storage = null;
		}
		return { stored, unreadable };
	}

	private readOne(id: string): StoredNote | null {
		const raw = this.storage?.getItem(NOTE_KEY_PREFIX + id);
		if (!raw || !isValidNoteId(id)) return null;
		try {
			const value = JSON.parse(raw);
			const note = readNoteRecord({ ...value, id }, () => id, 0);
			return note && { note, rev: String(value.rev ?? ""), writers: Array.isArray(value.writers) ? value.writers.filter(Array.isArray) : [] };
		} catch {
			return null;
		}
	}

	/** Stores one unsaved note, or keeps both versions when another tab changed it too. */
	private save(note: Note): SaveProblem | null {
		let stored: StoredNote | null = null;
		try {
			stored = this.readOne(note.id);
		} catch {
			return "blocked";
		}
		const isForeign = stored !== null && stored.rev !== this.versions.get(note.id)?.rev;
		if (isForeign && (stored.note.text !== note.text || stored.note.title !== note.title)) return this.keepBoth(note, stored);
		const problem = this.write(note);
		if (!problem) this.dirty.delete(note.id);
		return problem;
	}

	/** Stores this tab's text as a second note and takes over the other tab's version. */
	private keepBoth(note: Note, stored: StoredNote): SaveProblem | null {
		const copy: Note = {
			...note,
			id: this.makeId(),
			title: `${displayTitle(note)} (conflicting copy)`.slice(0, MAX_TITLE_LENGTH),
			created: this.now(),
		};
		const problem = this.write(copy);
		if (problem) return problem;
		this.dirty.delete(note.id);
		this.ownWrites.delete(note.id);
		const theirs = this.adopt(stored);
		this.set({
			notes: [copy, ...this.state.notes.map((n) => (n.id === note.id ? theirs : n))].sort(byNewest),
			// Same text in the editor, so typing goes on undisturbed in the copy.
			activeId: this.state.activeId === note.id ? copy.id : this.state.activeId,
			notice: `“${displayTitle(theirs)}” was changed in another tab at the same time. Your text from this tab is now in “${copy.title}”; the other version is unchanged.`,
		});
		return null;
	}

	private write(note: Note): SaveProblem | null {
		if (!this.storage) return "blocked";
		const write = ++this.writes;
		const others = (this.versions.get(note.id)?.writers ?? []).filter(([tab]) => tab !== this.tab);
		const writers: Writers = [...others.slice(1 - MAX_WRITERS), [this.tab, write]];
		const rev = `${this.tab}.${write}`;
		try {
			this.storage.setItem(NOTE_KEY_PREFIX + note.id, JSON.stringify({ ...note, rev, writers }));
		} catch (error) {
			return problemFrom(error, this.storage);
		}
		this.versions.set(note.id, { rev, writers });
		this.ownWrites.set(note.id, write);
		return null;
	}
}
