"use client";

import { useMemo, useState } from "react";
import { CopyButton, ErrorNote, NoteList, PRE_CLASS, ResultHeader, SaveButton, SelectField } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { buildJsonLd, type FormValues, JSON_LD_FORMS, scriptTag, startingForm } from "@/lib/seo-tools/json-ld-forms";
import { asSentence, auditStructuredData } from "@/lib/seo-tools/structured-data-rules";

const TYPES = JSON_LD_FORMS.map(({ type, label }) => ({ value: type, label }));

export default function JsonLdBuilder() {
	const [type, setType] = useState(JSON_LD_FORMS[0].type);
	/** Kept for each type, so switching does not lose what was typed. */
	const [drafts, setDrafts] = useState<Record<string, FormValues>>({});
	const [extra, setExtra] = useState("");
	const form = JSON_LD_FORMS.find((entry) => entry.type === type) ?? JSON_LD_FORMS[0];
	const values = useMemo(() => drafts[form.type] ?? startingForm(form), [drafts, form]);
	const setAll = (next: FormValues) => setDrafts((current) => ({ ...current, [form.type]: next }));

	const result = useMemo(() => {
		try {
			const data = buildJsonLd(form, values, extra);
			const [finding] = auditStructuredData([data]).findings;
			return { html: scriptTag(data), fix: finding.fix, check: finding.check, feature: finding.feature, error: "" };
		} catch (error) {
			return { html: "", fix: [], check: [], feature: "", error: (error as Error).message };
		}
	}, [form, values, extra]);

	return (
		<ToolShell>
			<ToolPanel>
				<SelectField label="What the page is about" value={type} onChange={setType} options={TYPES} />
				<div className="mt-4 grid gap-4 sm:grid-cols-2">
					{form.fields.map((field) =>
						field.kind === "select" ? (
							<SelectField key={`${form.type}-${field.key}`} label={field.label} hint={field.hint} value={values[field.key]} onChange={(value) => setAll({ ...values, [field.key]: value })} options={(field.options ?? []).map((value) => ({ value, label: value }))} />
						) : (
							<ToolField key={`${form.type}-${field.key}`} label={field.label} hint={field.hint} className={field.wide || field.kind === "area" ? "sm:col-span-2" : undefined}>
								{field.kind === "area" ? (
									<Textarea rows={3} value={values[field.key]} onChange={(event) => setAll({ ...values, [field.key]: event.target.value })} />
								) : (
									<Input value={values[field.key]} onChange={(event) => setAll({ ...values, [field.key]: event.target.value })} />
								)}
							</ToolField>
						),
					)}
					<ToolField label="More properties (JSON, optional)" hint="Added at the top level. A property written here replaces the one from the form." className="sm:col-span-2">
						<Textarea rows={2} className="font-mono text-sm" value={extra} placeholder='{"inLanguage": "en-IN"}' onChange={(event) => setExtra(event.target.value)} />
					</ToolField>
				</div>
				<div className="mt-4 flex flex-wrap gap-2">
					<Button variant="outline" size="sm" onClick={() => setAll(startingForm(form, true))}>
						Empty the form
					</Button>
					<Button variant="ghost" size="sm" onClick={() => setAll(startingForm(form))}>
						Show the example
					</Button>
				</div>
			</ToolPanel>

			{result.error ? (
				<ErrorNote>{result.error}</ErrorNote>
			) : (
				<>
					<ToolPanel>
						<ResultHeader title="JSON-LD for the page">
							<CopyButton text={result.html} label="Copy" />
							<SaveButton content={result.html} name={`${form.type.toLowerCase()}-json-ld.html`} type="text/html;charset=utf-8" />
						</ResultHeader>
						<pre className={`mt-3 ${PRE_CLASS}`}>{result.html}</pre>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle>Checked against Google&apos;s list</ToolSectionTitle>
						<p className="text-sm text-(--color-text-primary)" role="status">
							{result.fix.length ? `${result.fix.length} ${result.fix.length === 1 ? "thing" : "things"} to fix before Google can use this.` : `Nothing required is missing for Google's ${result.feature} feature.`}
						</p>
						<NoteList notes={result.fix.map(asSentence)} className="mt-2 text-(--color-text-error)" />
						<NoteList notes={result.check.map(asSentence)} className="mt-2" />
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
