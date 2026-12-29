"use client";

import { type KeyboardEvent, type MouseEvent, useEffect, useMemo, useRef, useState } from "react";
import { Binary, ChevronLeft, ChevronRight, Copy, Download, FileText, Search, X } from "lucide-react";
import { DS, ToolDropzone, ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { count, Pick, Problem, saveBlob, Toggle } from "@/components/tools/workspaces/csv/parts";
import { Button } from "@/components/ui/button";
import { showSize } from "@/lib/files/folder";
import { dump, findInBlob, inspect, parseNeedle, parseOffset, printable, type SearchMode, showOffset } from "@/lib/files/hex";
import { cn } from "@/lib/utils";

/** A complete PNG picture of one red pixel. */
const EXAMPLE = Uint8Array.from(
	"89504e470d0a1a0a0000000d49484452000000010000000108020000009077 53de0000000c49444154789c63f8cfc0000003010100c9fe92ef0000000049454e44ae426082".replace(/\s/g, "").match(/../g),
	(pair) => Number.parseInt(pair, 16),
);

const ROWS = 24;
const DUMP_LIMIT = 20_000_000;

export default function HexViewer() {
	const [file, setFile] = useState<{ name: string; blob: Blob }>(() => ({ name: "red-pixel.png", blob: new Blob([EXAMPLE]) }));
	const [example, setExample] = useState(true);
	const [perRow, setPerRow] = useState("16");
	const [top, setTop] = useState(0);
	const [selected, setSelected] = useState(0);
	const [length, setLength] = useState(1);
	const [bytes, setBytes] = useState<Uint8Array>(EXAMPLE);
	const [byteOrder, setByteOrder] = useState("little");
	const [jump, setJump] = useState("");
	const [needle, setNeedle] = useState("IDAT");
	const [mode, setMode] = useState<SearchMode>("text");
	const [anyCase, setAnyCase] = useState(false);
	const [searching, setSearching] = useState<number | null>(null);
	const [problem, setProblem] = useState("");
	const [message, setMessage] = useState("");
	const turn = useRef(0);

	const { blob } = file;
	const { size } = blob;
	const width = Number(perRow);
	const page = width * ROWS;

	// Sixteen columns do not fit on a phone.
	useEffect(() => {
		if (window.matchMedia("(max-width: 640px)").matches) setPerRow("8");
		return () => {
			turn.current = -1;
		};
	}, []);

	useEffect(() => {
		let stale = false;
		blob.slice(top, top + page + 8).arrayBuffer().then(
			(buffer) => {
				if (!stale) setBytes(new Uint8Array(buffer));
			},
			() => {
				if (!stale) setProblem("The file could not be read. It may have been moved or changed since you chose it.");
			},
		);
		return () => {
			stale = true;
		};
	}, [blob, top, page]);

	/** Moves the selection and turns the page if it leaves the view. */
	const go = (offset: number, span = 1) => {
		const at = Math.max(0, Math.min(size - 1, offset));
		setSelected(at);
		setLength(span);
		setTop((before) => {
			const aligned = Math.floor(before / width) * width;
			if (at >= aligned && at < aligned + page) return aligned;
			return at < aligned && at >= aligned - width ? aligned - width : at >= aligned + page && at < aligned + page + width ? aligned + width : Math.floor(at / width) * width;
		});
	};
	const turnPage = (direction: number) => {
		const next = Math.max(0, Math.min(Math.floor(Math.max(0, size - 1) / width) * width, top + direction * page));
		setTop(next);
		setSelected(next);
		setLength(1);
	};

	const open = (chosen: File) => {
		turn.current++;
		setFile({ name: chosen.name, blob: chosen });
		setExample(false);
		setTop(0);
		setSelected(0);
		setLength(1);
		setSearching(null);
		setProblem("");
		setMessage("");
	};

	const onKeyDown = (event: KeyboardEvent) => {
		const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -width, ArrowDown: width, PageUp: -page, PageDown: page };
		if (event.key in steps) go(selected + steps[event.key]);
		else if (event.key === "Home") go(event.ctrlKey ? 0 : Math.floor(selected / width) * width);
		else if (event.key === "End") go(event.ctrlKey ? size - 1 : Math.floor(selected / width) * width + width - 1);
		else return;
		event.preventDefault();
	};
	const onClick = (event: MouseEvent) => {
		const at = (event.target as HTMLElement).closest<HTMLElement>("[data-at]")?.dataset.at;
		if (at) go(Number(at));
	};

	const search = async () => {
		setProblem("");
		setMessage("");
		let wanted: Uint8Array;
		try {
			wanted = parseNeedle(needle, mode);
		} catch (error) {
			setProblem(error instanceof Error ? error.message : "Check the search field.");
			return;
		}
		const mine = ++turn.current;
		const control = { cancelled: () => turn.current !== mine, progress: (done: number) => turn.current === mine && setSearching(done) };
		setSearching(0);
		try {
			// Continue after the last match, and start again from the top once the end is reached.
			const from = length > 1 || message ? selected + 1 : selected;
			let found = await findInBlob(blob, wanted, from, anyCase && mode !== "hex", control);
			let wrapped = false;
			if (found < 0 && from > 0) {
				found = await findInBlob(blob, wanted, 0, anyCase && mode !== "hex", control);
				wrapped = true;
			}
			if (control.cancelled()) return;
			if (found < 0) setMessage("Not found in this file.");
			else {
				go(found, wanted.length);
				setMessage(`Found at offset ${found.toLocaleString("en-US")} (0x${found.toString(16)})${wrapped ? ", after starting again from the top" : ""}.`);
			}
		} catch {
			if (!control.cancelled()) setProblem("The file could not be read while searching.");
		}
		if (!control.cancelled()) setSearching(null);
	};

	const visible = bytes.subarray(0, Math.min(page, Math.max(0, size - top)));
	const rows = useMemo(() => {
		const list: { offset: number; cells: number[] }[] = [];
		for (let i = 0; i < visible.length; i += width) list.push({ offset: top + i, cells: Array.from(visible.subarray(i, i + width)) });
		return list;
	}, [visible, width, top]);
	const readings = inspect(bytes.subarray(Math.max(0, selected - top), Math.max(0, selected - top) + 8), byteOrder === "little");
	const marked = (offset: number) => offset >= selected && offset < selected + length;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<Binary className="h-4 w-4" aria-hidden="true" />} title="File" />
				<ToolDropzone title={example ? "Choose any file or drop it here" : "Choose another file"} subtitle="Any type and size. Only the part you look at is loaded" onFiles={(files) => open(files[0])} className="p-4 md:p-6" />
				<p className="flex min-w-0 items-center gap-2 text-sm text-(--color-text-primary)" aria-live="polite">
					<FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
					<span className="min-w-0 break-words">{example ? "Example: " : ""}{file.name}, {count(size, "byte")}{size >= 1000 && ` (${showSize(size)})`}</span>
				</p>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Bytes" />
				<form
					className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]"
					onSubmit={(event) => {
						event.preventDefault();
						search();
					}}
				>
					<Pick id="hex-mode" label="Search for" value={mode} onChange={(value) => { setMode(value as SearchMode); setMessage(""); }} options={[["text", "Text (UTF-8)"], ["utf16", "Text (UTF-16, as Windows stores it)"], ["hex", "Hex bytes"]]} />
					<ToolField label={mode === "hex" ? "Bytes to find" : "Text to find"} htmlFor="hex-needle" value={needle} onChange={(event) => { setNeedle(event.target.value); setMessage(""); }} placeholder={mode === "hex" ? "89 50 4E 47" : ""} spellCheck={false} />
					{searching === null ? (
						<Button type="submit" className="w-full sm:w-auto" disabled={size === 0}><Search aria-hidden="true" className="h-4 w-4" /> Find next</Button>
					) : (
						<Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => { turn.current++; setSearching(null); }}><X aria-hidden="true" className="h-4 w-4" /> Stop</Button>
					)}
				</form>
				{mode !== "hex" && <Toggle id="hex-case" label="Ignore upper and lower case (A to Z)" checked={anyCase} onChange={setAnyCase} />}
				<p role="status" className="text-sm text-(--color-text-primary)">{searching !== null ? `Searching… ${Math.round((searching / Math.max(1, size)) * 100)}%` : message}</p>
				{problem && <Problem>{problem}</Problem>}
				<div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2">
					<form
						className="flex items-end gap-2"
						onSubmit={(event) => {
							event.preventDefault();
							const offset = parseOffset(jump);
							if (offset === null) setProblem("Enter an offset such as 4096 or 0x1000.");
							else if (offset >= size) setProblem(`The file ends at offset ${Math.max(0, size - 1).toLocaleString("en-US")} (0x${Math.max(0, size - 1).toString(16)}).`);
							else {
								setProblem("");
								go(offset);
							}
						}}
					>
						<div className="flex-1"><ToolField label="Go to offset" htmlFor="hex-offset" value={jump} onChange={(event) => setJump(event.target.value)} placeholder="4096 or 0x1000" spellCheck={false} /></div>
						<Button type="submit" variant="outline">Go</Button>
					</form>
					<Pick id="hex-width" label="Bytes per row" value={perRow} onChange={(value) => { setPerRow(value); setTop((before) => Math.floor(before / Number(value)) * Number(value)); }} options={[["8", "8"], ["16", "16"], ["32", "32"]]} />
				</div>
				{size === 0 ? (
					<p className="text-sm text-(--color-text-primary)">This file is empty: it holds no bytes at all.</p>
				) : (
					<>
						<div role="application" aria-label="Bytes of the file. Arrow keys move the selection, Page Up and Page Down turn the page." aria-describedby="hex-selection" tabIndex={0} onKeyDown={onKeyDown} onClick={onClick} className={cn("overflow-x-auto border border-(--color-border) p-2 font-mono sm:p-3 text-xs leading-6 text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent)", DS.radius.lg)}>
							{rows.map((row) => (
								<div key={row.offset} className="flex w-max gap-2 sm:gap-4">
									<span className="text-(--color-text-secondary)">{showOffset(row.offset)}</span>
									<span className="flex" style={{ width: `${width * 3}ch` }}>
										{row.cells.map((byte, i) => (
											<span key={i} data-at={row.offset + i} className={cn("w-[3ch] cursor-pointer text-center", byte === 0 && "text-(--color-text-secondary)", marked(row.offset + i) && "bg-(--color-accent) text-(--color-on-accent)")}>{byte.toString(16).padStart(2, "0")}</span>
										))}
									</span>
									<span className="flex">
										{row.cells.map((byte, i) => (
											<span key={i} data-at={row.offset + i} className={cn("w-[1ch] cursor-pointer whitespace-pre", (byte < 32 || byte > 126) && "text-(--color-text-secondary)", marked(row.offset + i) && "bg-(--color-accent) text-(--color-on-accent)")}>{printable(byte)}</span>
										))}
									</span>
								</div>
							))}
						</div>
						<div className="flex flex-wrap items-center gap-3">
							<Button type="button" variant="outline" size="sm" disabled={top === 0} onClick={() => turnPage(-1)}><ChevronLeft aria-hidden="true" className="h-4 w-4" /> Previous</Button>
							<Button type="button" variant="outline" size="sm" disabled={top + page >= size} onClick={() => turnPage(1)}>Next <ChevronRight aria-hidden="true" className="h-4 w-4" /></Button>
							<Button type="button" variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(dump(visible, top, width)).then(() => setMessage("This page was copied as text."), () => setProblem("The browser did not allow copying."))}><Copy aria-hidden="true" className="h-4 w-4" /> Copy page</Button>
							<Button type="button" variant="outline" size="sm" disabled={size > DUMP_LIMIT} title={size > DUMP_LIMIT ? "Only for files up to 20 MB" : undefined} onClick={async () => saveBlob(new Blob([dump(new Uint8Array(await blob.arrayBuffer()), 0, width), "\n"], { type: "text/plain" }), `${file.name}.hex.txt`)}><Download aria-hidden="true" className="h-4 w-4" /> Download dump</Button>
							<span className="text-sm text-(--color-text-secondary)">Bytes {top.toLocaleString("en-US")} to {(top + visible.length - 1).toLocaleString("en-US")} of {size.toLocaleString("en-US")}</span>
						</div>
					</>
				)}
			</ToolPanel>
			{size > 0 && (
				<ToolPanel>
					<ToolSectionTitle title="Inspector" />
					<div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2">
						<p id="hex-selection" aria-live="polite" className="text-sm text-(--color-text-primary)">
							Offset <strong>{selected.toLocaleString("en-US")}</strong> (0x{selected.toString(16)}), byte <strong>0x{(bytes[selected - top] ?? 0).toString(16).padStart(2, "0")}</strong>
						</p>
						<Pick id="hex-order" label="Byte order" value={byteOrder} onChange={setByteOrder} options={[["little", "Little-endian (Windows, Intel, ARM)"], ["big", "Big-endian (network, PNG, Java)"]]} />
					</div>
					<dl className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
						{readings.map((reading) => (
							<div key={reading.label} className="flex justify-between gap-4 border-b border-(--color-border) py-2 text-sm">
								<dt className="shrink-0 text-(--color-text-secondary)">{reading.label}</dt>
								<dd className="min-w-0 break-words text-right font-mono text-(--color-text-primary)">{reading.value}</dd>
							</div>
						))}
					</dl>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
