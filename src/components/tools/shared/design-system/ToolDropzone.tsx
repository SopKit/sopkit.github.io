"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Upload, ClipboardPaste, FolderOpen, Loader2, LockKeyhole } from "lucide-react";
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { takeOver } from "@/lib/file-handoff";
import { cn } from "@/lib/utils";
import { matchesAccept } from "./accept";
import { compactTitle, refusedText, sortByKind, takesOnlyPdf, touchSubtitle, touchTitle } from "./dropzone-logic";
import { addDropzone, countDropzones } from "./dropzones";
import { droppedFolders, readFolders, usableFolderFiles } from "./folder-files";
import { DS } from "./tokens";

interface ToolDropzoneProps {
	/** Main CTA line, e.g. "Click or drag your image here". */
	title: string;
	/** Supporting line, e.g. "Supports JPG, PNG, WebP". */
	subtitle?: string;
	/** Accepted MIME types / extensions for the file picker. */
	accept?: string;
	/** Allow selecting multiple files. */
	multiple?: boolean;
	/**
	 * Also take whole folders: a "Choose a folder" button under the zone, and
	 * dropped folders. `onFiles` gets the files inside that match `accept`,
	 * subfolders included, in name order. Implies `multiple`.
	 */
	directory?: boolean;
	/** Called with the chosen or dropped files. */
	onFiles: (files: File[]) => void;
	/** Optional leading icon (defaults to Upload). */
	icon?: React.ReactNode;
	/** Disable interaction (e.g. while processing). */
	disabled?: boolean;
	className?: string;
	/** Enable global paste listener for files/images */
	enablePaste?: boolean;
	/**
	 * Show the zone as one short row, so the files and the settings below it
	 * stay in view. By default it shrinks after the first file was chosen here.
	 */
	compact?: boolean;
	/**
	 * Hand over password-protected PDFs as they are. Without it, a zone that
	 * takes only PDFs opens them first and asks for the password if needed.
	 */
	keepLocked?: boolean;
}

const neverChanges = () => () => {};
const hasFolderPicker = () =>
	"webkitdirectory" in HTMLInputElement.prototype && window.matchMedia("(any-pointer: fine)").matches;
const isTouch = () => window.matchMedia("(pointer: coarse)").matches;

const holdsFiles = (event: DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes("Files");

interface LockedFile {
	file: File;
	wrong: boolean;
	/** Files of the same choice that are already usable, and those still to look at. */
	ready: File[];
	rest: File[];
}

/**
 * The one canonical file-upload zone for all tools. Keyboard accessible
 * (Enter/Space opens the picker), supports drag-and-drop with a visible
 * active state, clipboard paste (Cmd+V), and announces itself (and each
 * accepted selection, via a polite live region) to screen readers.
 *
 * Styled with Astryx tokens (see `DS.dropzone`). It does not wrap the Astryx
 * `FileInput` dropzone: that component is a controlled value holder that
 * renders its own file list, while tools need a fire-and-forget `onFiles`
 * callback with a custom title/subtitle/icon and clipboard paste.
 */
export function ToolDropzone({
	title,
	subtitle,
	accept,
	multiple: multipleProp = false,
	directory = false,
	onFiles,
	icon,
	disabled = false,
	className,
	enablePaste = true,
	compact,
	keepLocked = false,
}: ToolDropzoneProps) {
	const multiple = multipleProp || directory;
	const inputRef = React.useRef<HTMLInputElement>(null);
	const folderRef = React.useRef<HTMLInputElement>(null);
	const passwordId = React.useId();
	const passwordRef = React.useRef<HTMLInputElement>(null);
	const pathname = usePathname();
	const [problem, setProblem] = React.useState("");
	// Phones and tablets pick files, not folders, so the button needs a mouse or trackpad.
	const canPickFolder = React.useSyncExternalStore(neverChanges, hasFolderPicker, () => false);
	const touch = React.useSyncExternalStore(neverChanges, isTouch, () => false);
	const [dragging, setDragging] = React.useState(false);
	const [announcement, setAnnouncement] = React.useState("");
	const [titleAtChoice, setTitleAtChoice] = React.useState<string | null>(null);
	const [locked, setLocked] = React.useState<LockedFile | null>(null);
	const [opening, setOpening] = React.useState(false);
	const turn = React.useRef(0);
	const opensLocks = !keepLocked && takesOnlyPdf(accept);
	const isSmall = compact ?? titleAtChoice !== null;

	const deliver = React.useCallback(
		(files: File[]) => {
			setTitleAtChoice((previous) => previous ?? title);
			onFiles(files);
			setAnnouncement(
				files.length === 1
					? `Selected ${files[0].name}`
					: `Selected ${files.length} files`,
			);
		},
		[onFiles, title],
	);

	/** Opens locked PDFs one by one and stops at the first that needs its password. */
	const openLocks = React.useCallback(
		async (files: File[], ready: File[] = [], password?: string) => {
			const id = ++turn.current;
			setOpening(true);
			const queue = [...files];
			const usable = [...ready];
			try {
				const { openLockedPdf } = await import("@/lib/pdf/unlock");
				for (let secret = password; queue.length > 0; secret = undefined) {
					const door = await openLockedPdf(queue[0], secret);
					if (turn.current !== id) return;
					if (door.state === "locked") {
						setLocked({ file: queue[0], wrong: door.wrong, ready: usable, rest: queue.slice(1) });
						return;
					}
					usable.push(door.file);
					queue.shift();
				}
			} catch {
				// The tool explains what is wrong with a file that cannot even be read.
				usable.push(...queue);
			} finally {
				if (turn.current === id) setOpening(false);
			}
			if (turn.current !== id) return;
			setLocked(null);
			if (usable.length > 0) deliver(usable);
		},
		[deliver],
	);

	const emit = React.useCallback(
		(files: File[]) => {
			setProblem("");
			setLocked(null);
			if (opensLocks) void openLocks(files);
			else deliver(files);
		},
		[deliver, openLocks, opensLocks],
	);

	/** Dropped and pasted files, which no file picker has filtered. */
	const emitLoose = React.useCallback(
		(files: File[]) => {
			const { usable, refused } = sortByKind(files, accept);
			if (usable.length > 0) emit(multiple ? usable : usable.slice(0, 1));
			setProblem(refusedText(refused, accept));
		},
		[accept, emit, multiple],
	);

	const emitFolder = React.useCallback(
		(files: File[]) => {
			const usable = usableFolderFiles(files, accept);
			if (usable.length > 0) emit(usable);
			else setProblem("That folder has no files of the right type.");
		},
		[accept, emit],
	);

	const openPicker = React.useCallback(() => {
		if (!disabled) inputRef.current?.click();
	}, [disabled]);

	const handleKeyDown = (event: React.KeyboardEvent) => {
		if (event.key === "Enter" || event.key === " ") {
			event.preventDefault();
			openPicker();
		}
	};

	// Clipboard Paste Support (Cmd+V / Ctrl+V)
	React.useEffect(() => {
		if (!enablePaste || disabled) return;

		const handlePaste = (e: ClipboardEvent) => {
			const items = e.clipboardData?.items;
			if (!items) return;

			const pastedFiles: File[] = [];
			for (let i = 0; i < items.length; i++) {
				const item = items[i];
				if (item.kind === "file") {
					const file = item.getAsFile();
					if (file) pastedFiles.push(file);
				}
			}

			if (pastedFiles.length > 0) emitLoose(pastedFiles);
		};

		window.addEventListener("paste", handlePaste);
		return () => window.removeEventListener("paste", handlePaste);
	}, [enablePaste, disabled, emitLoose]);

	const takeDrop = React.useCallback(
		(transfer: DataTransfer) => {
			const files = Array.from(transfer.files);
			const folders = directory ? droppedFolders(transfer) : [];
			if (folders.length > 0) {
				// A dropped folder also shows up in `files` as an unreadable entry with its name.
				const names = new Set(folders.map((folder) => folder.name));
				const loose = files.filter((file) => !names.has(file.name));
				void readFolders(folders).then(
					(inside) => emitFolder([...loose, ...inside]),
					() => setProblem("The browser could not read that folder. Choose the files instead."),
				);
				return;
			}
			if (files.length > 0) emitLoose(files);
		},
		[directory, emitFolder, emitLoose],
	);

	// A file dropped beside the zone would make the browser leave the page and lose the work, so it counts as meant for the tool.
	React.useEffect(() => {
		if (disabled) return;
		const removeZone = addDropzone();
		const isOurs = (event: DragEvent) => holdsFiles(event) && !event.defaultPrevented && countDropzones() === 1;
		const over = (event: DragEvent) => {
			if (!isOurs(event)) return;
			event.preventDefault();
			setDragging(true);
		};
		const leave = (event: DragEvent) => {
			// No related target: the pointer left the window.
			if (!event.relatedTarget) setDragging(false);
		};
		const drop = (event: DragEvent) => {
			setDragging(false);
			if (!isOurs(event) || !event.dataTransfer) return;
			event.preventDefault();
			takeDrop(event.dataTransfer);
		};
		window.addEventListener("dragover", over);
		window.addEventListener("dragleave", leave);
		window.addEventListener("drop", drop);
		return () => {
			removeZone();
			window.removeEventListener("dragover", over);
			window.removeEventListener("dragleave", leave);
			window.removeEventListener("drop", drop);
		};
	}, [disabled, takeDrop]);

	// The result of the previous tool, when the visitor chose to go on with it here.
	const receive = React.useEffectEvent(() => {
		const files = takeOver(pathname ?? "", (file) => matchesAccept(file, accept));
		if (files.length > 0) emit(multiple ? files : files.slice(0, 1));
	});
	React.useEffect(() => {
		// After the tool's own first effects, which often reset its state. A timer also skips React's double start in development.
		const timer = setTimeout(receive, 0);
		return () => clearTimeout(timer);
	}, []);

	React.useEffect(() => {
		if (locked) passwordRef.current?.focus();
	}, [locked]);

	if (locked) {
		return (
			<form
				className={cn(DS.dropzone.base, "cursor-default hover:bg-transparent p-5 md:p-8")}
				onSubmit={(event) => {
					event.preventDefault();
					const password = passwordRef.current?.value ?? "";
					if (password) void openLocks([locked.file, ...locked.rest], locked.ready, password);
				}}
			>
				<div className="mx-auto max-w-md space-y-3 text-left">
					<p className="flex items-start gap-2 font-semibold text-(--color-text-primary)">
						<LockKeyhole aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
						<span className="min-w-0 [overflow-wrap:anywhere]">{locked.file.name} has a password</span>
					</p>
					<label htmlFor={passwordId} className="block text-sm text-(--color-text-secondary)">
						Type it to open the file here. The password stays on your device.
					</label>
					<Input id={passwordId} ref={passwordRef} type="password" autoComplete="off" spellCheck={false} aria-invalid={locked.wrong} aria-describedby={locked.wrong ? `${passwordId}-wrong` : undefined} />
					{locked.wrong ? (
						<p id={`${passwordId}-wrong`} role="alert" className="text-sm font-medium text-(--color-text-error)">
							That password does not open the file. Check capital letters and try again.
						</p>
					) : null}
					<div className="flex flex-wrap gap-2">
						<Button type="submit" disabled={opening}>
							{opening ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : null}
							{opening ? "Opening..." : "Open file"}
						</Button>
						<Button
							type="button"
							variant="ghost"
							onClick={() => {
								turn.current++;
								const { ready, rest } = locked;
								setLocked(null);
								setOpening(false);
								if (ready.length + rest.length > 0) void openLocks(rest, ready);
							}}
						>
							{locked.ready.length + locked.rest.length > 0 ? "Leave this file out" : "Choose another file"}
						</Button>
					</div>
				</div>
			</form>
		);
	}

	const heading = opening ? "Opening the file..." : isSmall ? compactTitle(title, titleAtChoice, multiple) : title;
	const shownTitle = touch ? touchTitle(heading) : heading;
	const shownSubtitle = touch ? touchSubtitle(subtitle) : subtitle;
	const label = `${shownTitle}${shownSubtitle ? `. ${shownSubtitle}` : ""}`;

	return (
		<>
		<div
			role="button"
			tabIndex={disabled ? -1 : 0}
			aria-label={label}
			aria-disabled={disabled}
			onClick={openPicker}
			onKeyDown={handleKeyDown}
			onDragOver={(event) => {
				event.preventDefault();
				if (!disabled) setDragging(true);
			}}
			onDragLeave={() => setDragging(false)}
			onDrop={(event) => {
				event.preventDefault();
				setDragging(false);
				if (disabled) return;
				takeDrop(event.dataTransfer);
			}}
			className={cn(
				DS.dropzone.base,
				className,
				isSmall && DS.dropzone.compact,
				dragging && DS.dropzone.active,
				(disabled || opening) && "opacity-60 pointer-events-none",
			)}
		>
			<input
				type="file"
				ref={inputRef}
				aria-label={label}
				title={label}
				onChange={(event) => {
					const files = Array.from(event.target.files ?? []);
					if (files.length > 0) emit(files);
					// Allow re-selecting the same file twice in a row.
					event.target.value = "";
				}}
				accept={accept}
				multiple={multiple}
				className="hidden"
				tabIndex={-1}
			/>
			<div className={cn(DS.dropzone.iconChip, isSmall && "mx-0 p-2")}>
				{opening ? (
					<Loader2 aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />
				) : isSmall ? (
					<Upload aria-hidden="true" className="h-5 w-5" />
				) : (
					(icon ?? <Upload aria-hidden="true" className="h-7 w-7 text-(--color-text-primary)" />)
				)}
			</div>
			<div className={cn("min-w-0 [overflow-wrap:anywhere]", !isSmall && "space-y-1.5")}>
				<p className={cn(DS.dropzone.title, isSmall && "text-sm sm:text-base")}>{dragging ? "Drop to add" : shownTitle}</p>
				{shownSubtitle && !isSmall ? <p className={DS.dropzone.subtitle}>{shownSubtitle}</p> : null}
				{enablePaste && !disabled && !touch && !isSmall && (
					<p className="inline-flex items-center gap-1 pt-1 text-xs text-(--color-text-secondary)">
						<ClipboardPaste aria-hidden="true" className="h-3 w-3" />
						<span>You can also paste it (Ctrl+V or ⌘V)</span>
					</p>
				)}
			</div>
		</div>
		{directory && canPickFolder ? (
			<div className="mt-3 flex justify-center">
				<input
					type="file"
					ref={folderRef}
					aria-label="Choose a folder"
					onChange={(event) => {
						const files = Array.from(event.target.files ?? []);
						if (files.length > 0) emitFolder(files);
						event.target.value = "";
					}}
					multiple
					{...{ webkitdirectory: "" }}
					className="hidden"
					tabIndex={-1}
				/>
				<Button type="button" variant="outline" disabled={disabled} onClick={() => folderRef.current?.click()}>
					<FolderOpen aria-hidden="true" className="h-4 w-4" />
					Choose a folder
				</Button>
			</div>
		) : null}
		{problem ? (
			<p role="alert" className="mt-2 text-center text-sm font-medium text-(--color-text-error)">
				{problem}
			</p>
		) : null}
		{/* Outside the role="button" box, whose aria-label would mask it. */}
		<VisuallyHidden role="status" aria-live="polite">
			{announcement}
		</VisuallyHidden>
		</>
	);
}
