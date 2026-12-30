"use client";

import { type ReactNode, type Ref, useCallback, useDeferredValue, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal, flushSync } from "react-dom";
import { AlertTriangle, Check, ChevronDown, ChevronUp, Copy, Download, FileJson, List, Minus, Plus, Printer, Search, Trash2, Undo2, X } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
	ToolDropzone,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { backupFileName, displayTitle, MAX_BACKUP_BYTES, MAX_TITLE_LENGTH, type Note, noteFileName, parseBackup, serializeBackup } from "@/lib/notepad/notes";
import { DEFAULT_PREFERENCES, MAX_FONT_SIZE, MIN_FONT_SIZE, type NotepadPreferences, parsePreferences, PREFERENCES_KEY } from "@/lib/notepad/preferences";
import { INITIAL_STATE, NOTE_KEY_PREFIX, NotepadStore, type SaveProblem, type SaveState } from "@/lib/notepad/store";
import { countText, findMatches, matchIndexFrom, replaceMatches, searchNotes, type TextMatch } from "@/lib/notepad/text";

/** Each tab reopens the note it had open. */
const OPEN_NOTE_KEY = "sopkit-notepad:open";
/** Highlighting more matches than this around the current one slows typing. */
const MAX_HIGHLIGHTS = 1000;

const PROBLEM_TEXT: Record<SaveProblem, string> = {
	full: "Your latest changes are not saved: this browser's storage for the site is full. Your text is still here on the page. Download it or export all notes, then delete some notes or shorten this one to save again.",
	blocked:
		"This browser is not letting the site store anything, so your notes last only until you leave this page. Allow site data (cookies) for this site or leave private browsing, and download your notes before you go.",
};

function newId(): string {
	return Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join("-");
}

function browserStorage(kind: "localStorage" | "sessionStorage"): Storage | null {
	try {
		return window[kind];
	} catch {
		return null;
	}
}

function downloadFile(text: string, type: string, name: string) {
	const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function timeLabel(time: number): string {
	const date = new Date(time);
	const isToday = date.toDateString() === new Date().toDateString();
	return isToday
		? date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
		: date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;

interface EditorHandle {
	/** Replaces a range the way typing would, so the browser's own undo still works. */
	replaceRange(start: number, end: number, text: string): void;
	focusAt(start: number, end: number): void;
	caret(): number;
}

interface EditorProps {
	ref: Ref<EditorHandle>;
	initialText: string;
	text: string;
	ready: boolean;
	view: NotepadPreferences;
	matches: TextMatch[];
	current: number;
	onEdit: (text: string) => void;
}

function Editor({ ref, initialText, text, ready, view, matches, current, onEdit }: EditorProps) {
	const area = useRef<HTMLTextAreaElement>(null);
	const highlights = useRef<HTMLDivElement>(null);
	const currentMark = useRef<HTMLElement>(null);
	// The browser owns the text while typing; later props must not reset it.
	const [startText] = useState(initialText);

	useImperativeHandle(ref, () => ({
		replaceRange(start, end, replacement) {
			const el = area.current;
			const before = document.activeElement as HTMLElement | null;
			el.focus({ preventScroll: true });
			el.setSelectionRange(start, end);
			const done = replacement
				? document.execCommand("insertText", false, replacement)
				: start === end || document.execCommand("delete");
			if (!done) {
				el.setRangeText(replacement, start, end, "end");
				onEdit(el.value);
			}
			before?.focus({ preventScroll: true });
		},
		focusAt(start, end) {
			area.current.focus();
			area.current.setSelectionRange(start, end);
		},
		caret: () => area.current?.selectionStart ?? 0,
	}));

	const followScroll = useCallback(() => {
		if (!highlights.current) return;
		highlights.current.style.width = `${area.current.clientWidth}px`;
		highlights.current.style.height = `${area.current.clientHeight}px`;
		highlights.current.scrollTop = area.current.scrollTop;
		highlights.current.scrollLeft = area.current.scrollLeft;
	}, []);

	const showHighlights = matches.length > 0;
	useLayoutEffect(followScroll);
	useEffect(() => {
		if (!showHighlights) return;
		const observer = new ResizeObserver(followScroll);
		observer.observe(area.current);
		return () => observer.disconnect();
	}, [showHighlights, followScroll]);

	// Bring the current match into view when it changes, not on every keystroke.
	const target = matches[current]?.start ?? -1;
	useLayoutEffect(() => {
		const el = area.current;
		const mark = currentMark.current;
		if (target < 0 || !mark) return;
		if (mark.offsetTop < el.scrollTop || mark.offsetTop + mark.offsetHeight > el.scrollTop + el.clientHeight) {
			el.scrollTop = mark.offsetTop - el.clientHeight / 2;
		}
		if (mark.offsetLeft < el.scrollLeft || mark.offsetLeft + mark.offsetWidth > el.scrollLeft + el.clientWidth) {
			el.scrollLeft = mark.offsetLeft - el.clientWidth / 2;
		}
	}, [target]);

	const marked: ReactNode[] = [];
	if (showHighlights) {
		const first = Math.max(0, current - MAX_HIGHLIGHTS / 2);
		let from = 0;
		matches.slice(first, first + MAX_HIGHLIGHTS).forEach((match, i) => {
			const isCurrent = first + i === current;
			marked.push(
				text.slice(from, match.start),
				<mark
					key={match.start}
					ref={isCurrent ? currentMark : undefined}
					className={cn(
						"bg-amber-300/60 text-transparent dark:bg-amber-400/40",
						isCurrent && "outline-2 outline-(--color-text-primary) bg-amber-400 dark:bg-amber-500/70",
					)}
				>
					{text.slice(match.start, match.end)}
				</mark>,
			);
			from = match.end;
		});
		marked.push(text.slice(from), "\n ");
	}

	const typography = {
		fontSize: view.fontSize,
		lineHeight: 1.6,
		fontFamily: view.monospace ? "var(--font-family-code), monospace" : "inherit",
		whiteSpace: view.wrap ? "pre-wrap" : "pre",
		overflowWrap: view.wrap ? "break-word" : "normal",
	} as const;

	return (
		<div className="relative rounded-(--radius-container) border border-(--color-border-emphasized) bg-(--color-background-surface) focus-within:border-(--color-accent) focus-within:ring-2 focus-within:ring-(--color-accent)/30">
			{showHighlights && (
				<div ref={highlights} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 overflow-hidden p-3 text-transparent sm:p-4" style={typography}>
					{marked}
				</div>
			)}
			<Textarea
				ref={area}
				defaultValue={startText}
				onChange={(e) => onEdit(e.target.value)}
				onScroll={followScroll}
				readOnly={!ready}
				aria-label="Note text"
				placeholder={ready ? "Start typing. Your note saves by itself." : "Loading your notes…"}
				spellCheck
				className="relative block h-[52vh] min-h-72 resize-y rounded-(--radius-container) border-0 bg-transparent p-3 focus-visible:ring-0 sm:p-4"
				style={typography}
			/>
		</div>
	);
}

interface FindPanelProps {
	matches: TextMatch[];
	current: number;
	query: string;
	matchCase: boolean;
	onQuery: (query: string) => void;
	onMatchCase: (on: boolean) => void;
	onStep: (by: 1 | -1) => void;
	onReplace: (replacement: string, all: boolean) => void;
	onClose: () => void;
}

function FindPanel({ matches, current, query, matchCase, onQuery, onMatchCase, onStep, onReplace, onClose }: FindPanelProps) {
	const [replacement, setReplacement] = useState("");
	const none = matches.length === 0;
	return (
		<section
			aria-label="Find and replace"
			className="space-y-3 rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-3"
			onKeyDown={(e) => {
				if (e.key === "Escape") onClose();
			}}
		>
			<div className="grid gap-3 sm:grid-cols-2">
				<ToolField
					label="Find in this note"
					value={query}
					autoFocus
					autoComplete="off"
					onChange={(e) => onQuery(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter" && !none) onStep(e.shiftKey ? -1 : 1);
					}}
				/>
				<ToolField label="Replace with" value={replacement} autoComplete="off" onChange={(e) => setReplacement(e.target.value)} />
			</div>
			<div className="flex flex-wrap items-center gap-2">
				<Button type="button" size="icon" variant="outline" aria-label="Previous match" disabled={none} onClick={() => onStep(-1)}>
					<ChevronUp className="h-4 w-4" aria-hidden="true" />
				</Button>
				<Button type="button" size="icon" variant="outline" aria-label="Next match" disabled={none} onClick={() => onStep(1)}>
					<ChevronDown className="h-4 w-4" aria-hidden="true" />
				</Button>
				<Button type="button" variant="outline" disabled={none} onClick={() => onReplace(replacement, false)}>
					Replace
				</Button>
				<Button type="button" variant="outline" disabled={none} onClick={() => onReplace(replacement, true)}>
					Replace all
				</Button>
				<span className="flex items-center gap-2">
					<Checkbox id="notepad-match-case" checked={matchCase} onCheckedChange={onMatchCase} />
					<Label htmlFor="notepad-match-case">Match case</Label>
				</span>
				<Button type="button" size="icon" variant="ghost" aria-label="Close find and replace" className="ml-auto" onClick={onClose}>
					<X className="h-4 w-4" aria-hidden="true" />
				</Button>
			</div>
			<p role="status" className="text-xs text-(--color-text-secondary)">
				{query === "" ? "Type the text to look for." : none ? "No matches in this note." : `Match ${(current + 1).toLocaleString()} of ${matches.length.toLocaleString()}`}
			</p>
		</section>
	);
}

interface NoteListProps {
	notes: Note[];
	activeId: string;
	ready: boolean;
	onOpen: (id: string) => void;
	onCreate: () => void;
}

function NoteList({ notes, activeId, ready, onOpen, onCreate }: NoteListProps) {
	const [query, setQuery] = useState("");
	const deferredQuery = useDeferredValue(query);
	const hits = useMemo(() => searchNotes(notes, deferredQuery), [notes, deferredQuery]);
	const byId = useMemo(() => new Map(notes.map((n) => [n.id, n])), [notes]);
	const isSearching = deferredQuery.trim() !== "";

	return (
		<>
			<Button type="button" className="w-full" disabled={!ready} onClick={onCreate}>
				<Plus className="h-4 w-4" aria-hidden="true" />
				New note
			</Button>
			<ToolField label="Search all notes" type="search" value={query} autoComplete="off" onChange={(e) => setQuery(e.target.value)} />
			<p role="status" className="text-xs text-(--color-text-secondary)">
				{isSearching ? `${plural(hits.length, "note")} found` : plural(notes.length, "note")}
			</p>
			<ul className="max-h-[22rem] space-y-1 overflow-y-auto" aria-label="Notes">
				{hits.map(({ id, snippet }) => {
					const note = byId.get(id);
					const isActive = id === activeId;
					return (
						<li key={id}>
							<button
								type="button"
								aria-current={isActive ? "true" : undefined}
								onClick={() => onOpen(id)}
								className={cn(
									"w-full rounded-(--radius-element) border border-transparent border-l-4 px-3 py-2 text-left hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-accent)",
									isActive && "border-l-(--color-accent) bg-(--color-background-muted)",
								)}
							>
								<span className={cn("block truncate text-sm", isActive ? "font-semibold" : "font-medium")}>{displayTitle(note)}</span>
								{(snippet || !note.text) && <span className="block truncate text-xs text-(--color-text-secondary)">{snippet || "Empty note"}</span>}
								{note.updated > 0 && <span className="block text-xs text-(--color-text-secondary)">{timeLabel(note.updated)}</span>}
							</button>
						</li>
					);
				})}
			</ul>
		</>
	);
}

/** While printing, replaces the whole page with the open note. */
function PrintView({ note, view }: { note: Note; view: NotepadPreferences }) {
	return createPortal(
		<div data-notepad-print="" data-clarity-mask="true" style={{ color: "#000", background: "#fff" }}>
			<style>{"@media print { body > :not([data-notepad-print]) { display: none !important; } html, body { background: #fff !important; } }"}</style>
			{note.title.trim() && <p style={{ fontSize: view.fontSize * 1.4, fontWeight: 700, marginBottom: 12 }}>{note.title}</p>}
			<div
				style={{
					fontSize: view.fontSize,
					lineHeight: 1.5,
					fontFamily: view.monospace ? "monospace" : "inherit",
					whiteSpace: "pre-wrap",
					overflowWrap: "anywhere",
				}}
			>
				{note.text}
			</div>
		</div>,
		document.body,
	);
}

function Feedback({ message }: { message: { text: string; isError?: boolean } | null }) {
	return (
		<p role={message?.isError ? "alert" : "status"} className={cn("min-w-0 text-sm break-words", message?.isError && "text-(--color-text-error)")}>
			{message?.text}
		</p>
	);
}

function saveLabel(save: SaveState, ready: boolean): string {
	if (!ready) return "Loading";
	if (save.status === "failed") return "Not saved";
	if (save.status === "pending") return "Saving…";
	return save.status === "saved" ? `Saved, ${timeLabel(save.at)}` : "Autosave is on";
}

export default function OnlineNotepad() {
	const [store] = useState(() => new NotepadStore(newId));
	const state = useSyncExternalStore(store.subscribe, store.getState, () => INITIAL_STATE);
	const { ready, notes, activeId, save } = state;
	const active = notes.find((n) => n.id === activeId) ?? notes[0];

	const [view, setView] = useState(DEFAULT_PREFERENCES);
	const [showList, setShowList] = useState(false);
	const [printing, setPrinting] = useState(false);
	const [message, setMessage] = useState<{ text: string; isError?: boolean; about: "note" | "backup" } | null>(null);
	const [find, setFind] = useState<{ query: string; matchCase: boolean; from: number } | null>(null);
	const [lastReplace, setLastReplace] = useState<{ before: string; after: string } | null>(null);
	const editor = useRef<EditorHandle>(null);

	useEffect(() => {
		const local = browserStorage("localStorage");
		const session = browserStorage("sessionStorage");
		store.attach(local, session?.getItem(OPEN_NOTE_KEY));
		setView(parsePreferences(local?.getItem(PREFERENCES_KEY) ?? null));

		const onStorage = (e: StorageEvent) => {
			if (e.storageArea === local && (e.key === null || e.key.startsWith(NOTE_KEY_PREFIX))) store.syncFromStorage();
		};
		const onVisibility = () => {
			if (document.visibilityState === "hidden") store.flush();
			else store.syncFromStorage();
		};
		const onPageHide = () => store.flush();
		const onPageShow = () => store.syncFromStorage();
		const onBeforeUnload = (e: BeforeUnloadEvent) => {
			store.flush();
			if (store.hasUnsaved) e.preventDefault();
		};
		window.addEventListener("storage", onStorage);
		document.addEventListener("visibilitychange", onVisibility);
		window.addEventListener("pagehide", onPageHide);
		window.addEventListener("pageshow", onPageShow);
		window.addEventListener("beforeunload", onBeforeUnload);
		return () => {
			store.flush();
			window.removeEventListener("storage", onStorage);
			document.removeEventListener("visibilitychange", onVisibility);
			window.removeEventListener("pagehide", onPageHide);
			window.removeEventListener("pageshow", onPageShow);
			window.removeEventListener("beforeunload", onBeforeUnload);
		};
	}, [store]);

	useEffect(() => {
		if (!ready) return;
		try {
			browserStorage("sessionStorage")?.setItem(OPEN_NOTE_KEY, activeId);
		} catch {
			// Reopening the same note is a convenience; the notes are unaffected.
		}
	}, [ready, activeId]);

	// Covers the Print button and the browser's own print command alike.
	useEffect(() => {
		let pageTitle = "";
		const before = () => {
			if (!store.active.text) return;
			pageTitle = document.title;
			document.title = displayTitle(store.active);
			flushSync(() => setPrinting(true));
		};
		const after = () => {
			if (pageTitle) document.title = pageTitle;
			pageTitle = "";
			setPrinting(false);
		};
		window.addEventListener("beforeprint", before);
		window.addEventListener("afterprint", after);
		return () => {
			after();
			window.removeEventListener("beforeprint", before);
			window.removeEventListener("afterprint", after);
		};
	}, [store]);

	const changeView = (patch: Partial<NotepadPreferences>) => {
		const next = { ...view, ...patch };
		setView(next);
		try {
			browserStorage("localStorage")?.setItem(PREFERENCES_KEY, JSON.stringify(next));
		} catch {
			// The setting still applies until the page closes.
		}
	};

	const settledText = useDeferredValue(active.text);
	const totals = useMemo(() => countText(settledText), [settledText]);

	const matches = useMemo(() => (find ? findMatches(active.text, find.query, find.matchCase) : []), [find, active.text]);
	const current = find ? matchIndexFrom(matches, find.from) : -1;

	const step = (by: 1 | -1) => {
		const next = matches[(current + by + matches.length) % matches.length];
		setFind({ ...find, from: next.start });
	};
	const closeFind = () => {
		const match = matches[current];
		setFind(null);
		if (match) editor.current?.focusAt(match.start, match.end);
	};
	const replace = (replacement: string, all: boolean) => {
		const chosen = all ? matches : [matches[current]];
		const { start } = chosen[0];
		const { end } = chosen[chosen.length - 1];
		const shifted = chosen.map((m) => ({ start: m.start - start, end: m.end - start }));
		const before = active.text;
		editor.current.replaceRange(start, end, replaceMatches(before.slice(start, end), shifted, replacement));
		setFind({ ...find, from: all ? 0 : start + replacement.length });
		setLastReplace({ before, after: store.active.text });
		setMessage({ text: `Replaced ${plural(chosen.length, "match", "matches")}.`, about: "note" });
	};
	const canUndoReplace = lastReplace !== null && lastReplace.after === active.text && lastReplace.before !== active.text;

	const say = (text: string, isError = false) => {
		setLastReplace(null);
		setMessage({ text, isError, about: "note" });
	};
	const sayBackup = (text: string, isError = false) => setMessage({ text, isError, about: "backup" });
	const editText = (text: string) => {
		store.edit({ text });
		setMessage(null);
	};
	const leaveNote = () => {
		setMessage(null);
		setLastReplace(null);
		setShowList(false);
		setFind((f) => f && { ...f, from: 0 });
	};
	const createNote = () => {
		store.create();
		leaveNote();
		requestAnimationFrame(() => editor.current?.focusAt(0, 0));
	};
	const copyNote = async () => {
		try {
			await navigator.clipboard.writeText(active.text);
			say("Copied the note text.");
		} catch {
			say("The browser did not allow copying. Select the text and copy it yourself.", true);
		}
	};
	const downloadNote = () => {
		const name = noteFileName(active);
		downloadFile(active.text, "text/plain", name);
		say(`Downloaded ${name}.`);
	};
	const written = notes.filter((n) => n.text || n.title);
	const exportAll = () => {
		const now = new Date();
		downloadFile(serializeBackup(written, now.getTime()), "application/json", backupFileName(now));
		sayBackup(`Exported ${plural(written.length, "note")} to ${backupFileName(now)}.`);
	};
	const importBackup = async ([file]: File[]) => {
		if (file.size > MAX_BACKUP_BYTES) {
			sayBackup("This file is too large to be a notes backup.", true);
			return;
		}
		let json: string;
		try {
			json = await file.text();
		} catch {
			sayBackup("The browser could not read this file. Check that it still exists and try again.", true);
			return;
		}
		const parsed = parseBackup(json, newId, Date.now());
		if (parsed.status === "invalid") {
			sayBackup(parsed.message, true);
			return;
		}
		const result = store.importNotes(parsed.notes);
		if (result.status === "failed") {
			sayBackup(
				result.problem === "full"
					? "Nothing was imported: these notes do not fit in this browser's storage. Delete some notes first."
					: "Nothing was imported: this browser is not letting the site store anything.",
				true,
			);
			return;
		}
		const { add, unchanged, copies } = result.plan;
		sayBackup(
			[
				`Imported ${plural(add.length, "note")}.`,
				copies > 0 && `${plural(copies, "note")} differed from the one here and came in as “(imported copy)”.`,
				unchanged > 0 && `${plural(unchanged, "note")} already here.`,
				parsed.skipped > 0 && `${plural(parsed.skipped, "damaged entry", "damaged entries")} skipped.`,
			]
				.filter(Boolean)
				.join(" "),
		);
	};

	return (
		// Notes are private: keep them out of the site's session recordings.
		<ToolShell
			data-clarity-mask="true"
			className="max-w-6xl"
			onKeyDown={(e) => {
				if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "s") {
					e.preventDefault();
					store.flush();
				}
			}}
		>
			{/* The page toolbar's "Copy link" puts the first text area of the page into the
			    link, and "?input=" writes into it. This empty one keeps notes out of both. */}
			<textarea hidden readOnly aria-hidden="true" tabIndex={-1} defaultValue="" />

			{save.status === "failed" && (
				<div role="alert" className="space-y-3 rounded-(--radius-container) border-2 border-(--color-error) p-4 text-sm">
					<p className="flex gap-2">
						<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-(--color-error)" aria-hidden="true" />
						<span>{PROBLEM_TEXT[save.problem]}</span>
					</p>
					<Button type="button" variant="outline" disabled={written.length === 0} onClick={exportAll}>
						<FileJson className="h-4 w-4" aria-hidden="true" />
						Export all notes
					</Button>
				</div>
			)}
			{(state.notice || state.unreadable > 0) && (
				<div role="alert" className="flex items-start gap-3 rounded-(--radius-container) border border-(--color-border-emphasized) bg-(--color-background-muted) p-4 text-sm">
					<p className="flex-1">
						{state.notice ??
							`${plural(state.unreadable, "saved entry", "saved entries")} could not be read and ${state.unreadable === 1 ? "is" : "are"} not shown. Nothing was deleted.`}
					</p>
					<Button type="button" variant="outline" size="sm" onClick={() => store.dismissNotice()}>
						OK
					</Button>
				</div>
			)}

			<ToolGrid className="gap-4 lg:gap-6">
				<ToolGridSide className="space-y-0 md:col-span-4">
					<Button
						type="button"
						variant="outline"
						className="w-full md:hidden"
						aria-expanded={showList}
						aria-controls="notepad-list"
						onClick={() => setShowList(!showList)}
					>
						<List className="h-4 w-4" aria-hidden="true" />
						{showList ? "Hide notes" : `All notes (${notes.length})`}
					</Button>
					<div id="notepad-list" className={cn("mt-4 md:mt-0 md:block", !showList && "hidden")}>
						<ToolPanel className="[&>div]:space-y-3 [&>div]:p-3 sm:[&>div]:p-4">
							<NoteList
								notes={notes}
								activeId={activeId}
								ready={ready}
								onCreate={createNote}
								onOpen={(id) => {
									store.open(id);
									leaveNote();
								}}
							/>
						</ToolPanel>
					</div>
				</ToolGridSide>

				<ToolGridMain className="min-w-0 md:col-span-8">
					<ToolPanel className="[&>div]:space-y-3 [&>div]:p-3 sm:[&>div]:p-4">
						<ToolField
							label="Note title"
							value={active.title}
							maxLength={MAX_TITLE_LENGTH}
							readOnly={!ready}
							autoComplete="off"
							placeholder={displayTitle(active)}
							onChange={(e) => store.edit({ title: e.target.value })}
						/>
						<div className="flex flex-wrap gap-2">
							<Button
								type="button"
								size="sm"
								variant="outline"
								className="min-h-9"
								aria-expanded={find !== null}
								onClick={() => (find ? closeFind() : setFind({ query: "", matchCase: false, from: editor.current?.caret() ?? 0 }))}
							>
								<Search className="h-4 w-4" aria-hidden="true" />
								Find and replace
							</Button>
							<Button type="button" size="sm" variant="outline" className="min-h-9" disabled={!active.text} onClick={copyNote}>
								<Copy className="h-4 w-4" aria-hidden="true" />
								Copy
							</Button>
							<Button type="button" size="sm" variant="outline" className="min-h-9" disabled={!active.text} onClick={downloadNote}>
								<Download className="h-4 w-4" aria-hidden="true" />
								Download .txt
							</Button>
							<Button type="button" size="sm" variant="outline" className="min-h-9" disabled={!active.text} onClick={() => window.print()}>
								<Printer className="h-4 w-4" aria-hidden="true" />
								Print
							</Button>
							<Button
								type="button"
								size="sm"
								variant="outline"
								className="min-h-9"
								disabled={!active.text && !active.title}
								onClick={() => {
									store.remove(activeId);
									leaveNote();
								}}
							>
								<Trash2 className="h-4 w-4" aria-hidden="true" />
								Delete note
							</Button>
						</div>

						{state.lastDeleted && (
							<div role="status" className="flex flex-wrap items-center gap-2 rounded-(--radius-container) border border-(--color-border-emphasized) bg-(--color-background-muted) px-3 py-2 text-sm">
								<span className="min-w-0 flex-1 basis-40 break-words">
									“{displayTitle(state.lastDeleted.note)}” was deleted{state.lastDeleted.elsewhere ? " in another tab" : ""}. You can undo this until you leave this page.
								</span>
								<Button type="button" size="sm" onClick={() => store.undoDelete()}>
									<Undo2 className="h-4 w-4" aria-hidden="true" />
									Undo delete
								</Button>
								<Button type="button" size="sm" variant="ghost" onClick={() => store.forgetDeleted()}>
									Dismiss
								</Button>
							</div>
						)}

						{find && (
							<FindPanel
								matches={matches}
								current={current}
								query={find.query}
								matchCase={find.matchCase}
								onQuery={(query) => setFind({ ...find, query })}
								onMatchCase={(matchCase) => setFind({ ...find, matchCase })}
								onStep={step}
								onReplace={replace}
								onClose={closeFind}
							/>
						)}

						<Editor
							key={state.editorKey}
							ref={editor}
							initialText={active.text}
							text={active.text}
							ready={ready}
							view={view}
							matches={matches}
							current={current}
							onEdit={editText}
						/>

						<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-(--color-text-secondary)">
							<span className={cn("inline-flex items-center gap-1 font-medium", save.status === "failed" ? "text-(--color-text-error)" : "text-(--color-text-primary)")}>
								{save.status === "failed" ? <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> : save.status === "saved" && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
								{saveLabel(save, ready)}
							</span>
							<span>{plural(totals.words, "word")}</span>
							<span>{plural(totals.characters, "character")}</span>
							<span>{totals.charactersNoSpaces.toLocaleString()} without spaces</span>
							<span>{plural(totals.lines, "line")}</span>
						</div>

						<div className={cn("flex flex-wrap items-center gap-2", message?.about !== "note" && "sr-only")}>
							<Feedback message={message?.about === "note" ? message : null} />
							{canUndoReplace && (
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={() => {
										editor.current.replaceRange(0, active.text.length, lastReplace.before);
										say("Replacement undone.");
									}}
								>
									<Undo2 className="h-4 w-4" aria-hidden="true" />
									Undo replace
								</Button>
							)}
						</div>

						<div className={cn("flex flex-wrap items-center gap-x-6 gap-y-3", DS.panel.divider)}>
							<div role="group" aria-label="Text size" className="flex items-center gap-2 text-sm">
								<Button type="button" size="icon" variant="outline" aria-label="Smaller text" disabled={view.fontSize <= MIN_FONT_SIZE} onClick={() => changeView({ fontSize: view.fontSize - 2 })}>
									<Minus className="h-4 w-4" aria-hidden="true" />
								</Button>
								<span aria-live="polite" className="min-w-16 text-center">
									Text {view.fontSize} px
								</span>
								<Button type="button" size="icon" variant="outline" aria-label="Larger text" disabled={view.fontSize >= MAX_FONT_SIZE} onClick={() => changeView({ fontSize: view.fontSize + 2 })}>
									<Plus className="h-4 w-4" aria-hidden="true" />
								</Button>
							</div>
							<span className="flex items-center gap-2">
								<Switch id="notepad-monospace" checked={view.monospace} onCheckedChange={(monospace) => changeView({ monospace })} />
								<Label htmlFor="notepad-monospace">Monospace</Label>
							</span>
							<span className="flex items-center gap-2">
								<Switch id="notepad-wrap" checked={view.wrap} onCheckedChange={(wrap) => changeView({ wrap })} />
								<Label htmlFor="notepad-wrap">Wrap long lines</Label>
							</span>
						</div>
					</ToolPanel>
				</ToolGridMain>
			</ToolGrid>

			<ToolPanel>
				<ToolSectionTitle
					title="Keep a backup"
					description="Notes live only in this browser on this device. Clearing site data or cookies deletes them, and no copy exists anywhere else, so export the notes you care about."
				/>
				<div className="grid gap-4 md:grid-cols-2 md:items-center">
					<div className="space-y-2">
						<Button type="button" variant="outline" disabled={written.length === 0} onClick={exportAll}>
							<FileJson className="h-4 w-4" aria-hidden="true" />
							Export all notes
						</Button>
						<p className="text-xs text-(--color-text-secondary)">Saves every note, with titles and dates, in one JSON file.</p>
						<Feedback message={message?.about === "backup" ? message : null} />
					</div>
					<ToolDropzone
						title="Import a backup"
						subtitle="Choose or drop the JSON file. Its notes are added; nothing here is overwritten."
						accept=".json,application/json"
						onFiles={importBackup}
						enablePaste={false}
						disabled={!ready}
						icon={<FileJson className="h-5 w-5" aria-hidden="true" />}
						className="space-y-2 p-4 md:p-4"
					/>
				</div>
			</ToolPanel>
			{printing && <PrintView note={active} view={view} />}
		</ToolShell>
	);
}
