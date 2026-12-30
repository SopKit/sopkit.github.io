"use client";

import { Check } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ToolDropzone, ToolField, ToolFileBar, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { allDigests, FILE_LIMIT, matchingDigest, type Digest } from "@/lib/security/digests";

type Mode = "text" | "file";

const NOTES: Record<string, string> = {
	MD5: "Broken. Only for matching old checksums.",
	"SHA-1": "Broken for signatures. Git still uses it.",
	"SHA-256": "The usual choice.",
};

const sizeOf = (bytes: number) => (bytes < 1024 ? `${bytes} bytes` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB`);

export default function HashGeneratorTool() {
	const [mode, setMode] = useState<Mode>("text");
	const [text, setText] = useState("SopKit");
	const [file, setFile] = useState<File | null>(null);
	const [key, setKey] = useState("");
	const [expected, setExpected] = useState("");
	const [digests, setDigests] = useState<Digest[]>([]);
	const [error, setError] = useState("");
	const [isBusy, setIsBusy] = useState(false);

	const bytes = useMemo(() => new TextEncoder().encode(text), [text]);
	const source: Blob | null = useMemo(() => (mode === "text" ? new Blob([bytes]) : file), [mode, bytes, file]);

	useEffect(() => {
		setError("");
		if (!source) {
			setDigests([]);
			return;
		}
		if (source.size > FILE_LIMIT) {
			setDigests([]);
			setError(`This file is larger than ${sizeOf(FILE_LIMIT)}. The File Checksum tool reads files of any size.`);
			return;
		}
		const job = new AbortController();
		setIsBusy(true);
		allDigests(source, key, job.signal)
			.then(
				(result) => !job.signal.aborted && setDigests(result),
				() => {
					if (job.signal.aborted) return;
					setDigests([]);
					setError(mode === "file" ? "This file could not be read. Choose it again." : "This browser could not calculate the hashes. Update it, or open the page over https.");
				},
			)
			.finally(() => !job.signal.aborted && setIsBusy(false));
		return () => job.abort();
	}, [source, key, mode]);

	const match = matchingDigest(expected, digests);

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to hash"
				value={mode}
				onChange={(value) => setMode(value as Mode)}
				tabs={[
					{ value: "text", label: "Text" },
					{ value: "file", label: "File" },
				]}
			/>
			<ToolPanel>
				{mode === "text" ? (
					<div className="space-y-2">
						<Label htmlFor="hash-text">Text</Label>
						<Textarea id="hash-text" rows={5} value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} className="font-mono text-sm" />
						<p className="text-xs text-(--color-text-secondary)">
							{bytes.length.toLocaleString("en-US")} {bytes.length === 1 ? "byte" : "bytes"} as UTF-8{text.endsWith("\n") ? ", with a line break at the end" : ""}.
						</p>
					</div>
				) : (
					<>
						<ToolDropzone title="Drop a file or click to browse" subtitle={`Any type, up to ${sizeOf(FILE_LIMIT)}`} onFiles={([chosen]) => chosen && setFile(chosen)} enablePaste={false} />
						{file && (
							<ToolFileBar>
								<span className="[overflow-wrap:anywhere]">{file.name}</span>
								<span>{sizeOf(file.size)}</span>
							</ToolFileBar>
						)}
					</>
				)}
				<div className="grid gap-4 sm:grid-cols-2">
					<ToolField
						label="HMAC key (optional)"
						fieldId="hash-key"
						value={key}
						onChange={(event) => setKey(event.target.value)}
						autoComplete="off"
						spellCheck={false}
						hint="Leave empty for a plain hash."
					/>
					<ToolField
						label="Compare with (optional)"
						fieldId="hash-expected"
						value={expected}
						onChange={(event) => setExpected(event.target.value)}
						autoComplete="off"
						spellCheck={false}
						hint="Paste a hash to see whether one below is the same."
					/>
				</div>
				{error && <ErrorText>{error}</ErrorText>}
				<div role="status">
					{expected.trim() && digests.length > 0 && !isBusy && (
						<p className={`text-sm font-medium ${match ? "text-(--color-text-success)" : "text-(--color-text-error)"}`}>
							{match ? `Same as the ${match} result.` : "Not the same as any result below."}
						</p>
					)}
				</div>
			</ToolPanel>
			{digests.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle title={key ? "HMAC results" : "Hashes"} description={isBusy ? "Calculating…" : undefined} />
					<ul className="divide-y divide-(--color-border)">
						{digests.map(({ name, hex }) => (
							<li key={name} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
								<div className="min-w-0">
									<p className="flex flex-wrap items-center gap-x-2 text-sm font-medium">
										{name}
										{match === name && <Check className="h-4 w-4 text-(--color-text-success)" aria-label="Same as the pasted hash" />}
										{NOTES[name] && !key && <span className="text-xs font-normal text-(--color-text-secondary)">{NOTES[name]}</span>}
									</p>
									<p className="mt-1 font-mono text-sm break-all">{hex}</p>
								</div>
								<CopyButton text={hex} what={name} />
							</li>
						))}
					</ul>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
