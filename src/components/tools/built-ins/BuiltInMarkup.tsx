"use client";

import { useCallback, useState } from "react";
import { SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import LiveText from "@/components/tools/text/LiveText";
import { makeReadable, obfuscate } from "@/lib/text/js-code";

const FILE = { title: "Open a JavaScript file", subtitle: "JS or MJS, up to 20 MB", accept: ".js,.mjs,.cjs,text/javascript,application/javascript" };
const bytes = (text: string) => new TextEncoder().encode(text).length.toLocaleString("en-US");

const PLAIN = `const rate = 0.18;

// Adds the tax and shows the bill
function showBill(items) {
  const net = items.reduce((sum, item) => sum + item.price * item.count, 0);
  const total = net * (1 + rate);
  console.log("Total with tax: " + total.toFixed(2));
  return total;
}

showBill([{ price: 120, count: 2 }, { price: 60, count: 1 }]);`;

const HIDDEN = String.raw`var _0x3f=['\x6c\x6f\x67','\x54\x6f\x74\x61\x6c\x3a\x20','\x74\x6f\x46\x69\x78\x65\x64'];(function(_0xa1){var _0xb2=_0xa1*(0x1+0.18);console[_0x3f[0x0]](_0x3f[0x1]+_0xb2[_0x3f[0x2]](0x2));if(!0){return void 0}})(0x12c);`;

function Obfuscator() {
	const [strings, setStrings] = useState(true);
	const [properties, setProperties] = useState(true);
	const [topLevel, setTopLevel] = useState(false);
	const convert = useCallback(
		async (text: string) => {
			const result = await obfuscate(text, { strings, properties, topLevel });
			return { text: result, notes: [`${bytes(text)} bytes before, ${bytes(result)} bytes after.`] };
		},
		[strings, properties, topLevel],
	);
	return (
		<LiveText
			sample={PLAIN}
			inputLabel="JavaScript"
			outputLabel="Obfuscated JavaScript"
			placeholder="Paste your script"
			convert={convert}
			copyLabel="Copy code"
			saveAs="obfuscated.js"
			saveType="text/javascript;charset=utf-8"
			mono
			start="Obfuscate"
			file={FILE}
			options={
				<div className="grid gap-4 sm:grid-cols-2">
					<SwitchRow id="hide-texts" label="Hide texts" hint="Moves strings into an encoded list" checked={strings} onChange={setStrings} />
					<SwitchRow id="hide-names" label="Hide property and method names" hint="item.price becomes item[…]" checked={properties} onChange={setProperties} />
					<SwitchRow id="hide-top" label="Rename functions of the outer level" hint="Leave this off when HTML or another script calls them" checked={topLevel} onChange={setTopLevel} />
				</div>
			}
		/>
	);
}

function Deobfuscator() {
	const [simplify, setSimplify] = useState(true);
	const [indent, setIndent] = useState<"2" | "4">("2");
	const convert = useCallback(
		async (text: string) => {
			const { code, notes } = await makeReadable(text, { simplify, indent: Number(indent) });
			return { text: code, notes };
		},
		[simplify, indent],
	);
	return (
		<LiveText
			sample={HIDDEN}
			inputLabel="Obfuscated JavaScript"
			outputLabel="Readable JavaScript"
			placeholder="Paste the script"
			convert={convert}
			copyLabel="Copy code"
			saveAs="readable.js"
			saveType="text/javascript;charset=utf-8"
			mono
			start="Make readable"
			file={FILE}
			options={
				<div className="grid gap-4 sm:grid-cols-2">
					<SwitchRow id="readable-simplify" label="Work out constants" hint="Puts word lists back in place and joins split texts" checked={simplify} onChange={setSimplify} />
					<SelectField label="Indentation" value={indent} onChange={setIndent} options={[{ value: "2", label: "2 spaces" }, { value: "4", label: "4 spaces" }]} />
				</div>
			}
		/>
	);
}

export default function BuiltInMarkup({ toolId }: { toolId: string }) {
	return toolId === "javascript-obfuscator" ? <Obfuscator /> : <Deobfuscator />;
}
