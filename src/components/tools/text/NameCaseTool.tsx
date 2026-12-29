"use client";

import { useMemo, useState } from "react";
import { Copy, Settings2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ToolField, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { convertNames, variableNameProblem, type NameStyle } from "@/lib/text/case";

/** Names are not prose. Astryx names the spell-check switch `hasSpellCheck`. */
const PLAIN_TYPING = { spellCheck: false, hasSpellCheck: false, autoCapitalize: "off", autoCorrect: "off" };

const SAMPLES = {
	camel: "first name\nuser_id\nparseHTMLString\norder-total-inr",
	kebab: "Primary Button\nbackgroundColor\nparseHTMLString\nCafé Menü 2026",
	snake: "First Name\nuserId\nparseHTMLString\nOrder Total (INR)",
};

const RESULT_NAMES: Partial<Record<NameStyle, string>> = {
	camel: "camelCase",
	pascal: "PascalCase",
	kebab: "kebab-case",
	snake: "snake_case",
	constant: "CONSTANT_CASE",
};

const DIGIT_LABELS = {
	camel: "Treat a number as its own word",
	kebab: "Hyphen before and after numbers (version-2)",
	snake: "Underscore before and after numbers (version_2)",
};

/** The two styles that can be switched on one page. */
const TABS: Partial<Record<keyof typeof SAMPLES, { label: string; styles: [NameStyle, NameStyle] }>> = {
	camel: { label: "First letter", styles: ["camel", "pascal"] },
	snake: { label: "Letters", styles: ["snake", "constant"] },
};

const SHOWN_PROBLEMS = 5;

export default function NameCaseTool({ target }: { target: keyof typeof SAMPLES }) {
	const isCamel = target === "camel";
	const tabs = TABS[target];
	const [text, setText] = useState(SAMPLES[target]);
	const [style, setStyle] = useState<NameStyle>(target);
	const [keepAcronyms, setKeepAcronyms] = useState(false);
	const [splitDigits, setSplitDigits] = useState(false);
	const [stripAccents, setStripAccents] = useState(target === "kebab");

	const output = useMemo(
		() => convertNames(text, style, { keepAcronyms, splitDigits, stripAccents }),
		[text, style, keepAcronyms, splitDigits, stripAccents],
	);
	const names = output.split("\n").filter(Boolean);
	const problems = isCamel
		? [...new Set(names)].flatMap((name) => {
				const problem = variableNameProblem(name);
				return problem ? [{ name, problem }] : [];
			})
		: [];

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(output);
			toast.success(names.length === 1 ? "Name copied" : `${names.length} names copied`);
		} catch {
			toast.error("The browser blocked copying. Select the result and copy it by hand.");
		}
	};

	const options = [
		...(isCamel ? [{ id: "acronyms", label: "Keep acronyms in capitals (parseHTMLString)", checked: keepAcronyms, onChange: setKeepAcronyms }] : []),
		{ id: "digits", label: DIGIT_LABELS[target], checked: splitDigits, onChange: setSplitDigits },
		{ id: "accents", label: "Remove accents (é to e)", checked: stripAccents, onChange: setStripAccents },
	];

	return (
		<ToolShell>
			{tabs && (
				<ToolModeTabs
					ariaLabel={tabs.label}
					value={style}
					onValueChange={(value) => setStyle(value as NameStyle)}
					tabs={tabs.styles.map((value) => ({ value, label: RESULT_NAMES[value] ?? value }))}
				/>
			)}
			<ToolPanel>
				<div className="grid gap-4 md:grid-cols-2">
					<ToolField label="Names or phrases, one per line" fieldId={`${target}-case-input`}>
						<Textarea
							id={`${target}-case-input`}
							value={text}
							onChange={(event) => setText(event.target.value)}
							className="min-h-48 font-mono"
							placeholder={SAMPLES[target].split("\n")[0]}
							{...PLAIN_TYPING}
						/>
					</ToolField>
					<ToolField label={`${RESULT_NAMES[style]} result`} fieldId={`${target}-case-output`}>
						<Textarea id={`${target}-case-output`} readOnly value={output} className="min-h-48 bg-(--color-background-muted) font-mono" placeholder="The converted names appear here" {...PLAIN_TYPING} />
					</ToolField>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button type="button" size="sm" onClick={() => void copy()} disabled={names.length === 0}>
						<Copy className="h-4 w-4" aria-hidden="true" /> Copy result
					</Button>
					<Button type="button" variant="ghost" size="sm" onClick={() => setText("")} disabled={text === ""}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
				{text.trim() !== "" && names.length === 0 && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						There are no letters or digits to convert. Punctuation on its own cannot make a name.
					</p>
				)}
				{problems.length > 0 && (
					<div role="status" className="text-sm">
						<p className="font-medium">Not usable as a JavaScript variable name:</p>
						<ul className="mt-1 list-disc pl-5 text-(--color-text-secondary)">
							{problems.slice(0, SHOWN_PROBLEMS).map(({ name, problem }) => (
								<li key={name} className="break-words">
									<code>{name}</code> {problem}
								</li>
							))}
							{problems.length > SHOWN_PROBLEMS && <li>and {problems.length - SHOWN_PROBLEMS} more</li>}
						</ul>
					</div>
				)}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle icon={<Settings2 className="h-4 w-4" aria-hidden="true" />} title="Options" />
				<div className="space-y-3">
					{options.map((option) => (
						<div key={option.id} className="flex items-center justify-between gap-3">
							<Label htmlFor={`${target}-case-${option.id}`}>{option.label}</Label>
							<Switch id={`${target}-case-${option.id}`} checked={option.checked} onCheckedChange={option.onChange} />
						</div>
					))}
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
