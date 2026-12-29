"use client";

import { useMemo, useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Textarea } from "@/components/ui/textarea";
import { encodeEntities, HTML4_ENTITIES, type EncodeScope, type EntityFormat } from "@/lib/dev/html-entities";
import { CopyButton, NoteList, PRE_CLASS, ResultHeader, SaveButton, SelectField, SwitchRow } from "./dev-ui";

const SAMPLE = `<a href="/café?a=1&b=2">Tom & Zoë's</a>`;

export default function HtmlEncoderTool() {
	const [text, setText] = useState(SAMPLE);
	const [scope, setScope] = useState<EncodeScope>("markup");
	const [format, setFormat] = useState<EntityFormat>("named");
	const [keepExisting, setKeepExisting] = useState(false);
	const [find, setFind] = useState("");

	const { output, replaced } = useMemo(() => encodeEntities(text, { scope, format, keepExisting }), [text, scope, format, keepExisting]);
	const alreadyEncoded = !keepExisting && /&(?:amp|lt|gt|quot|nbsp|#\d+|#x[\da-f]+);/i.test(text);

	const entities = useMemo(() => {
		const query = find.trim();
		if (!query) return HTML4_ENTITIES;
		const bare = query.replace(/^&|;$/g, "").toLowerCase();
		return HTML4_ENTITIES.filter(({ name, char, code }) => char === query || name.toLowerCase().includes(bare) || String(code) === bare.replace(/^#/, ""));
	}, [find]);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolField label="Text or HTML to encode">
							<Textarea value={text} onChange={(event) => setText(event.target.value)} rows={7} spellCheck={false} className="min-h-40 font-mono text-sm" />
						</ToolField>
						{alreadyEncoded && <NoteList notes={["This text already holds entities, so their & is encoded again. Turn on “Keep existing entities” if you do not want that."]} />}
					</ToolPanel>
					<ToolPanel>
						<ResultHeader title={`Encoded, ${replaced.toLocaleString("en-US")} character${replaced === 1 ? "" : "s"} replaced`}>
							<CopyButton text={output} ariaLabel="Copy the encoded text" />
							<SaveButton content={output} name="encoded.txt" disabled={!output} />
						</ResultHeader>
						<pre tabIndex={0} aria-label="Encoded text" aria-live="polite" className={`${PRE_CLASS} max-h-80 min-h-24`}>
							{output || "Type something above."}
						</pre>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<SelectField<EncodeScope>
							label="Characters to encode"
							value={scope}
							onChange={setScope}
							options={[
								{ value: "markup", label: "Only & < > \" '" },
								{ value: "non-ascii", label: "Those plus é, €, 👋 and other non-ASCII" },
								{ value: "everything", label: "Every character" },
							]}
							hint={scope === "markup" ? "Enough for any UTF-8 page." : scope === "non-ascii" ? "For files or systems that only keep ASCII." : "Hides text from simple scrapers, nothing more."}
						/>
						<SelectField<EntityFormat>
							label="Entity style"
							value={format}
							onChange={setFormat}
							options={[
								{ value: "named", label: "Names where HTML 4 has one (&eacute;)" },
								{ value: "decimal", label: "Decimal numbers (&#233;)" },
								{ value: "hex", label: "Hexadecimal numbers (&#xE9;)" },
							]}
						/>
						<SwitchRow id="html-keep-existing" label="Keep existing entities" hint={"Leaves &amp; and &#39; as they are"} checked={keepExisting} onChange={setKeepExisting} />
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<ToolPanel>
				<ResultHeader title={`Entity list, ${entities.length} of ${HTML4_ENTITIES.length}`} />
				<ToolField label="Find a character, name or number" value={find} onChange={(event) => setFind(event.target.value)} placeholder="copy, €, 8212" />
				<div tabIndex={0} role="region" aria-label="Entity list" className="max-h-80 overflow-auto rounded-(--radius-container) border border-(--color-border)">
					<table className="w-full text-left text-sm">
						<thead className="sticky top-0 bg-(--color-background-muted) text-xs text-(--color-text-secondary)">
							<tr>
								<th scope="col" className="px-2 py-2 font-medium sm:px-3">Shown</th>
								<th scope="col" className="px-2 py-2 font-medium sm:px-3">Name</th>
								<th scope="col" className="px-2 py-2 font-medium sm:px-3">Number</th>
								<th scope="col" className="px-2 py-2 font-medium sm:px-3">
									<span className="sr-only">Copy</span>
								</th>
							</tr>
						</thead>
						<tbody>
							{entities.map(({ name, char, code }) => (
								<tr key={name} className="border-t border-(--color-border)">
									<td className="px-2 py-1.5 sm:px-3 text-lg">{char.trim() ? char : <span className="text-xs text-(--color-text-secondary)">(space)</span>}</td>
									<td className="px-2 py-1.5 sm:px-3 font-mono text-xs">{`&${name};`}</td>
									<td className="px-2 py-1.5 sm:px-3 font-mono text-xs">{`&#${code};`}</td>
									<td className="px-2 py-1 text-right">
										<CopyButton text={`&${name};`} ariaLabel={`Copy the ${name} entity`} variant="ghost" iconOnly />
									</td>
								</tr>
							))}
						</tbody>
					</table>
					{!entities.length && <p className="p-4 text-sm text-(--color-text-secondary)">No HTML 4 entity matches. Any character can still be written as a number.</p>}
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
