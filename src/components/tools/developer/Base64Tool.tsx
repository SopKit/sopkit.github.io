"use client";

import { ArrowLeftRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ToolDropzone, ToolField, ToolModeTabs, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { decodeBase64, encodeBase64, hexDump, type DecodedBase64 } from "@/lib/dev/base64";
import { CopyButton, ErrorNote, NoteList, PRE_CLASS, ResultHeader, SaveButton, SelectField, SwitchRow } from "./dev-ui";

type Mode = "encode" | "decode";
type LineLength = "0" | "64" | "76";

const MAX_FILE = 50 * 1024 * 1024;
/** A longer result is copied and saved in full but only partly shown, so the page stays quick. */
const SHOWN = 100_000;
const IMAGE = /^image\/(?:png|jpeg|gif|webp)$/;

const SAMPLES: Record<Mode, string> = {
	encode: "Grüße from SopKit 👋",
	decode: "R3LDvMOfZSBmcm9tIFNvcEtpdCDwn5GL",
};

const size = (bytes: number) => (bytes < 1024 ? `${bytes} byte${bytes === 1 ? "" : "s"}` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(2)} MB`);

export default function Base64Tool({ initialMode = "encode" }: { initialMode?: Mode }) {
	const [mode, setMode] = useState<Mode>(initialMode);
	const [text, setText] = useState(SAMPLES[initialMode]);
	const [file, setFile] = useState<{ name: string; type: string; bytes: Uint8Array } | null>(null);
	const [fileError, setFileError] = useState("");
	const [urlSafe, setUrlSafe] = useState(false);
	const [dataUrl, setDataUrl] = useState(false);
	const [lineLength, setLineLength] = useState<LineLength>("0");

	// /base64-tool/#decode opens the decoder, so other pages can link straight to it.
	useEffect(() => {
		const open = () => {
			if (window.location.hash !== "#decode") return;
			setMode("decode");
			setFile(null);
			setText((current) => (current === SAMPLES.encode ? SAMPLES.decode : current));
		};
		open();
		window.addEventListener("hashchange", open);
		return () => window.removeEventListener("hashchange", open);
	}, []);

	const encoded = useMemo(() => {
		if (mode !== "encode") return "";
		const bytes = file ? file.bytes : new TextEncoder().encode(text);
		if (dataUrl) return `data:${file ? file.type : "text/plain;charset=utf-8"};base64,${encodeBase64(bytes)}`;
		return encodeBase64(bytes, { urlSafe, lineLength: urlSafe ? 0 : Number(lineLength) });
	}, [mode, file, text, urlSafe, dataUrl, lineLength]);

	const decoded = useMemo<{ result?: DecodedBase64; error?: string }>(() => {
		if (mode !== "decode" || !text.trim()) return {};
		try {
			return { result: decodeBase64(text) };
		} catch (error) {
			return { error: (error as Error).message };
		}
	}, [mode, text]);

	const picture = useMemo(() => {
		const { result } = decoded;
		return result?.mime && IMAGE.test(result.mime) && result.bytes.length < 5_000_000 ? `data:${result.mime};base64,${encodeBase64(result.bytes)}` : null;
	}, [decoded]);

	const change = (next: Mode) => {
		if (next === mode) return;
		// Carry the result over, so switching direction is a round trip.
		const carried = next === "decode" ? encoded : (decoded.result?.text ?? "");
		setFile(null);
		setFileError("");
		setText(file || carried.length > 1_000_000 ? "" : carried || SAMPLES[next]);
		setMode(next);
	};

	const openFile = async (files: File[]) => {
		const [picked] = files;
		if (!picked) return;
		setFileError("");
		if (picked.size > MAX_FILE) {
			setFileError(`${picked.name} is ${size(picked.size)}. This page handles files up to 50 MB.`);
			return;
		}
		try {
			if (mode === "decode") {
				setText(await picked.text());
				return;
			}
			setFile({ name: picked.name, type: picked.type || "application/octet-stream", bytes: new Uint8Array(await picked.arrayBuffer()) });
		} catch {
			setFileError(`${picked.name} could not be read. It may have been moved or deleted; choose it again.`);
		}
	};

	const result = decoded.result;
	const inputBytes = file ? file.bytes.length : new TextEncoder().encode(text).length;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Direction"
				value={mode}
				onChange={(value) => change(value as Mode)}
				tabs={[
					{ value: "encode", label: "Encode to Base64" },
					{ value: "decode", label: "Decode Base64" },
				]}
			/>

			<ToolPanel>
				{file ? (
					<div className="flex flex-wrap items-center justify-between gap-3 text-sm">
						<p className="min-w-0 break-all">
							<span className="font-semibold">{file.name}</span> <span className="text-(--color-text-secondary)">({size(file.bytes.length)}, {file.type})</span>
						</p>
						<Button type="button" size="sm" variant="outline" onClick={() => setFile(null)}>
							Remove file
						</Button>
					</div>
				) : (
					<ToolField
						label={mode === "encode" ? "Text to encode" : "Base64 to decode"}
						hint={mode === "encode" ? `${size(inputBytes)} as UTF-8` : "Standard, URL-safe, with or without padding, wrapped lines and data: URLs all work."}
					>
						<Textarea value={text} onChange={(event) => setText(event.target.value)} rows={6} spellCheck={false} className="min-h-36 font-mono text-sm" />
					</ToolField>
				)}
				<ToolDropzone
					title={mode === "encode" ? "Or encode a file" : "Or open a text file that holds Base64"}
					subtitle={mode === "encode" ? "Any type, up to 50 MB" : "Such as .txt, .b64 or .pem"}
					// Copies from Word or Excel carry a picture next to the text, which must not replace the text.
					enablePaste={false}
					onFiles={openFile}
					className="p-5 md:p-6"
				/>
				{fileError && <ErrorNote>{fileError}</ErrorNote>}
				{mode === "encode" && (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<SwitchRow
							id="base64-url-safe"
							label="URL-safe"
							hint="- and _ instead of + and /, no = at the end"
							checked={urlSafe}
							onChange={(value) => {
								setUrlSafe(value);
								if (value) setDataUrl(false);
							}}
						/>
						<SwitchRow
							id="base64-data-url"
							label="Data URL"
							hint="Adds data:…;base64, for use in HTML or CSS"
							checked={dataUrl}
							onChange={(value) => {
								setDataUrl(value);
								if (value) setUrlSafe(false);
							}}
						/>
						{!urlSafe && !dataUrl && (
							<SelectField<LineLength>
								label="Line breaks"
								value={lineLength}
								onChange={setLineLength}
								options={[
									{ value: "0", label: "None, one long line" },
									{ value: "76", label: "Every 76 characters (email, MIME)" },
									{ value: "64", label: "Every 64 characters (PEM)" },
								]}
							/>
						)}
					</div>
				)}
			</ToolPanel>

			{mode === "encode" ? (
				<ToolPanel>
					<ResultHeader title={`Base64, ${encoded.length.toLocaleString("en-US")} characters`}>
						<CopyButton text={encoded} label="Copy" ariaLabel="Copy the Base64" />
						<SaveButton content={encoded} name={file ? `${file.name}.b64.txt` : "base64.txt"} disabled={!encoded} />
					</ResultHeader>
					<pre tabIndex={0} aria-label="Base64 result" aria-live={file ? "off" : "polite"} className={`${PRE_CLASS} max-h-80 min-h-14 break-all`}>
						{encoded ? encoded.slice(0, SHOWN) : "Type something above."}
					</pre>
					{encoded.length > SHOWN && <NoteList notes={[`Only the first ${SHOWN.toLocaleString("en-US")} characters are shown. Copy and Download use all of it.`]} />}
				</ToolPanel>
			) : (
				<ToolPanel>
					{decoded.error ? (
						<ErrorNote>{decoded.error}</ErrorNote>
					) : result ? (
						<>
							<ResultHeader title={result.text === null ? `File, ${size(result.bytes.length)}` : `Text, ${size(result.bytes.length)}`}>
								{result.text !== null && <CopyButton text={result.text} label="Copy" ariaLabel="Copy the decoded text" />}
								<SaveButton content={result.bytes as BlobPart} name={`decoded.${result.extension}`} type={result.mime ?? "application/octet-stream"} label={`Download .${result.extension}`} />
							</ResultHeader>
							{result.text !== null ? (
								<pre tabIndex={0} aria-label="Decoded text" aria-live="polite" className={`${PRE_CLASS} max-h-80 min-h-14`}>
									{result.text.slice(0, SHOWN)}
								</pre>
							) : (
								<>
									<p className="text-sm" aria-live="polite">
										{result.mime ? `This is a ${result.extension.toUpperCase()} file.` : "These bytes are not UTF-8 text."} The start of it in hexadecimal:
									</p>
									{/* A data URL is needed here; next/image cannot optimise it. */}
									{picture && <img src={picture} alt="Decoded file" className="max-h-64 max-w-full rounded-(--radius-container) border border-(--color-border)" />}
									<pre tabIndex={0} aria-label="First bytes" className={`${PRE_CLASS} max-h-64 whitespace-pre`}>
										{hexDump(result.bytes, 8)}
									</pre>
								</>
							)}
							{result.text !== null && result.text.length > SHOWN && <NoteList notes={["Only the start is shown. Copy and Download use all of it."]} />}
							<NoteList notes={result.notes} />
							{result.text !== null && (
								<Button type="button" size="sm" variant="ghost" onClick={() => change("encode")}>
									<ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
									Edit this text and encode it again
								</Button>
							)}
						</>
					) : (
						<p className="text-sm text-(--color-text-secondary)">Paste Base64 above to see what it holds.</p>
					)}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
