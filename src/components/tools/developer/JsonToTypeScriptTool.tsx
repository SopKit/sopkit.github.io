"use client";

import { useCallback, useState } from "react";
import { SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField } from "@/components/tools/shared/design-system";
import LiveText from "@/components/tools/text/LiveText";
import { Input } from "@/components/ui/input";
import { jsonToTypes } from "@/lib/text/json-types";

const SAMPLE = `{
  "id": 1001,
  "customer": { "name": "Ada", "email": null },
  "items": [
    { "sku": "A-7", "count": 2, "gift": true },
    { "sku": "B-3", "count": 1, "note": "Fragile" }
  ],
  "tags": ["new", 2026]
}`;

export default function JsonToTypeScriptTool() {
	const [root, setRoot] = useState("Order");
	const [style, setStyle] = useState<"interface" | "type">("interface");
	const [exported, setExported] = useState(true);
	const [readonly, setReadonly] = useState(false);
	const [unknownNull, setUnknownNull] = useState(false);
	const convert = useCallback((text: string) => ({ text: jsonToTypes(text, { root, style, exported, readonly, unknownNull }) }), [root, style, exported, readonly, unknownNull]);

	return (
		<LiveText
			sample={SAMPLE}
			inputLabel="JSON"
			outputLabel="TypeScript types"
			placeholder="Paste an API answer or any other JSON"
			convert={convert}
			file={{ title: "Open a JSON file", subtitle: "JSON or TXT, up to 20 MB", accept: ".json,application/json,text/plain" }}
			copyLabel="Copy types"
			saveAs="types.ts"
			saveType="text/plain;charset=utf-8"
			mono
			options={
				<div className="space-y-4">
					<div className="grid gap-4 sm:grid-cols-2">
						<ToolField label="Name of the first type" fieldId="types-root">
							<Input id="types-root" value={root} onChange={(event) => setRoot(event.target.value)} spellCheck={false} />
						</ToolField>
						<SelectField label="Write as" value={style} onChange={setStyle} options={[{ value: "interface", label: "interface" }, { value: "type", label: "type" }]} />
					</div>
					<SwitchRow id="types-export" label="Export every type" checked={exported} onChange={setExported} />
					<SwitchRow id="types-readonly" label="Make fields and lists readonly" checked={readonly} onChange={setReadonly} />
					<SwitchRow id="types-null" label="Write unknown for fields that are always null" hint="A sample with null says nothing about the real type" checked={unknownNull} onChange={setUnknownNull} />
				</div>
			}
		/>
	);
}
