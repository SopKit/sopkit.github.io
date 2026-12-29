"use client";

import { Check, Copy, FileText } from "lucide-react";
import { useState } from "react";
import {
	ToolDropzone,
	ToolFileBar,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import { imageKind } from "@/lib/image/base64-image";
import { baseName, saveBlob } from "@/lib/image/print-render";

const TOOL_ID = "image-to-base64";
/** Showing megabytes of text freezes a page, so only the start is shown. Copy and Save always use all of it. */
const SHOWN = 1200;

interface Encoded {
	name: string;
	mime: string;
	bytes: number;
	uri: string;
}

const FORMS: { id: string; label: string; make: (uri: string) => string }[] = [
	{ id: "uri", label: "Data URI", make: (uri) => uri },
	{ id: "raw", label: "Base64 only", make: (uri) => uri.slice(uri.indexOf(",") + 1) },
	{ id: "html", label: "HTML img tag", make: (uri) => `<img src="${uri}" alt="">` },
	{ id: "css", label: "CSS background", make: (uri) => `background-image: url("${uri}");` },
];

/** A green tick on a transparent square, so the page shows the four forms before a file is added. */
const SAMPLE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="none" stroke="#16a34a" stroke-width="3" d="m4 12 5 5L20 6"/></svg>';
const SAMPLE: Encoded = { name: "tick.svg (example)", mime: "image/svg+xml", bytes: SAMPLE_SVG.length, uri: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0Ij48cGF0aCBmaWxsPSJub25lIiBzdHJva2U9IiMxNmEzNGEiIHN0cm9rZS13aWR0aD0iMyIgZD0ibTQgMTIgNSA1TDIwIDYiLz48L3N2Zz4=" };

const formatSize = (bytes: number) => (bytes < 1024 ? `${bytes} bytes` : bytes < 1_048_576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1_048_576).toFixed(2)} MB`);

function readAsUri(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(new Error("The browser could not read this file."));
		reader.readAsDataURL(blob);
	});
}

export default function ImageToBase64Tool() {
	const [image, setImage] = useState<Encoded>(SAMPLE);
	const [error, setError] = useState("");
	const [copied, setCopied] = useState("");

	const open = async (file: File) => {
		setError("");
		try {
			const bytes = new Uint8Array(await file.arrayBuffer());
			const kind = imageKind(bytes);
			if (!kind) throw new Error(`${file.name} is not a picture this page knows. Use PNG, JPG, GIF, WebP, AVIF, SVG, ICO or BMP.`);
			// The type comes from the bytes: a wrong file extension would otherwise put a wrong label in the data URI.
			const uri = await readAsUri(new Blob([bytes], { type: kind.mime }));
			setImage({ name: file.name, mime: kind.mime, bytes: bytes.length, uri });
			trackToolAction(TOOL_ID, "complete");
		} catch (reason) {
			setError(reason instanceof Error ? reason.message : String(reason));
		}
	};

	const copy = async (id: string, text: string) => {
		try {
			await navigator.clipboard.writeText(text);
			setCopied(id);
			setTimeout(() => setCopied((old) => (old === id ? "" : old)), 1800);
			trackToolAction(TOOL_ID, "copy");
		} catch {
			setError("The browser blocked the clipboard. Use Save .txt instead.");
		}
	};

	const text = FORMS[1].make(image.uri);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolDropzone
							title="Drop a picture here or click to browse"
							subtitle="PNG, JPG, GIF, WebP, AVIF, SVG, ICO or BMP. The file is encoded byte for byte."
							accept="image/*,.svg,.ico"
							onFiles={([file]) => void open(file)}
						/>
						{error && (
							<div role="alert" className="rounded-(--radius-element) border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
								{error}
							</div>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Picture" />
						<ToolPreviewFrame className="sopkit-checker flex min-h-32 items-center justify-center p-3">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img src={image.uri} alt={image.name} className="max-h-40 max-w-full object-contain" />
						</ToolPreviewFrame>
						<ToolFileBar>
							<span className="min-w-0 truncate text-sm">{image.name}</span>
						</ToolFileBar>
						<div role="status">
						<dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
							<dt className="text-(--color-text-secondary)">Type</dt>
							<dd className="text-right">{image.mime}</dd>
							<dt className="text-(--color-text-secondary)">File</dt>
							<dd className="text-right">{formatSize(image.bytes)}</dd>
							<dt className="text-(--color-text-secondary)">As Base64</dt>
							<dd className="text-right">{`${formatSize(text.length)} (+${Math.round((text.length / image.bytes - 1) * 100)}%)`}</dd>
						</dl>
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			<ToolPanel>
				{FORMS.map(({ id, label, make }) => {
					const full = make(image.uri);
					return (
						<section key={id} aria-label={label} className="space-y-2">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<h2 className="text-sm font-semibold">{label}</h2>
								<div className="flex gap-2">
									<Button type="button" size="sm" variant="outline" aria-label={`Copy ${label}`} onClick={() => void copy(id, full)}>
										{copied === id ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
										{copied === id ? "Copied" : "Copy"}
									</Button>
									<Button type="button" size="sm" variant="outline" aria-label={`Save ${label} as a text file`} onClick={() => saveBlob(new Blob([full], { type: "text/plain" }), `${baseName(image.name)}-${id}.txt`)}>
										<FileText aria-hidden="true" className="h-4 w-4" />
										Save .txt
									</Button>
								</div>
							</div>
							<pre className="max-h-32 overflow-y-auto whitespace-pre-wrap break-all rounded-(--radius-element) border border-(--color-border) bg-(--color-background-muted) p-3 font-mono text-xs">
								{full.slice(0, SHOWN)}
							</pre>
							{full.length > SHOWN && <p className="text-xs text-(--color-text-secondary)">{`First ${SHOWN.toLocaleString("en-US")} of ${full.length.toLocaleString("en-US")} characters shown. Copy takes all of them.`}</p>}
						</section>
					);
				})}
			</ToolPanel>
		</ToolShell>
	);
}
