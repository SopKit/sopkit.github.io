"use client";

import { useCallback, useMemo, useState } from "react";
import { SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolModeTabs, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import LiveText from "@/components/tools/text/LiveText";
import { decodeUrl, encodeUrl, queryParts, type UrlEncodeKind } from "@/lib/text/url-codec";

type Direction = "enc" | "dec";
const ENCODE_SAMPLE = "fish & chips, 50% off";
const DECODE_SAMPLE = "https://example.com/search?q=fish+%26+chips&city=S%C3%A3o%20Paulo&next=https%3A%2F%2Fexample.com%2Fcart";

const KIND_HINTS: Record<UrlEncodeKind, string> = {
	value: "For one value that goes into an address. Also encodes & = / ? and #. Same as encodeURIComponent.",
	address: "For a complete address. Keeps : / ? & = # and codes that are already there. Same idea as encodeURI.",
	form: "For form data. Spaces become +, as browsers send them.",
};

/** `mode` fixes the direction for the encode and the decode page; without it both are offered. */
export default function UrlCodecTool({ mode }: { mode?: Direction }) {
	const [direction, setDirection] = useState<Direction>(mode ?? "enc");
	const [kind, setKind] = useState<UrlEncodeKind>("value");
	const [strict, setStrict] = useState(false);
	const [plus, setPlus] = useState(true);
	const [decoded, setDecoded] = useState("");

	const convert = useCallback(
		(text: string) => {
			if (direction === "enc") {
				setDecoded("");
				return { text: encodeUrl(text, kind, strict), notes: kind === "value" && /^https?:\/\/\S+$/i.test(text.trim()) ? ["This is a complete address. Choose \"A whole address\" if it should still work as a link."] : [] };
			}
			setDecoded(text);
			const result = decodeUrl(text, plus);
			const notes: string[] = [];
			if (result.again) notes.push("Codes are left in the result, so the text was encoded twice. Press \"Use as input\" to decode it once more.");
			if (result.legacy.length) notes.push(`Not valid UTF-8, read as Windows-1252: ${[...new Set(result.legacy)].slice(0, 6).join(", ")}.`);
			if (result.stray) notes.push(`${result.stray === 1 ? "One % sign starts" : `${result.stray} % signs start`} no code and ${result.stray === 1 ? "was" : "were"} left as ${result.stray === 1 ? "it is" : "they are"}.`);
			if (result.plus) notes.push(`${result.plus === 1 ? "One + was" : `${result.plus} + signs were`} read as ${result.plus === 1 ? "a space" : "spaces"}.`);
			return { text: result.text, notes };
		},
		[direction, kind, strict, plus],
	);
	const parts = useMemo(() => (direction === "dec" ? queryParts(decoded) : []), [direction, decoded]);

	return (
		<LiveText
			sample={direction === "enc" ? ENCODE_SAMPLE : DECODE_SAMPLE}
			inputLabel={direction === "enc" ? "Text or address to encode" : "Encoded text or address"}
			outputLabel={direction === "enc" ? "Encoded result" : "Decoded result"}
			placeholder={direction === "enc" ? "fish & chips" : "fish%20%26%20chips"}
			convert={convert}
			copyLabel="Copy result"
			saveAs={direction === "enc" ? "encoded.txt" : "decoded.txt"}
			mono
			short
			reuse={{ label: "Use as input" }}
			options={
				<>
					{!mode && <ToolModeTabs ariaLabel="Direction" value={direction} onChange={(value) => setDirection(value as Direction)} tabs={[{ value: "enc", label: "Encode" }, { value: "dec", label: "Decode" }]} />}
					{direction === "enc" ? (
						<div className="grid gap-4 sm:grid-cols-2">
							<SelectField label="What you encode" value={kind} onChange={setKind} hint={KIND_HINTS[kind]} options={[{ value: "value", label: "One value" }, { value: "address", label: "A whole address" }, { value: "form", label: "Form data" }]} />
							{kind === "value" && <SwitchRow id="codec-strict" label="Also encode ! ' ( ) and *" hint="Needed for OAuth signatures" checked={strict} onChange={setStrict} />}
						</div>
					) : (
						<SwitchRow id="codec-plus" label="Read + as a space" hint="Right for the part after the ? of an address" checked={plus} onChange={setPlus} />
					)}
				</>
			}
		>
			{parts.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle>Parameters in this address</ToolSectionTitle>
					<dl className="divide-y divide-(--color-border)">
						{parts.map((part, i) => (
							// One name can stand in an address several times.
							<div key={i} className="grid gap-1 py-2 sm:grid-cols-[10rem_1fr] sm:gap-4">
								<dt className="font-mono text-sm break-all text-(--color-text-secondary)">{part.name}</dt>
								<dd className="font-mono text-sm break-all text-(--color-text-primary)">{part.value || "(empty)"}</dd>
							</div>
						))}
					</dl>
				</ToolPanel>
			)}
		</LiveText>
	);
}
