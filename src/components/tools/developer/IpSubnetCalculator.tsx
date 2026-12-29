"use client";

import { useMemo, useState } from "react";
import { CopyButton, ErrorNote, NoteList, ResultHeader, SelectField } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { readSubnet, type Subnet, subnetOf } from "@/lib/text/dev/ip";

const SIZES = Array.from({ length: 33 }, (_, i) => ({ value: String(32 - i), label: `/${32 - i} (${subnetOf(0, 32 - i).mask})` }));
const COMMON = [8, 16, 24, 28, 29, 30, 31, 32];

export default function IpSubnetCalculator() {
	const [input, setInput] = useState("192.168.1.100");
	const [prefix, setPrefix] = useState(24);

	const { net, error } = useMemo((): { net: Subnet | null; error: string } => {
		if (!input.trim()) return { net: null, error: "" };
		try {
			return { net: subnetOf(readSubnet(input).address, prefix), error: "" };
		} catch (problem) {
			return { net: null, error: problem instanceof Error ? problem.message : String(problem) };
		}
	}, [input, prefix]);

	// A size typed after the address moves the list below to the same size.
	const type = (text: string) => {
		setInput(text);
		try {
			const typed = readSubnet(text).prefix;
			if (typed !== undefined) setPrefix(typed);
		} catch {
			// The message under the field names the fault.
		}
	};
	const choose = (size: number) => {
		setPrefix(size);
		setInput((text) => text.trim().split(/\s*\/\s*|\s+/)[0]);
	};

	const rows = net
		? [
				["Network address", `${net.network}/${net.prefix}`],
				["Broadcast address", net.broadcast],
				["First usable address", net.first],
				["Last usable address", net.last],
				["Usable addresses", net.hosts.toLocaleString("en-US")],
				["All addresses", net.addresses.toLocaleString("en-US")],
				["Subnet mask", net.mask],
				["Wildcard mask", net.wildcard],
				["Kind of address", net.kind],
				["Address in binary", net.binary.address],
				["Mask in binary", net.binary.mask],
			]
		: [];

	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid gap-4 sm:grid-cols-2">
					<ToolField label="IPv4 address" fieldId="ip-input" hint="A size may follow: 10.0.0.5/26 or 10.0.0.5 255.255.255.192">
						<Input id="ip-input" value={input} onChange={(event) => type(event.target.value)} spellCheck={false} autoComplete="off" placeholder="192.168.1.100/24" className="font-mono" />
					</ToolField>
					<SelectField label="Network size" value={String(prefix)} onChange={(size) => choose(Number(size))} options={SIZES} />
				</div>
				<div className="flex flex-wrap gap-2" role="group" aria-label="Common sizes">
					{COMMON.map((size) => (
						<Button key={size} type="button" size="sm" variant={prefix === size ? "default" : "outline"} aria-pressed={prefix === size} onClick={() => choose(size)}>
							/{size}
						</Button>
					))}
				</div>
				{error && <ErrorNote>{error}</ErrorNote>}
			</ToolPanel>
			{net && (
				<ToolPanel>
					<ResultHeader title="Network">
						<CopyButton text={rows.map(([name, value]) => `${name}: ${value}`).join("\n")} label="Copy all" />
					</ResultHeader>
					<dl className="divide-y divide-(--color-border)">
						{rows.map(([name, value]) => (
							<div key={name} className="grid gap-x-4 gap-y-1 py-2 text-sm sm:grid-cols-[12rem_1fr]">
								<dt className="text-(--color-text-secondary)">{name}</dt>
								<dd className="font-mono break-all text-(--color-text-primary)">{value}</dd>
							</div>
						))}
					</dl>
					<NoteList notes={net.notes} />
				</ToolPanel>
			)}
		</ToolShell>
	);
}
