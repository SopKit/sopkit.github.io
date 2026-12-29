"use client";

import { useMemo, useState } from "react";
import { ToolField, ToolModeTabs, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Textarea } from "@/components/ui/textarea";
import { bytesToText, characterRows, formatByte, parseBytes, textToBase, type ByteBase, type ByteSeparator } from "@/lib/dev/text-bytes";
import { CopyButton, ErrorNote, NoteList, PRE_CLASS, ResultHeader, SaveButton, SelectField } from "./dev-ui";

type Mode = "encode" | "decode";

const BASES: { value: ByteBase; name: string }[] = [
	{ value: 2, name: "Binary" },
	{ value: 16, name: "Hexadecimal" },
	{ value: 8, name: "Octal" },
	{ value: 10, name: "Decimal" },
];
const CODES: Record<ByteBase, string> = {
	2: "01001000 01101001 00100000 11110000 10011111 10010001 10001011",
	16: "48 69 20 F0 9F 91 8B",
	8: "110 151 040 360 237 221 213",
	10: "72 105 32 240 159 145 139",
};
const SHOWN = 20_000;

export default function TextToBinaryTool() {
	const [mode, setMode] = useState<Mode>("encode");
	const [text, setText] = useState("Hi 👋");
	const [code, setCode] = useState(CODES[2]);
	const [base, setBase] = useState<ByteBase>(2);
	// Pasted code keeps its digits when the base changes; only code this page wrote is rewritten.
	const [pasted, setPasted] = useState(false);
	const [separator, setSeparator] = useState<ByteSeparator>("space");

	const encoded = useMemo(() => BASES.map((item) => ({ ...item, text: textToBase(text, item.value, item.value === 10 && separator === "none" ? "space" : separator) })), [text, separator]);
	const byteCount = useMemo(() => new TextEncoder().encode(text).length, [text]);
	const rows = useMemo(() => characterRows(text), [text]);
	const decoded = useMemo(() => {
		if (!code.trim()) return null;
		try {
			const bytes = parseBytes(code, base);
			return { ...bytesToText(bytes), length: bytes.length, error: "" };
		} catch (error) {
			return { text: "", exact: true, length: 0, error: (error as Error).message };
		}
	}, [code, base]);

	const changeMode = (next: Mode) => {
		if (next === mode) return;
		// Carry the text over so a round trip needs no copying.
		if (next === "decode" && text) {
			setCode(textToBase(text, base, "space"));
			setPasted(false);
		}
		if (next === "encode" && decoded?.text) setText(decoded.text);
		setMode(next);
	};
	const changeBase = (value: string) => {
		const next = Number(value) as ByteBase;
		if (!pasted && decoded && !decoded.error) setCode(Array.from(parseBytes(code, base), (byte) => formatByte(byte, next)).join(" "));
		setBase(next);
	};

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Direction"
				value={mode}
				onChange={(value) => changeMode(value as Mode)}
				tabs={[
					{ value: "encode", label: "Text to binary" },
					{ value: "decode", label: "Binary to text" },
				]}
			/>

			{mode === "encode" ? (
				<>
					<ToolPanel>
						<ToolField label="Your text" hint={`${byteCount.toLocaleString("en-US")} byte${byteCount === 1 ? "" : "s"} in UTF-8`}>
							<Textarea value={text} onChange={(event) => setText(event.target.value)} rows={4} className="min-h-28" />
						</ToolField>
						<SelectField<ByteSeparator>
							label="Between bytes"
							value={separator}
							onChange={setSeparator}
							options={[
								{ value: "space", label: "Space" },
								{ value: "none", label: "Nothing" },
								{ value: "comma", label: "Comma" },
								{ value: "newline", label: "New line" },
							]}
						/>
					</ToolPanel>
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
						{encoded.map(({ value, name, text: result }) => (
							<ToolPanel key={value}>
								<ResultHeader title={name}>
									<CopyButton text={result} ariaLabel={`Copy ${name.toLowerCase()}`} />
								</ResultHeader>
								<pre tabIndex={0} aria-label={name} className={`${PRE_CLASS} max-h-56 min-h-14`}>
									{result ? result.slice(0, SHOWN) : "Type some text above."}
								</pre>
								{result.length > SHOWN && <NoteList notes={["Only the start is shown. Copy uses all of it."]} />}
								{value === 10 && separator === "none" && <NoteList notes={["Decimal keeps its spaces, because its numbers differ in length."]} />}
							</ToolPanel>
						))}
					</div>
					{rows.length > 0 && (
						<ToolPanel>
							<ResultHeader title="Character by character" />
							<div tabIndex={0} role="region" aria-label="Character by character" className="max-h-80 overflow-auto rounded-(--radius-container) border border-(--color-border)">
								<table className="w-full text-left text-sm">
									<thead className="sticky top-0 bg-(--color-background-muted) text-xs text-(--color-text-secondary)">
										<tr>
											<th scope="col" className="px-3 py-2 font-medium">Character</th>
											<th scope="col" className="px-3 py-2 font-medium">Bytes</th>
										</tr>
									</thead>
									<tbody>
										{rows.map((row, i) => (
											<tr key={`${row.codePoint}-${i}`} className="border-t border-(--color-border) align-top">
												<td className="px-3 py-2">
													<span className="text-base">{row.char.trim() ? row.char : "(space)"}</span> <span className="block font-mono text-xs text-(--color-text-secondary)">{row.codePoint}</span>
												</td>
												<td className="px-3 py-2 font-mono text-xs leading-relaxed">{row.bytes.map((byte) => formatByte(byte, 2)).join(" ")}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
							{rows.length === 40 && <NoteList notes={["The first 40 characters are listed."]} />}
						</ToolPanel>
					)}
				</>
			) : (
				<>
					<ToolPanel>
						<SelectField label="The code is in" value={String(base)} onChange={changeBase} options={BASES.map(({ value, name }) => ({ value: String(value), label: name }))} />
						<ToolField label="Code to read" hint={base === 10 ? "Separate the numbers with spaces or commas." : "With or without spaces between bytes. 0b, 0x and commas are fine."} error={decoded?.error || undefined}>
							<Textarea value={code} onChange={(event) => { setCode(event.target.value); setPasted(true); }} rows={5} spellCheck={false} className="min-h-32 font-mono text-sm" />
						</ToolField>
					</ToolPanel>
					<ToolPanel>
						<ResultHeader title={decoded && !decoded.error ? `Text, from ${decoded.length.toLocaleString("en-US")} byte${decoded.length === 1 ? "" : "s"}` : "Text"}>
							<CopyButton text={decoded?.text ?? ""} ariaLabel="Copy the text" />
							<SaveButton content={decoded?.text ?? ""} name="decoded.txt" disabled={!decoded?.text} />
						</ResultHeader>
						<pre tabIndex={0} aria-label="Decoded text" aria-live="polite" className={`${PRE_CLASS} max-h-80 min-h-14`}>
							{decoded?.text ? decoded.text.slice(0, SHOWN) : decoded?.error ? "Fix the code above to see the text." : "Paste code above."}
						</pre>
						{decoded && !decoded.exact && <ErrorNote>Some of these bytes are not valid UTF-8, so they show as �. The code may be cut off, in another base, or from an older encoding.</ErrorNote>}
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
