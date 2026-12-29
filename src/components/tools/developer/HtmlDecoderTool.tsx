"use client";

import { RotateCw } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { decodeEntities } from "@/lib/dev/html-entities";
import { CopyButton, ErrorNote, NoteList, PRE_CLASS, ResultHeader, SaveButton, SwitchRow } from "./dev-ui";

const SAMPLE = "Fish &amp;amp; chips &mdash; &pound;8.50 &#8211; caf&eacute; &#x1F41F; &copy The Old Pier";

let holder: HTMLTextAreaElement | undefined;
/** The browser's own parser knows every name. A textarea never runs scripts or loads images. */
function parseHtml(reference: string) {
	holder ??= document.createElement("textarea");
	holder.innerHTML = reference;
	return holder.value;
}
const never = () => () => {};

const code = (value: string) =>
	Array.from(value)
		.map((char) => `U+${(char.codePointAt(0) as number).toString(16).toUpperCase().padStart(4, "0")}`)
		.join(" ");

export default function HtmlDecoderTool() {
	const [text, setText] = useState(SAMPLE);
	const [requireSemicolon, setRequireSemicolon] = useState(false);
	// The server renders with the built-in names; the browser then takes over with its full list.
	const inBrowser = useSyncExternalStore(never, () => true, () => false);

	const { output, references, unknown, remaining } = useMemo(
		() => decodeEntities(text, { requireSemicolon, parseHtml: inBrowser ? parseHtml : undefined }),
		[text, requireSemicolon, inBrowser],
	);
	const total = references.reduce((sum, item) => sum + item.count, 0);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Text with HTML entities">
					<Textarea value={text} onChange={(event) => setText(event.target.value)} rows={6} spellCheck={false} className="min-h-36 font-mono text-sm" />
				</ToolField>
				<SwitchRow id="html-semicolon" label="Only decode entities that end in a semicolon" hint={"Turn on for link addresses, where &copy in ?a=1&copy=2 is not a © sign"} checked={requireSemicolon} onChange={setRequireSemicolon} />
			</ToolPanel>

			<ToolPanel>
				<ResultHeader title={`Decoded, ${total.toLocaleString("en-US")} entit${total === 1 ? "y" : "ies"}`}>
					<CopyButton text={output} ariaLabel="Copy the decoded text" />
					<SaveButton content={output} name="decoded.txt" disabled={!output} />
				</ResultHeader>
				<pre tabIndex={0} aria-label="Decoded text" aria-live="polite" className={`${PRE_CLASS} max-h-80 min-h-20`}>
					{output || "Paste something above."}
				</pre>
				{remaining > 0 && (
					<div className="flex flex-wrap items-center justify-between gap-3 rounded-(--radius-container) border border-(--color-border) px-4 py-3">
						<p className="min-w-0 flex-1 basis-60 text-sm">
							The result still holds {remaining} entit{remaining === 1 ? "y" : "ies"}. This text was probably encoded twice.
						</p>
						<Button type="button" size="sm" variant="outline" onClick={() => setText(output)}>
							<RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
							Decode the result again
						</Button>
					</div>
				)}
				{inBrowser && unknown.length > 0 && <ErrorNote>Not a known entity, left as it was: {unknown.slice(0, 12).join(" ")}</ErrorNote>}
				{/<[a-z!/]/i.test(output) && <NoteList notes={["The result contains HTML tags. They are shown as text here and are not run."]} />}
			</ToolPanel>

			{references.length > 0 && (
				<ToolPanel>
					<ResultHeader title="What was decoded" />
					<div tabIndex={0} role="region" aria-label="Decoded entities" className="max-h-96 overflow-auto rounded-(--radius-container) border border-(--color-border)">
						<table className="w-full text-left text-sm">
							<thead className="sticky top-0 bg-(--color-background-muted) text-xs text-(--color-text-secondary)">
								<tr>
									<th scope="col" className="px-3 py-2 font-medium">Entity</th>
									<th scope="col" className="px-3 py-2 font-medium">Character</th>
									<th scope="col" className="px-3 py-2 font-medium">Times</th>
								</tr>
							</thead>
							<tbody>
								{references.slice(0, 200).map(({ reference, result, count, note }) => (
									<tr key={reference} className="border-t border-(--color-border) align-top">
										<td className="min-w-24 px-3 py-2 font-mono text-xs break-all">{reference}</td>
										<td className="px-3 py-2">
											<span className="text-base">{result.trim() ? result : "(space)"}</span> <span className="font-mono text-xs text-(--color-text-secondary)">{code(result)}</span>
											{note && <span className="block text-xs text-(--color-text-secondary)">{note}</span>}
										</td>
										<td className="px-3 py-2 tabular-nums">{count}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
