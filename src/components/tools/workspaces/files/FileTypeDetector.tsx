"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, CircleHelp, Copy, Hash, Trash2 } from "lucide-react";
import { ToolDropzone, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { count, SaveTable } from "@/components/tools/workspaces/csv/parts";
import { Button } from "@/components/ui/button";
import { type FileFinding, identifyFile, sha256 } from "@/lib/files/file-type";
import { dump } from "@/lib/files/hex";
import { pathOf, plainSize } from "@/lib/files/same-content";

interface Item {
	id: number;
	file: File;
	finding: FileFinding | null;
	error: string;
}

const CSV = { delimiter: ",", newline: "\r\n", bom: true } as const;
const VERDICTS: Record<FileFinding["verdict"], string> = { match: "Name fits", mismatch: "Name does not fit", "no-ending": "No ending", "other-ending": "Unknown ending", unknown: "Not recognised", empty: "Empty" };

function Checksum({ file }: { file: File }) {
	const [state, setState] = useState<{ value: string; note: string; busy: boolean }>({ value: "", note: "", busy: false });
	const job = useRef<AbortController | null>(null);
	useEffect(() => () => job.current?.abort(), []);
	const run = async () => {
		setState({ value: "", note: "", busy: true });
		const { signal } = (job.current = new AbortController());
		const next = await sha256(file, signal).then(
			(value) => ({ value, note: "", busy: false }),
			() => ({ value: "", note: "The checksum could not be made. The file may have been moved, changed or deleted after you chose it.", busy: false }),
		);
		if (!signal.aborted) setState(next);
	};
	return state.value ? (
		<div className="space-y-2">
			<p className="break-all font-mono text-xs">{state.value}</p>
			<Button type="button" variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(state.value).then(() => setState((old) => ({ ...old, note: "Copied" })), () => setState((old) => ({ ...old, note: "The browser did not allow copying." })))}>
				<Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy SHA-256
			</Button>
			<span role="status" className="ml-2 text-xs text-(--color-text-secondary)">{state.note}</span>
		</div>
	) : (
		<div className="space-y-1">
			<Button type="button" variant="outline" size="sm" disabled={state.busy} onClick={() => void run()}>
				<Hash className="h-3.5 w-3.5" aria-hidden="true" /> {state.busy ? "Reading the file..." : "Calculate SHA-256"}
			</Button>
			{state.note && <p role="alert" className="text-xs text-(--color-text-error)">{state.note}</p>}
		</div>
	);
}

export default function FileTypeDetector() {
	const [items, setItems] = useState<Item[]>([]);
	const nextId = useRef(1);
	const alive = useRef(true);
	useEffect(() => {
		alive.current = true;
		return () => {
			alive.current = false;
		};
	}, []);

	const add = async (files: File[]) => {
		const fresh = files.map((file) => ({ id: nextId.current++, file, finding: null, error: "" }) as Item);
		setItems((old) => [...fresh, ...old]);
		for (const { id, file } of fresh) {
			const result = await identifyFile(file).then(
				(finding) => ({ finding, error: "" }),
				() => ({ finding: null, error: "This file could not be read. It may have been moved or deleted." }),
			);
			if (!alive.current) return;
			setItems((old) => old.map((item) => (item.id === id ? { ...item, ...result } : item)));
		}
	};

	const wrong = items.filter(({ finding }) => finding?.verdict === "mismatch").length;
	const waiting = items.some(({ finding, error }) => !finding && !error);
	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="Files to check" />
				<ToolDropzone title="Drop files here or click to choose" subtitle="Any type and any number. The content decides, not the name." directory onFiles={(files) => void add(files)} />
			</ToolPanel>
			{items.length > 0 && (
				<ToolPanel>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<ToolSectionTitle title="Results" />
						<Button type="button" variant="ghost" size="sm" onClick={() => setItems([])}>
							<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear list
						</Button>
					</div>
					<p role="status" className="text-sm">
						{waiting ? "Reading files…" : `${count(items.length, "file")} checked. ${wrong ? `${count(wrong, "name")} ${wrong === 1 ? "does" : "do"} not fit the content.` : "No name contradicts its content."}`}
					</p>
					<ul className="space-y-3">
						{items.map(({ id, file, finding, error }) => {
							const good = finding?.verdict === "match";
							const bad = finding?.verdict === "mismatch" || Boolean(error);
							const Icon = good ? Check : bad ? AlertTriangle : CircleHelp;
							return (
								<li key={id} className="space-y-2 rounded-(--radius-container) border border-(--color-border) p-3 text-sm sm:p-4">
									<div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
										<span className="min-w-0 break-all font-medium">{pathOf(file)}</span>
										<span className="text-xs text-(--color-text-secondary)">{plainSize(file.size)}</span>
									</div>
									{finding && (
										<>
											<p className="text-base font-semibold">{finding.kind?.label ?? (finding.verdict === "empty" ? "Empty file" : "Unknown type")}</p>
											<p className={`flex items-start gap-2 ${bad ? "text-(--color-text-error)" : "text-(--color-text-primary)"}`}>
												<Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
												<span>
													<strong>{VERDICTS[finding.verdict]}.</strong> {finding.message}
												</span>
											</p>
											<details open={items.length === 1}>
												<summary className="cursor-pointer text-(--color-text-secondary)">Details and first bytes</summary>
												<div className="mt-3 space-y-3">
													<dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
														{[
															["MIME type", finding.kind?.mime ?? "unknown"],
															["Usual endings", finding.kind ? finding.kind.endings.map((ending) => `.${ending}`).join(" ") : "unknown"],
															["Exact size", `${file.size.toLocaleString("en-US")} bytes`],
															["Last changed", new Date(file.lastModified).toLocaleString()],
															["What the browser assumes from the name", file.type || "nothing"],
														].map(([label, value]) => (
															<div key={label}>
																<dt className="text-xs text-(--color-text-secondary)">{label}</dt>
																<dd className="break-words">{value}</dd>
															</div>
														))}
													</dl>
													{finding.head.length > 0 && (
														<pre tabIndex={0} aria-label="First bytes in hexadecimal" className="overflow-x-auto rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-3 font-mono text-xs leading-relaxed">
															{dump(finding.head, 0)}
														</pre>
													)}
													<Checksum file={file} />
												</div>
											</details>
										</>
									)}
									{error && <p role="alert" className="text-(--color-text-error)">{error}</p>}
								</li>
							);
						})}
					</ul>
					{items.length > 1 && !waiting && (
						<SaveTable
							rows={() => [["File", "Type", "MIME type", "Usual ending", "Name check", "Bytes"], ...items.map(({ file, finding }) => [pathOf(file), finding?.kind?.label ?? "", finding?.kind?.mime ?? "", finding?.kind ? `.${finding.kind.endings[0]}` : "", finding ? VERDICTS[finding.verdict] : "", String(file.size)])]}
							style={CSV}
							name="file-types"
						/>
					)}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
