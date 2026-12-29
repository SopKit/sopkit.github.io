"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CopyButton, ErrorNote, NoteList, ResultHeader, SaveButton, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type MadeName, makeNames, type NameOptions, type NameParts, REGIONS } from "@/lib/text/dev/names";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const LIMIT = 1000;

export default function RandomNameGeneratorTool() {
	const [region, setRegion] = useState("any");
	const [gender, setGender] = useState<NameOptions["gender"]>("any");
	const [parts, setParts] = useState<NameParts>("full");
	const [letter, setLetter] = useState("");
	const [count, setCount] = useState("10");
	const [homeOrder, setHomeOrder] = useState(false);
	const [result, setResult] = useState<{ names: MadeName[]; note: string; error: string }>({ names: [], note: "", error: "" });

	const run = useCallback(() => {
		const wanted = Number(count);
		if (!Number.isInteger(wanted) || wanted < 1 || wanted > LIMIT) {
			setResult({ names: [], note: "", error: `Choose 1 to ${LIMIT.toLocaleString("en-US")} names.` });
			return;
		}
		try {
			const { names, possible } = makeNames({ region, gender, parts, letter, homeOrder, count: wanted });
			setResult({ names, note: names.length < wanted ? `Only ${possible.toLocaleString("en-US")} different names fit these choices.` : "", error: "" });
		} catch (error) {
			setResult({ names: [], note: "", error: error instanceof Error ? error.message : String(error) });
		}
	}, [region, gender, parts, letter, count, homeOrder]);

	// Names are drawn in the browser only, because the page itself is built ahead of time.
	useEffect(run, [run]);

	const swaps = parts === "full" && (region === "any" || REGIONS[region].familyFirst);
	const csv = `name,gender\r\n${result.names.map((item) => `${item.name},${item.gender}`).join("\r\n")}\r\n`;
	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Names from" value={region} onChange={setRegion} options={[{ value: "any", label: "All regions" }, ...Object.entries(REGIONS).map(([value, set]) => ({ value, label: set.label }))]} />
					<SelectField label="Gender" value={gender} onChange={setGender} options={[{ value: "any", label: "Any" }, { value: "female", label: "Female" }, { value: "male", label: "Male" }]} />
					<SelectField label="Show" value={parts} onChange={setParts} options={[{ value: "full", label: "First and last name" }, { value: "given", label: "First name only" }, { value: "family", label: "Last name only" }]} />
					<SelectField label="Begins with" value={letter} onChange={setLetter} options={[{ value: "", label: "Any letter" }, ...LETTERS.map((value) => ({ value, label: value }))]} />
					<ToolField label="How many" fieldId="names-count" hint={`1 to ${LIMIT.toLocaleString("en-US")}`}>
						<Input id="names-count" type="number" min={1} max={LIMIT} value={count} onChange={(event) => setCount(event.target.value)} />
					</ToolField>
				</div>
				{swaps && <SwitchRow id="names-order" label="Family name first for Chinese and Korean names" hint="Wang Wei instead of Wei Wang" checked={homeOrder} onChange={setHomeOrder} />}
				<div>
					<Button type="button" onClick={run}>
						<RefreshCw className="h-4 w-4" aria-hidden="true" /> New names
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ResultHeader title={result.names.length === 1 ? "1 name" : `${result.names.length.toLocaleString("en-US")} names`}>
					<CopyButton text={result.names.map((item) => item.name).join("\n")} label="Copy list" variant="default" />
					<SaveButton content={`\ufeff${csv}`} name="names.csv" type="text/csv;charset=utf-8" label="Download .csv" disabled={!result.names.length} />
				</ResultHeader>
				{result.error ? (
					<ErrorNote>{result.error}</ErrorNote>
				) : (
					<ul className="grid max-h-96 gap-x-6 overflow-auto sm:grid-cols-2" aria-label="Random names">
						{result.names.map((item) => (
							<li key={item.name} className="flex min-h-11 items-center justify-between gap-2 border-b border-(--color-border) text-base text-(--color-text-primary)">
								{item.name}
								<CopyButton text={item.name} ariaLabel={`Copy ${item.name}`} variant="ghost" iconOnly />
							</li>
						))}
					</ul>
				)}
				{result.note && <NoteList notes={[result.note]} />}
			</ToolPanel>
		</ToolShell>
	);
}
