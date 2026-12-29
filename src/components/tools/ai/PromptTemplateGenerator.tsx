"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CopyButton, ErrorNote, PRE_CLASS, ResultHeader, SaveButton } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { fillTemplate, isLongValue, PROMPT_PRESETS, readableName, templateVariables } from "@/lib/ai/prompt-template";

const STORAGE_KEY = "sopkit-prompt-templates";

interface SavedTemplate {
	name: string;
	template: string;
}

function readSaved(): SavedTemplate[] {
	try {
		const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
		return Array.isArray(saved) ? saved.filter((entry): entry is SavedTemplate => typeof entry?.name === "string" && typeof entry?.template === "string") : [];
	} catch {
		return [];
	}
}

export default function PromptTemplateGenerator() {
	const [template, setTemplate] = useState(PROMPT_PRESETS[0].template);
	const [values, setValues] = useState<Record<string, string>>(PROMPT_PRESETS[0].example);
	const [saved, setSaved] = useState<SavedTemplate[]>([]);
	const [name, setName] = useState("");
	const [problem, setProblem] = useState("");

	useEffect(() => setSaved(readSaved()), []);

	const variables = useMemo(() => templateVariables(template), [template]);
	const prompt = useMemo(() => fillTemplate(template, values), [template, values]);
	const empty = variables.filter((variable) => !values[variable]?.trim()).length;

	const store = (next: SavedTemplate[]) => {
		setSaved(next);
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
			setProblem("");
		} catch {
			setProblem("This browser did not let the page store the template. Copy it to a file instead.");
		}
	};
	const save = () => {
		const title = name.trim() || `Template ${saved.length + 1}`;
		store([...saved.filter((entry) => entry.name !== title), { name: title, template }]);
		setName("");
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle>Start from</ToolSectionTitle>
				<div className="flex flex-wrap gap-2">
					{PROMPT_PRESETS.map((preset) => (
						<Button
							key={preset.name}
							variant={preset.template === template ? "default" : "outline"}
							size="sm"
							aria-pressed={preset.template === template}
							onClick={() => {
								setTemplate(preset.template);
								setValues(preset.example);
							}}
						>
							{preset.name}
						</Button>
					))}
				</div>
				<ToolField label="Template" hint="Write a variable as {{name}}. Each one gets its own box below." className="mt-4">
					<Textarea rows={12} className="font-mono text-sm" value={template} onChange={(event) => setTemplate(event.target.value)} />
				</ToolField>
			</ToolPanel>

			{variables.length > 0 && (
				<ToolPanel>
					<ResultHeader title="Variables">
						<Button variant="ghost" size="sm" onClick={() => setValues({})}>
							Empty the boxes
						</Button>
					</ResultHeader>
					<div className="mt-3 grid gap-4 sm:grid-cols-2">
						{variables.map((variable) => (
							<ToolField key={variable} label={readableName(variable)} className={isLongValue(variable) ? "sm:col-span-2" : undefined}>
								{isLongValue(variable) ? (
									<Textarea rows={3} value={values[variable] ?? ""} onChange={(event) => setValues({ ...values, [variable]: event.target.value })} />
								) : (
									<Input value={values[variable] ?? ""} onChange={(event) => setValues({ ...values, [variable]: event.target.value })} />
								)}
							</ToolField>
						))}
					</div>
				</ToolPanel>
			)}

			<ToolPanel>
				<ResultHeader title="Finished prompt">
					<CopyButton text={prompt} label="Copy prompt" />
					<SaveButton content={prompt} name="prompt.txt" />
				</ResultHeader>
				<pre className={`mt-3 max-h-[32rem] ${PRE_CLASS}`} tabIndex={0} aria-label="Finished prompt">
					{prompt}
				</pre>
				{empty > 0 && (
					<p className="mt-2 text-sm text-(--color-text-secondary)" role="status">
						{empty} {empty === 1 ? "variable is" : "variables are"} still empty and {empty === 1 ? "shows" : "show"} as a name in square brackets.
					</p>
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle>My templates</ToolSectionTitle>
				<div className="flex flex-wrap items-end gap-2">
					<ToolField label="Name" className="min-w-0 flex-1" value={name} onChange={(event) => setName(event.target.value)} />
					<Button onClick={save} disabled={!template.trim()}>
						Save template
					</Button>
				</div>
				<p className="mt-2 text-sm text-(--color-text-secondary)">Kept in this browser only. Clearing site data removes them. The values of the variables are not saved.</p>
				{problem && <ErrorNote>{problem}</ErrorNote>}
				{saved.length > 0 && (
					<ul className="mt-3 space-y-2">
						{saved.map((entry) => (
							<li key={entry.name} className="flex items-center gap-2">
								<Button
									variant="outline"
									size="sm"
									className="min-w-0 flex-1 justify-start"
									onClick={() => {
										setTemplate(entry.template);
										setValues({});
									}}
								>
									<span className="truncate">{entry.name}</span>
								</Button>
								<Button variant="ghost" size="sm" aria-label={`Delete ${entry.name}`} onClick={() => store(saved.filter((other) => other.name !== entry.name))}>
									<Trash2 className="h-4 w-4" aria-hidden="true" />
								</Button>
							</li>
						))}
					</ul>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
