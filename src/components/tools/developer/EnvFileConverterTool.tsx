"use client";

import { Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton, ErrorNote, NoteList, PRE_CLASS, ResultHeader, SaveButton, SelectField } from "@/components/tools/developer/dev-ui";
import { ToolDropzone, ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ENV_FORMATS, type EnvFormat, parseEnv, writeEnv } from "@/lib/dev/env-file";

const SAMPLE = `# Example values
NODE_ENV=production
PORT=3000   # inline comment
DATABASE_URL=postgres://app@localhost:5432/shop
DB_PASSWORD='pa$$word'
WELCOME="Hello\\nworld"
export DEBUG=false`;

export default function EnvFileConverterTool() {
	const [text, setText] = useState(SAMPLE);
	const [format, setFormat] = useState<EnvFormat>("json");
	const [fileError, setFileError] = useState("");
	const parsed = useMemo(() => parseEnv(text), [text]);
	const written = useMemo(() => writeEnv(parsed.entries, format), [parsed, format]);
	const chosen = ENV_FORMATS.find((item) => item.value === format) ?? ENV_FORMATS[0];

	const open = async (file: File | undefined) => {
		if (!file) return;
		if (file.size > 1024 * 1024) {
			setFileError(`${file.name} is larger than 1 MB, so it is probably not a .env file.`);
			return;
		}
		const content = await file.text();
		if (content.includes("\u0000")) {
			setFileError(`${file.name} is not a text file.`);
			return;
		}
		setText(content);
		setFileError("");
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Contents of the .env file" fieldId="env-input">
					<Textarea id="env-input" value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off" className="min-h-44 font-mono text-sm" placeholder="NAME=value" />
				</ToolField>
				{(text === SAMPLE || !text.trim()) && <ToolDropzone title="Open a .env file" subtitle="It is read on your device and sent nowhere. The file picker may hide names that start with a dot." onFiles={(files) => void open(files[0])} enablePaste={false} />}
				{fileError && <ErrorNote>{fileError}</ErrorNote>}
				{parsed.problems.length > 0 && <ErrorNote>{parsed.problems.slice(0, 6).join(" ")}</ErrorNote>}
				<div>
					<Button type="button" size="sm" variant="ghost" disabled={!text} onClick={() => setText("")}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<SelectField label="Convert to" value={format} onChange={setFormat} hint={chosen.hint} options={ENV_FORMATS} />
				<ResultHeader title={<span role="status">{parsed.entries.length} {parsed.entries.length === 1 ? "variable" : "variables"}</span>}>
					<CopyButton text={written.text} label="Copy result" variant="default" />
					<SaveButton content={`${written.text}\n`} name={chosen.file} label="Download" disabled={!written.text} />
				</ResultHeader>
				<pre className={`${PRE_CLASS} max-h-[28rem] min-h-24 break-all`} tabIndex={0} aria-label="Converted variables">{written.text || "Paste lines such as NAME=value above."}</pre>
				<NoteList notes={[...written.notes, ...parsed.notes]} />
			</ToolPanel>
		</ToolShell>
	);
}
