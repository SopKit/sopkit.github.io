"use client";

import { useCallback } from "react";
import LiveText from "@/components/tools/text/LiveText";
import { readJson, reprint } from "@/lib/text/json-doc";

const SAMPLE = `{
  "order": 12345678901234567890,
  "customer": "Ada & Sons",
  "total": 24.50,
  "lines": [
    { "sku": "A-7", "count": 2 },
    { "sku": "B-3", "count": 1 }
  ]
}`;

const size = (text: string) => new TextEncoder().encode(text).length;

export default function JSONMinifierTool() {
	const convert = useCallback((text: string) => {
		readJson(text);
		const small = reprint(text, "");
		const [before, after] = [size(text), size(small)];
		return { text: small, notes: [`${before.toLocaleString("en-US")} bytes before, ${after.toLocaleString("en-US")} bytes after${after < before ? `: ${(((before - after) / before) * 100).toFixed(1)}% smaller` : ""}.`] };
	}, []);
	return (
		<LiveText
			sample={SAMPLE}
			inputLabel="JSON"
			outputLabel="Minified JSON"
			placeholder="Paste JSON"
			convert={convert}
			file={{ title: "Open a JSON file", subtitle: "JSON or TXT, up to 20 MB", accept: ".json,.geojson,.webmanifest,application/json,text/plain" }}
			copyLabel="Copy JSON"
			saveAs="minified.json"
			saveType="application/json"
			mono
		/>
	);
}
