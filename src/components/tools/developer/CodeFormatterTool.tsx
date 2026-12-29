"use client";

import { useCallback, useState } from "react";
import { SelectField } from "@/components/tools/developer/dev-ui";
import LiveText from "@/components/tools/text/LiveText";
import { type CodeIndent, type CodeLanguage, formatCode, guessLanguage, LANGUAGES } from "@/lib/text/format-code";

const SAMPLES: Record<CodeLanguage, string> = {
	json: `{"order":4471,"customer":{"name":"Asha","city":"Pune"},"items":[{"sku":"TEA-250","count":2},{"sku":"CUP-1","count":4}],"paid":true}`,
	html: `<ul class="menu"><li><a href="/tea">Tea</a></li><li><a href="/coffee">Coffee</a></li></ul><p>Open from <b>9</b> to 18.</p>`,
	css: `.menu{display:flex;gap:1rem;list-style:none}.menu a:hover,.menu a:focus-visible{color:#0a5;text-decoration:underline}@media (max-width:600px){.menu{flex-direction:column}}`,
	javascript: `const total=(items)=>items.reduce((sum,{price,count})=>sum+price*count,0);if(total(cart)>500){applyDiscount(cart,{percent:10})}`,
	typescript: `interface Item{sku:string;count:number;price?:number}export function total(items:Item[]):number{return items.reduce((sum,item)=>sum+(item.price??0)*item.count,0)}`,
	sql: `select city, count(*) as orders, sum(total) as revenue from orders where paid = true and total > 100 group by city order by revenue desc limit 5;`,
	xml: `<?xml version="1.0"?><order id="4471"><customer>Asha</customer><items><item sku="TEA-250" count="2"/><item sku="CUP-1" count="4"/></items></order>`,
	yaml: `order:   4471\nitems:\n    -   sku: TEA-250\n        count:   2\n    -   sku: CUP-1\n        count: 4\n# paid online\npaid:   true`,
	markdown: `Orders\n===\n* Tea\n* Cups\n\n|City|Orders|\n|-|-|\n|Pune|12|\n|Delhi|7|`,
};

export default function CodeFormatterTool() {
	const [language, setLanguage] = useState<CodeLanguage | "auto">("auto");
	const [indent, setIndent] = useState<CodeIndent>("2");
	const convert = useCallback(
		async (text: string) => {
			const read = language === "auto" ? guessLanguage(text) : language;
			const label = LANGUAGES.find(({ value }) => value === read)?.label;
			try {
				return { text: await formatCode(text, read, indent), notes: language === "auto" ? [`Read as ${label}. Choose the language yourself if that is wrong.`] : [] };
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				throw new Error(language === "auto" ? `Read as ${label}. ${message}` : message);
			}
		},
		[language, indent],
	);

	return (
		<LiveText
			sample={SAMPLES[language === "auto" ? "json" : language]}
			inputLabel="Code"
			outputLabel="Formatted code"
			placeholder="Paste JSON, HTML, CSS, JavaScript, TypeScript, SQL, XML, YAML or Markdown"
			convert={convert}
			copyLabel="Copy code"
			saveAs={`formatted.${LANGUAGES.find(({ value }) => value === language)?.extension ?? "txt"}`}
			mono
			file={{ title: "Open a code file", subtitle: "Any text file, up to 20 MB", accept: ".json,.html,.htm,.css,.scss,.less,.js,.jsx,.mjs,.ts,.tsx,.sql,.xml,.svg,.yaml,.yml,.md,.txt,text/plain" }}
			options={
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Language" value={language} onChange={setLanguage} options={[{ value: "auto", label: "Detect" }, ...LANGUAGES]} />
					<SelectField label="Indentation" value={indent} onChange={setIndent} options={[{ value: "2", label: "2 spaces" }, { value: "4", label: "4 spaces" }, { value: "tab", label: "Tab" }]} hint={language === "yaml" ? "YAML does not allow tabs, so 2 spaces are used instead." : undefined} />
				</div>
			}
		/>
	);
}
