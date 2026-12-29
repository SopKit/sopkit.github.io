"use client";

import { useCallback, useState } from "react";
import { SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import LiveText from "@/components/tools/text/LiveText";
import { type DRAFTS, jsonToSchema } from "@/lib/text/json-types";

const SAMPLE = `[
  { "id": 1, "email": "ada@example.com", "joined": "2026-01-15", "score": 9.5, "tags": ["new"] },
  { "id": 2, "email": "lin@example.com", "joined": "2026-02-03", "score": 8, "tags": [], "note": null }
]`;

export default function JSONToSchemaTool() {
	const [draft, setDraft] = useState<keyof typeof DRAFTS>("2020-12");
	const [required, setRequired] = useState(true);
	const [closed, setClosed] = useState(false);
	const [formats, setFormats] = useState(true);
	const convert = useCallback((text: string) => ({ text: jsonToSchema(text, { draft, required, closed, formats }) }), [draft, required, closed, formats]);
	return (
		<LiveText
			sample={SAMPLE}
			inputLabel="Example JSON"
			outputLabel="JSON Schema"
			placeholder="Paste one object, or a list with several examples"
			convert={convert}
			file={{ title: "Open a JSON file", subtitle: "JSON or TXT, up to 20 MB", accept: ".json,application/json,text/plain" }}
			copyLabel="Copy schema"
			saveAs="schema.json"
			saveType="application/schema+json"
			mono
			options={
				<div className="space-y-4">
					<SelectField label="Version" value={draft} onChange={setDraft} options={[{ value: "2020-12", label: "Draft 2020-12 (newest)" }, { value: "draft-07", label: "Draft-07" }, { value: "draft-04", label: "Draft-04" }]} className="sm:max-w-72" />
					<SwitchRow id="schema-required" label="Require the fields that every example has" checked={required} onChange={setRequired} />
					<SwitchRow id="schema-closed" label="Refuse fields that are not in the example" checked={closed} onChange={setClosed} />
					<SwitchRow id="schema-formats" label="Recognise dates, email addresses, links and UUIDs" checked={formats} onChange={setFormats} />
				</div>
			}
		/>
	);
}
