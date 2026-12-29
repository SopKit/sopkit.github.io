"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CopyButton, ErrorNote, ResultHeader, SaveButton, SelectField } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { describeUuid, formatUuid, NAMESPACES, uuidsV7, uuidV4, uuidV5 } from "@/lib/text/uuid";

type Version = "4" | "7" | "5";
type Style = "plain" | "upper" | "bare" | "braces" | "urn" | "quoted";
type Space = keyof typeof NAMESPACES | "own";
const MAX = 10_000;

const STYLES: Record<Style, (id: string) => string> = {
	plain: (id) => id,
	upper: (id) => id.toUpperCase(),
	bare: (id) => id.replace(/-/g, ""),
	braces: (id) => `{${id}}`,
	urn: (id) => `urn:uuid:${id}`,
	quoted: (id) => `"${id}",`,
};

export default function UuidGeneratorTool() {
	const [version, setVersion] = useState<Version>("4");
	const [count, setCount] = useState("5");
	const [style, setStyle] = useState<Style>("plain");
	const [name, setName] = useState("www.example.com");
	const [space, setSpace] = useState<Space>("dns");
	const [ownSpace, setOwnSpace] = useState("");
	const [ids, setIds] = useState<string[]>([]);
	const [error, setError] = useState("");
	const [check, setCheck] = useState("");

	const make = useCallback(async () => {
		setError("");
		const number = Number(count);
		if (version !== "5" && (!Number.isInteger(number) || number < 1 || number > MAX)) {
			setError(`Enter a whole number from 1 to ${MAX.toLocaleString("en-US")}.`);
			return;
		}
		try {
			if (version === "5") setIds(name ? [await uuidV5(name, space === "own" ? ownSpace : NAMESPACES[space])] : []);
			else setIds(version === "7" ? uuidsV7(number) : Array.from({ length: number }, uuidV4));
		} catch (problem) {
			setIds([]);
			setError(problem instanceof Error ? problem.message : "The UUID could not be made.");
		}
	}, [version, count, name, space, ownSpace]);

	// Random numbers must not run on the server, so the first list appears after the page has loaded.
	useEffect(() => {
		void make();
	}, [make]);

	const list = useMemo(() => ids.map(STYLES[style]).join("\n"), [ids, style]);
	const about = useMemo(() => (check.trim() ? describeUuid(check) : null), [check]);

	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Version" value={version} onChange={setVersion} options={[{ value: "4", label: "Version 4: random" }, { value: "7", label: "Version 7: sorted by time" }, { value: "5", label: "Version 5: from a name" }]} />
					{version === "5" ? (
						<ToolField label="Name" fieldId="uuid-name" hint="The same name always gives the same UUID">
							<Input id="uuid-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" />
						</ToolField>
					) : (
						<ToolField label="How many" fieldId="uuid-count" hint={`1 to ${MAX.toLocaleString("en-US")}`}>
							<Input id="uuid-count" type="number" inputMode="numeric" min={1} max={MAX} value={count} onChange={(event) => setCount(event.target.value)} />
						</ToolField>
					)}
					{version === "5" && <SelectField label="Namespace" value={space} onChange={setSpace} options={[{ value: "dns", label: "Domain name" }, { value: "url", label: "Web address" }, { value: "oid", label: "OID" }, { value: "x500", label: "X.500 name" }, { value: "own", label: "Your own UUID" }]} />}
					{version === "5" && space === "own" && (
						<ToolField label="Namespace UUID" fieldId="uuid-space">
							<Input id="uuid-space" value={ownSpace} onChange={(event) => setOwnSpace(event.target.value)} placeholder="6ba7b810-9dad-11d1-80b4-00c04fd430c8" autoComplete="off" spellCheck={false} />
						</ToolField>
					)}
					<SelectField
						label="Format"
						value={style}
						onChange={setStyle}
						options={[{ value: "plain", label: "Small letters with hyphens" }, { value: "upper", label: "Capital letters" }, { value: "bare", label: "Without hyphens" }, { value: "braces", label: "In braces { }" }, { value: "urn", label: "urn:uuid:" }, { value: "quoted", label: "Quoted, for code" }]}
					/>
				</div>
				{error && <ErrorNote>{error}</ErrorNote>}
				<ResultHeader title={<span role="status">{ids.length === 1 ? "1 UUID" : `${ids.length.toLocaleString("en-US")} UUIDs`}</span>}>
					{version !== "5" && (
						<Button type="button" size="sm" onClick={() => void make()}>
							<RefreshCw className="h-4 w-4" aria-hidden="true" /> New UUIDs
						</Button>
					)}
					<CopyButton text={list} label={ids.length > 1 ? "Copy all" : "Copy"} />
					<SaveButton content={list} name="uuids.txt" label="Download .txt" disabled={!ids.length} />
				</ResultHeader>
				<Textarea readOnly aria-label="UUIDs" value={list} spellCheck={false} className="min-h-40 bg-(--color-background-muted) font-mono text-sm" />
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle>Check a UUID</ToolSectionTitle>
				<ToolField label="UUID or GUID" fieldId="uuid-check">
					<Input id="uuid-check" value={check} onChange={(event) => setCheck(event.target.value)} placeholder="Paste one here" autoComplete="off" spellCheck={false} />
				</ToolField>
				<div aria-live="polite" className="space-y-1 text-sm text-(--color-text-primary)">
					{check.trim() && !about && <p>This is not a UUID. It needs 32 digits from 0 to 9 and a to f, usually in groups of 8, 4, 4, 4 and 12.</p>}
					{about && (
						<>
							<p>{about.about}</p>
							{about.time && <p>Made at {about.time.toISOString().replace("T", " ").replace("Z", " UTC")}.</p>}
							<p className="font-mono break-all">{formatUuid(about.digits)}</p>
						</>
					)}
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
