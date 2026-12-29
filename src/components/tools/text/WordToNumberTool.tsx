"use client";

import { useCallback, useState } from "react";
import { SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { type Grouping, wordsToDigits } from "@/lib/text/number-words";
import LiveText from "./LiveText";

const SAMPLE = "one thousand two hundred thirty-four\nfive lakh forty thousand\nminus three point one four\nThe order has twenty-four plates and two bowls.";

export default function WordToNumberTool() {
	const [grouping, setGrouping] = useState<Grouping>("none");
	const [loneOne, setLoneOne] = useState(false);
	const [ordinals, setOrdinals] = useState(false);
	const convert = useCallback(
		(text: string) => {
			const { text: result, found } = wordsToDigits(text, { grouping, loneOne, ordinals });
			return { text: result, notes: [found.length ? `${found.length.toLocaleString("en-US")} ${found.length === 1 ? "number" : "numbers"} converted.` : "No English number words were found."] };
		},
		[grouping, loneOne, ordinals],
	);

	return (
		<LiveText
			sample={SAMPLE}
			inputLabel="Number words"
			outputLabel="Text with digits"
			placeholder="two hundred and five"
			convert={convert}
			copyLabel="Copy result"
			saveAs="numbers.txt"
			options={
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Commas" value={grouping} onChange={setGrouping} options={[{ value: "none", label: "None: 1234567" }, { value: "western", label: "Thousands: 1,234,567" }, { value: "indian", label: "Lakhs and crores: 12,34,567" }]} />
					<SwitchRow id="words-ordinals" label="Convert first, second, third" hint="Twenty-first becomes 21st either way" checked={ordinals} onChange={setOrdinals} />
					<SwitchRow id="words-one" label="Convert a single “one” in a sentence" hint="Off, because “no one” is no number" checked={loneOne} onChange={setLoneOne} />
				</div>
			}
		/>
	);
}
