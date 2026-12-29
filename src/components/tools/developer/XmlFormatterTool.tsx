"use client";

import { useCallback, useState } from "react";
import { SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import LiveText from "@/components/tools/text/LiveText";
import { parseXml, printXml } from "@/lib/text/xml-doc";

const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?><catalog><!-- Spring list --><book id="b1" lang="en"><title>Tom &amp; Co.</title><price currency="INR">450.00</price><note>Read <b>chapter 2</b> first.</note></book><book id="b2"><title><![CDATA[1 < 2]]></title><empty/></book></catalog>`;

type Indent = "2" | "4" | "tab" | "0";

export default function XmlFormatterTool() {
	const [indent, setIndent] = useState<Indent>("2");
	const [comments, setComments] = useState(true);
	const convert = useCallback(
		(text: string) => {
			const document = parseXml(text);
			return {
				text: printXml(document, { indent: indent === "tab" ? "\t" : " ".repeat(Number(indent)), comments }),
				notes: [`Well-formed XML with ${document.elements.toLocaleString("en-US")} ${document.elements === 1 ? "element" : "elements"}, ${document.depth} ${document.depth === 1 ? "level" : "levels"} deep.`],
			};
		},
		[indent, comments],
	);

	return (
		<LiveText
			sample={SAMPLE}
			inputLabel="XML to format"
			outputLabel="Formatted XML"
			placeholder="Paste XML, RSS, SVG or a SOAP message"
			convert={convert}
			copyLabel="Copy XML"
			saveAs="formatted.xml"
			saveType="application/xml;charset=utf-8"
			mono
			file={{ title: "Open an XML file", subtitle: "XML, RSS, SVG, XSD, WSDL or KML, up to 20 MB", accept: ".xml,.rss,.atom,.svg,.xsd,.xsl,.xslt,.wsdl,.kml,.gpx,.plist,.config,text/xml,application/xml" }}
			options={
				<div className="grid gap-4 sm:grid-cols-2">
					<SelectField label="Indentation" value={indent} onChange={setIndent} options={[{ value: "2", label: "2 spaces" }, { value: "4", label: "4 spaces" }, { value: "tab", label: "Tab" }, { value: "0", label: "One line (minify)" }]} />
					<SwitchRow id="xml-comments" label="Keep comments" checked={comments} onChange={setComments} />
				</div>
			}
		/>
	);
}
