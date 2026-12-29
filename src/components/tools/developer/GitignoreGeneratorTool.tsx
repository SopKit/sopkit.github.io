"use client";

import { useMemo, useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { buildGitignore, IGNORE_TEMPLATES } from "@/lib/dev/gitignore";
import { CopyButton, NoteList, PRE_CLASS, ResultHeader, SaveButton } from "./dev-ui";

const GROUPS = ["Stack", "Editor", "Operating system", "Always useful"] as const;
const START = ["node", "vscode", "macos", "windows", "secrets"].filter((id) => IGNORE_TEMPLATES.some((template) => template.id === id));

export default function GitignoreGeneratorTool() {
	const [chosen, setChosen] = useState<string[]>(START);
	const [extra, setExtra] = useState("");

	const { text, patterns, duplicates } = useMemo(() => buildGitignore(chosen, extra), [chosen, extra]);
	const notes = [
		...(duplicates ? [`${duplicates} pattern${duplicates === 1 ? " was" : "s were"} in more than one section and ${duplicates === 1 ? "is" : "are"} listed once.`] : []),
		...(chosen.includes("dotnet") ? ["The .NET section ignores every folder called bin. If your project keeps scripts in one, add !bin/ under your own patterns."] : []),
	];

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridSide>
					<ToolPanel>
						{GROUPS.map((group) => (
							<div key={group} role="group" aria-label={group}>
								<ToolSectionTitle>{group}</ToolSectionTitle>
								<div className="mt-1 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
									{IGNORE_TEMPLATES.filter((template) => template.group === group).map(({ id, name }) => (
										<span key={id} className="flex min-h-9 items-center gap-2 text-sm">
											<Checkbox id={`ignore-${id}`} aria-label={name} checked={chosen.includes(id)} onCheckedChange={(on) => setChosen((current) => (on ? [...current, id] : current.filter((item) => item !== id)))} />
											<label htmlFor={`ignore-${id}`} className="min-w-0 cursor-pointer">{name}</label>
										</span>
									))}
								</div>
							</div>
						))}
					</ToolPanel>
				</ToolGridSide>
				<ToolGridMain>
					<ToolPanel>
						<ResultHeader title={<span aria-live="polite">{`.gitignore, ${patterns} pattern${patterns === 1 ? "" : "s"}`}</span>}>
							<CopyButton text={text} ariaLabel="Copy the .gitignore" />
							<SaveButton content={text} name="gitignore.txt" disabled={!text} />
						</ResultHeader>
						<pre tabIndex={0} aria-label=".gitignore file" className={`${PRE_CLASS} max-h-[32rem] min-h-40`}>
							{text || "Choose at least one section."}
						</pre>
						<NoteList notes={["Browsers rename files that start with a dot, so the download is gitignore.txt. Save it as .gitignore in the top folder of your repository.", ...notes]} />
					</ToolPanel>
					<ToolPanel>
						<ToolField label="Your own patterns, one per line" hint="Added at the end, so a line such as !keep.log can undo a rule above it.">
							<Textarea value={extra} onChange={(event) => setExtra(event.target.value)} rows={4} spellCheck={false} placeholder={"/uploads/\n!keep.log"} className="min-h-24 font-mono text-sm" />
						</ToolField>
					</ToolPanel>
				</ToolGridMain>
			</ToolGrid>
		</ToolShell>
	);
}
