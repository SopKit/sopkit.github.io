"use client";

import * as React from "react";
import { AlertTriangle, Check, Copy } from "lucide-react";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Base = 2 | 8 | 10 | 16;

const BASES: Array<{ base: Base; label: string; prefix: string }> = [
	{ base: 16, label: "Hexadecimal (Base 16)", prefix: "0x" },
	{ base: 10, label: "Decimal (Base 10)", prefix: "" },
	{ base: 8, label: "Octal (Base 8)", prefix: "0o" },
	{ base: 2, label: "Binary (Base 2)", prefix: "0b" },
];

const PREFIX_MAP: Record<Base, string> = { 2: "0b", 8: "0o", 10: "", 16: "0x" };
const STRIP_MAP: Record<Base, RegExp> = { 2: /^0b/i, 8: /^0o/i, 10: /^/, 16: /^0x/i };
const VALID_MAP: Record<Base, RegExp> = {
	2: /^[01]+$/,
	8: /^[0-7]+$/,
	10: /^[0-9]+$/,
	16: /^[0-9a-fA-F]+$/,
};

function parseBigIntBase(input: string, base: Base): bigint {
	const clean = input.trim().replace(/[_\s]/g, "");
	if (!clean) throw new Error("Empty number");
	const negative = clean.startsWith("-");
	const body = negative || clean.startsWith("+") ? clean.slice(1) : clean;
	if (!body) throw new Error("Invalid number");

	const digits = body.replace(STRIP_MAP[base], "");
	if (!VALID_MAP[base].test(digits)) {
		throw new Error(`Invalid base-${base} digit`);
	}
	const val = BigInt(PREFIX_MAP[base] + digits);
	return negative ? -val : val;
}

export default function JellyNumberBaseTool() {
	const [value, setValue] = React.useState<bigint | null>(BigInt(0xdeadbeef));
	const [activeBase, setActiveBase] = React.useState<Base>(16);
	const [rawInput, setRawInput] = React.useState("DEADBEEF");
	const [error, setError] = React.useState("");
	const [copiedBase, setCopiedBase] = React.useState<Base | null>(null);

	const handleChange = (base: Base, text: string) => {
		setActiveBase(base);
		setRawInput(text);
		if (!text.trim()) {
			setValue(null);
			setError("");
			return;
		}
		try {
			setValue(parseBigIntBase(text, base));
			setError("");
		} catch (e) {
			setError(e instanceof Error ? e.message : String(e));
		}
	};

	const displayFor = (base: Base): string => {
		if (activeBase === base) return rawInput;
		if (value === null) return "";
		return value.toString(base).toUpperCase();
	};

	const handleCopy = async (base: Base, text: string) => {
		if (!text) return;
		try {
			await navigator.clipboard.writeText(text);
			setCopiedBase(base);
			setTimeout(() => setCopiedBase((prev) => (prev === base ? null : prev)), 1800);
		} catch {
			setError("Clipboard access was blocked by your browser.");
		}
	};

	const bitLength = value !== null ? (value < 0n ? (-value).toString(2).length : value.toString(2).length) : 0;

	return (
		<ToolShell>
			<ToolPanel className="space-y-5">
				<ToolSectionTitle
					title="Arbitrary-Precision Base Converter"
					description="Edit any base field to synchronize Hexadecimal, Decimal, Octal, and Binary representations."
				/>

				{error && (
					<div
						role="alert"
						className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 font-mono text-xs text-destructive"
					>
						<AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
						<span>{error}</span>
					</div>
				)}

				<div className="grid gap-4">
					{BASES.map(({ base, label, prefix }) => {
						const text = displayFor(base);
						const inputId = `jelly-base-${base}`;
						const isCopied = copiedBase === base;
						return (
							<div key={base} className="space-y-1.5">
								<div className="flex items-center justify-between gap-2">
									<Label htmlFor={inputId}>{label}</Label>
									<Button
										type="button"
										variant="outline"
										size="sm"
										disabled={!text}
										onClick={() => void handleCopy(base, prefix + text)}
										className="rounded-xl"
									>
										{isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
										<span>{isCopied ? "Copied" : "Copy"}</span>
									</Button>
								</div>
								<Input
									id={inputId}
									type="text"
									value={text}
									onChange={(e) => handleChange(base, e.target.value)}
									className="font-mono text-sm font-semibold rounded-xl"
								/>
							</div>
						);
					})}
				</div>

				{value !== null && (
					<div className="flex flex-wrap gap-2 pt-1">
						<span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 font-mono text-xs font-medium text-foreground">
							Bit Length: {bitLength} bit
						</span>
						<span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 font-mono text-xs font-medium text-foreground">
							Bytes: {Math.ceil(bitLength / 8)}
						</span>
					</div>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
