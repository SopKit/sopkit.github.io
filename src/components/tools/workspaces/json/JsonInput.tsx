"use client";

import { Trash2 } from "lucide-react";
import { type RefObject, useState } from "react";
import { ErrorNote, ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface JsonInputProps {
	value: string;
	onChange: (value: string) => void;
	field?: RefObject<HTMLTextAreaElement | null>;
	/** Hide the drop zone once the visitor has a document of their own. */
	compact: boolean;
}

/** The JSON field with a file zone, shared by the validator and the viewer. */
export function JsonInput({ value, onChange, field, compact }: JsonInputProps) {
	const [error, setError] = useState("");
	const open = async (file: File | undefined) => {
		if (!file) return;
		if (file.size > 30 * 1024 * 1024) {
			setError(`${file.name} is larger than 30 MB. A text field in the browser cannot hold it.`);
			return;
		}
		setError("");
		onChange(await file.text());
	};
	return (
		<ToolPanel>
			<ResultHeader title="JSON">
				<Button type="button" size="sm" variant="ghost" disabled={!value} onClick={() => { onChange(""); setError(""); }}>
					<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
				</Button>
			</ResultHeader>
			<ToolField label="JSON text" fieldId="json-input">
				<Textarea id="json-input" ref={field} value={value} onChange={(event) => onChange(event.target.value)} spellCheck={false} placeholder='{"name": "Ada"}' className="min-h-56 font-mono text-sm" />
			</ToolField>
			{!compact && <ToolDropzone title="Open a JSON file" subtitle="Drop a .json file here, or select one. Up to 30 MB." accept=".json,.geojson,.webmanifest,application/json,text/plain" onFiles={(files) => void open(files[0])} enablePaste={false} />}
			{error && <ErrorNote>{error}</ErrorNote>}
		</ToolPanel>
	);
}
