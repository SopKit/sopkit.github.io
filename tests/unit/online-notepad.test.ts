import { beforeEach, describe, expect, it } from "bun:test";
import { backupFileName, displayTitle, type Note, noteFileName, parseBackup, planImport, serializeBackup } from "@/lib/notepad/notes";
import { DEFAULT_PREFERENCES, parsePreferences } from "@/lib/notepad/preferences";
import { NOTE_KEY_PREFIX, NotepadStore, type StorageLike } from "@/lib/notepad/store";
import { countText, countWords, findMatches, matchIndexFrom, replaceMatches, searchNotes } from "@/lib/notepad/text";

/** In-memory localStorage with a character limit, shared by several "tabs". */
class FakeStorage implements StorageLike {
	data = new Map<string, string>();
	limit = Number.POSITIVE_INFINITY;
	get length() {
		return this.data.size;
	}
	key(i: number) {
		return [...this.data.keys()][i] ?? null;
	}
	getItem(k: string) {
		return this.data.get(k) ?? null;
	}
	removeItem(k: string) {
		this.data.delete(k);
	}
	setItem(k: string, v: string) {
		let used = k.length + v.length;
		for (const [key, value] of this.data) if (key !== k) used += key.length + value.length;
		if (used > this.limit) throw new DOMException("full", "QuotaExceededError");
		this.data.set(k, v);
	}
}

let counter = 0;
let clock = 1000;
const makeId = () => `id${++counter}`;
const openTab = (storage: StorageLike | null, preferred?: string) => {
	const tab = new NotepadStore(makeId, () => ++clock);
	tab.attach(storage, preferred);
	return tab;
};
const note = (over: Partial<Note> = {}): Note => ({ id: "a", title: "A", text: "alpha", created: 1, updated: 1, ...over });
const titles = (s: NotepadStore) => s.getState().notes.map((n) => displayTitle(n));

beforeEach(() => {
	counter = 0;
	clock = 1000;
});

describe("counting", () => {
	it("counts words, characters and lines of a hand-counted note", () => {
		// "Milk, 2 loaves" = 14, line break = 1, "- eggs" = 6
		expect(countText("Milk, 2 loaves\n- eggs")).toEqual({ words: 4, characters: 21, charactersNoSpaces: 17, lines: 2 });
	});
	it("treats an empty note as zero of everything and a trailing break as a new line", () => {
		expect(countText("")).toEqual({ words: 0, characters: 0, charactersNoSpaces: 0, lines: 0 });
		expect(countText("a\n").lines).toBe(2);
	});
	it("keeps hyphenated words and contractions whole and ignores lone punctuation", () => {
		expect(countWords("don't use state-of-the-art tools — ever")).toBe(5);
		expect(countWords("... — !!")).toBe(0);
	});
	it("counts Hindi words by spaces and an emoji as one character", () => {
		expect(countWords("मेरा भारत महान")).toBe(3);
		expect(countText("a😀b").characters).toBe(3);
	});
	it("splits Chinese text, which has no spaces, into words", () => {
		expect(countWords("我喜欢苹果")).toBeGreaterThan(1);
	});
});

describe("find and replace", () => {
	it("ignores case unless asked", () => {
		expect(findMatches("Tea tea TEA", "tea")).toHaveLength(3);
		expect(findMatches("Tea tea TEA", "tea", true)).toEqual([{ start: 4, end: 7 }]);
	});
	it("treats special characters as plain text on both sides", () => {
		const text = "cost (net) $5.00";
		expect(findMatches(text, "(net)")).toEqual([{ start: 5, end: 10 }]);
		expect(findMatches(text, "5.0")).toHaveLength(1);
		expect(findMatches("5x0", "5.0")).toHaveLength(0);
		expect(replaceMatches("a-a", findMatches("a-a", "a"), "$&$1")).toBe("$&$1-$&$1");
	});
	it("does not overlap matches and keeps offsets exact after İ", () => {
		expect(findMatches("aaaa", "aa")).toEqual([{ start: 0, end: 2 }, { start: 2, end: 4 }]);
		expect(findMatches("İİ cat", "CAT")).toEqual([{ start: 3, end: 6 }]);
	});
	it("replaces with an empty string and picks the next match from the caret", () => {
		const matches = findMatches("one two one", "one");
		expect(replaceMatches("one two one", matches, "")).toBe(" two ");
		expect(matchIndexFrom(matches, 1)).toBe(1);
		expect(matchIndexFrom(matches, 9)).toBe(0);
		expect(matchIndexFrom([], 0)).toBe(-1);
	});
});

describe("searching notes", () => {
	const notes = [note({ id: "a", title: "Trip", text: "Book the hotel in Pune" }), note({ id: "b", title: "Work", text: "Call Pune office" })];
	it("needs every word, in the title or the text", () => {
		expect(searchNotes(notes, "pune").map((h) => h.id)).toEqual(["a", "b"]);
		expect(searchNotes(notes, "pune TRIP").map((h) => h.id)).toEqual(["a"]);
		expect(searchNotes(notes, "delhi")).toEqual([]);
		expect(searchNotes(notes, "  ")).toHaveLength(2);
	});
	it("shows the text around the hit", () => {
		const [hit] = searchNotes([note({ text: `${"x".repeat(100)} needle here` })], "needle");
		expect(hit.snippet).toContain("needle here");
		expect(hit.snippet.startsWith("…")).toBe(true);
	});
	it("does not repeat the first line of an untitled note, which is its title", () => {
		expect(searchNotes([note({ title: "", text: "Milk\nbread\neggs" })], "")[0].snippet).toBe("bread eggs");
		expect(searchNotes([note({ title: "Shop", text: "Milk\nbread" })], "")[0].snippet).toBe("Milk bread");
	});
});

describe("titles and file names", () => {
	it("falls back to the first line with text", () => {
		expect(displayTitle({ title: " ", text: "\n\n  Shopping \nmilk" })).toBe("Shopping");
		expect(displayTitle({ title: "", text: "" })).toBe("Untitled note");
	});
	it("removes characters and names Windows refuses", () => {
		expect(noteFileName({ title: 'a/b:c*?"<>|', text: "" })).toBe("a b c.txt");
		expect(noteFileName({ title: "CON", text: "" })).toBe("_CON.txt");
		expect(noteFileName({ title: "...", text: "" })).toBe("note.txt");
		expect(noteFileName({ title: "खरीदारी", text: "" })).toBe("खरीदारी.txt");
	});
	it("dates the backup", () => {
		expect(backupFileName(new Date(2026, 0, 5))).toBe("notes-backup-2026-01-05.json");
	});
});

describe("backup files", () => {
	it("survives a round trip", () => {
		const notes = [note(), note({ id: "b", title: "", text: "línea 1\n二行目 😀" })];
		expect(parseBackup(serializeBackup(notes, 0), makeId, 9)).toEqual({ status: "ok", notes, skipped: 0 });
	});
	it("rejects other files with a reason", () => {
		const message = (json: string) => {
			const r = parseBackup(json, makeId, 0);
			return r.status === "invalid" ? r.message : "accepted";
		};
		expect(message("{oops")).toContain("not valid JSON");
		expect(message("[]")).toContain("not a notes backup");
		expect(message("null")).toContain("not a notes backup");
		expect(message('{"format":"sopkit-notepad","version":2,"notes":[]}')).toContain("newer version");
		expect(message('{"format":"sopkit-notepad","version":1,"notes":[]}')).toContain("no notes");
		expect(message('{"format":"sopkit-notepad","version":1,"notes":[5,{"title":"x"}]}')).toContain("None of the entries");
	});
	it("skips broken entries and repairs bad ids and dates", () => {
		const json = JSON.stringify({
			format: "sopkit-notepad",
			version: 1,
			notes: [{ id: "../x", text: "one\r\ntwo", created: "soon" }, null, { id: "a", text: "x" }, { id: "a", text: "y" }],
		});
		const r = parseBackup(json, makeId, 77);
		if (r.status !== "ok") throw new Error(r.message);
		expect(r.skipped).toBe(1);
		expect(r.notes[0]).toEqual({ id: "id1", title: "", text: "one\ntwo", created: 77, updated: 77 });
		expect(new Set(r.notes.map((n) => n.id)).size).toBe(3);
	});
	it("never changes an existing note, and adds nothing the second time", () => {
		const existing = [note({ text: "edited later" })];
		const incoming = [note(), note({ id: "b", title: "B" })];
		const first = planImport(existing, incoming, makeId);
		expect(first.add.map((n) => n.title)).toEqual(["A (imported copy)", "B"]);
		expect(first.add[0].id).not.toBe("a");
		expect(first.copies).toBe(1);
		const second = planImport([...existing, ...first.add], incoming, makeId);
		expect(second.add).toEqual([]);
		expect(second.unchanged).toBe(2);
	});
});

describe("saving", () => {
	it("keeps notes across a reload and reopens the preferred one", () => {
		const storage = new FakeStorage();
		const tab = openTab(storage);
		tab.edit({ text: "first" });
		tab.create();
		tab.edit({ text: "second", title: "Two" });
		tab.flush();
		const again = openTab(storage, tab.getState().notes[1].id);
		expect(titles(again)).toEqual(["Two", "first"]);
		expect(again.active.text).toBe("first");
		expect(again.getState().save.status).toBe("saved");
	});
	it("writes the last keystroke on an explicit flush and by itself after the delay", async () => {
		const storage = new FakeStorage();
		const tab = openTab(storage);
		tab.edit({ text: "h" });
		tab.edit({ text: "hi" });
		expect(tab.getState().save.status).toBe("pending");
		expect(storage.length).toBe(0);
		await new Promise((r) => setTimeout(r, 500));
		expect(openTab(storage).active.text).toBe("hi");
	});
	it("does not store blank notes or pile them up", () => {
		const storage = new FakeStorage();
		const tab = openTab(storage);
		tab.create();
		tab.create();
		expect(tab.getState().notes).toHaveLength(1);
		tab.edit({ text: "x" });
		const id = tab.active.id;
		tab.create();
		tab.open(id);
		expect(tab.getState().notes).toHaveLength(1);
		expect(storage.length).toBe(1);
	});
	it("reports full storage, keeps the text, and saves once there is room", () => {
		const storage = new FakeStorage();
		const tab = openTab(storage);
		tab.edit({ text: "small" });
		tab.flush();
		storage.limit = 400;
		tab.create();
		tab.edit({ text: "y".repeat(500) });
		expect(tab.flush()).toBe(false);
		expect(tab.getState().save).toEqual({ status: "failed", problem: "full" });
		expect(tab.hasUnsaved).toBe(true);
		expect(tab.active.text).toHaveLength(500);
		tab.edit({ text: "short now" });
		expect(tab.flush()).toBe(true);
		expect(tab.hasUnsaved).toBe(false);
	});
	it("says storage is blocked when the browser gives no access or refuses every write", () => {
		const none = openTab(null);
		expect(none.getState().save).toEqual({ status: "failed", problem: "blocked" });
		none.edit({ text: "x" });
		expect(none.flush()).toBe(false);
		const refusing = new FakeStorage();
		refusing.limit = 0;
		const tab = openTab(refusing);
		tab.edit({ text: "x" });
		tab.flush();
		expect(tab.getState().save).toEqual({ status: "failed", problem: "blocked" });
	});
	it("leaves unreadable entries in place and counts them", () => {
		const storage = new FakeStorage();
		storage.setItem(`${NOTE_KEY_PREFIX}bad`, "{broken");
		const tab = openTab(storage);
		expect(tab.getState().unreadable).toBe(1);
		expect(storage.getItem(`${NOTE_KEY_PREFIX}bad`)).toBe("{broken");
	});
});

describe("deleting", () => {
	it("removes the note from storage and undo brings it back", () => {
		const storage = new FakeStorage();
		const tab = openTab(storage);
		tab.edit({ text: "keep me" });
		const id = tab.active.id;
		tab.remove(id);
		expect(storage.length).toBe(0);
		expect(tab.active.text).toBe("");
		tab.undoDelete();
		expect(tab.active).toMatchObject({ id, text: "keep me" });
		expect(tab.getState().lastDeleted).toBeNull();
		expect(openTab(storage).active.text).toBe("keep me");
	});
	it("undoes several deletions, latest first", () => {
		const tab = openTab(new FakeStorage());
		tab.edit({ text: "one" });
		tab.create();
		tab.edit({ text: "two" });
		tab.remove(tab.active.id);
		tab.remove(tab.active.id);
		tab.undoDelete();
		expect(titles(tab)).toEqual(["one"]);
		tab.undoDelete();
		expect(titles(tab)).toEqual(["two", "one"]);
	});
});

describe("two tabs", () => {
	const pair = () => {
		const storage = new FakeStorage();
		const a = openTab(storage);
		a.edit({ title: "Plan", text: "base" });
		a.flush();
		return { storage, a, b: openTab(storage), id: a.active.id };
	};
	it("shows the other tab's saved text", () => {
		const { a, b } = pair();
		a.edit({ text: "base plus" });
		a.flush();
		b.syncFromStorage();
		expect(b.active.text).toBe("base plus");
	});
	it("keeps both versions when both tabs typed in the same note", () => {
		const { storage, a, b, id } = pair();
		a.edit({ text: "from a" });
		b.edit({ text: "from b" });
		a.flush();
		b.syncFromStorage();
		expect(b.active.text).toBe("from b");
		b.flush();
		expect(b.active).toMatchObject({ title: "Plan (conflicting copy)", text: "from b" });
		expect(b.getState().notice).toContain("another tab");
		const reloaded = openTab(storage).getState().notes;
		expect(reloaded.map((n) => n.text).sort()).toEqual(["from a", "from b"]);
		expect(reloaded.find((n) => n.id === id)?.text).toBe("from a");
	});
	it("keeps both versions when both tabs save in the same instant", () => {
		// Browsers give each tab its own cached view of storage, so b can save
		// before it sees a's write. b then wins, and a must notice.
		const { storage, a, b, id } = pair();
		const key = NOTE_KEY_PREFIX + id;
		const beforeBoth = storage.getItem(key);
		a.edit({ text: "from a" });
		b.edit({ text: "from b" });
		a.flush();
		storage.data.set(key, beforeBoth);
		b.flush();
		a.syncFromStorage();
		b.syncFromStorage();
		expect(a.active).toMatchObject({ title: "Plan (conflicting copy)", text: "from a" });
		expect(a.getState().notice).toContain("another tab");
		expect(b.active.text).toBe("from b");
		expect(openTab(storage).getState().notes.map((n) => n.text).sort()).toEqual(["from a", "from b"]);
	});
	it("makes no copy for a tab that slept through many saves by the other", () => {
		const { storage, a, b } = pair();
		b.edit({ text: "b once" });
		b.flush();
		a.syncFromStorage();
		for (let i = 0; i < 40; i++) {
			a.edit({ text: `a ${i}` });
			a.flush();
		}
		b.syncFromStorage();
		expect(b.active.text).toBe("a 39");
		expect(storage.length).toBe(1);
		expect(b.getState().notice).toBeNull();
	});
	it("does not touch a note edited in the other tab when saving a different one", () => {
		const { storage, a, b } = pair();
		b.create();
		b.edit({ text: "new in b" });
		a.edit({ text: "edited in a" });
		a.flush();
		b.flush();
		a.syncFromStorage();
		expect(a.getState().notes.map((n) => n.text)).toEqual(["new in b", "edited in a"]);
		expect(storage.length).toBe(2);
	});
	it("offers a note deleted elsewhere back, and unsaved typing survives the deletion", () => {
		const first = pair();
		first.a.remove(first.id);
		first.b.syncFromStorage();
		expect(first.b.getState().lastDeleted).toMatchObject({ elsewhere: true, note: { text: "base" } });
		first.b.undoDelete();
		expect(first.b.active.text).toBe("base");

		const second = pair();
		second.b.edit({ text: "still typing" });
		second.a.remove(second.id);
		second.b.syncFromStorage();
		second.b.flush();
		expect(openTab(second.storage).active.text).toBe("still typing");
	});
});

describe("importing", () => {
	it("replaces the blank note and stores the import", () => {
		const storage = new FakeStorage();
		const tab = openTab(storage);
		const result = tab.importNotes([note(), note({ id: "b", title: "B", created: 2 })]);
		expect(result).toMatchObject({ status: "imported", plan: { copies: 0, unchanged: 0 } });
		expect(titles(tab)).toEqual(["B", "A"]);
		expect(titles(openTab(storage))).toEqual(["B", "A"]);
	});
	it("imports all or nothing when storage fills up", () => {
		const storage = new FakeStorage();
		const tab = openTab(storage);
		tab.edit({ text: "mine" });
		tab.flush();
		storage.limit = 450;
		const result = tab.importNotes([note(), note({ id: "b", text: "z".repeat(400) })]);
		expect(result).toEqual({ status: "failed", problem: "full" });
		expect(storage.length).toBe(1);
		expect(titles(tab)).toEqual(["mine"]);
	});
});

describe("preferences", () => {
	it("falls back to defaults for missing, broken or out-of-range values", () => {
		expect(parsePreferences(null)).toEqual(DEFAULT_PREFERENCES);
		expect(parsePreferences("{")).toEqual(DEFAULT_PREFERENCES);
		expect(parsePreferences('{"fontSize":900,"monospace":true,"wrap":"no"}')).toEqual({ fontSize: 16, monospace: true, wrap: true });
	});
});
