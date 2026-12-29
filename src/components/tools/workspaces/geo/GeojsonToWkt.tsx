"use client";

import { useMemo, useState } from "react";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { count, Pick, Problem, Toggle } from "@/components/tools/workspaces/csv/parts";
import { writeCsv } from "@/lib/csv/table";
import { convertToWkt, decodeGeojson, readGeojson, type WktFormat } from "@/lib/geo/wkt";
import { TextInputPanel, TextResult, useTextInput } from "./parts";

const EXAMPLE = `{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "Louvre" },
      "geometry": { "type": "Point", "coordinates": [2.3376, 48.8606] }
    },
    {
      "type": "Feature",
      "properties": { "name": "Tuileries Garden" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[2.3228, 48.8642], [2.3306, 48.8616], [2.3318, 48.8634], [2.324, 48.866], [2.3228, 48.8642]]]
      }
    }
  ]
}`;

const FORMATS: [WktFormat, string][] = [
	["lines", "One geometry per line"],
	["collection", "One GEOMETRYCOLLECTION"],
	["csv", "CSV with the properties"],
];
const FEATURE = ["feature", "features"] as const;

export default function GeojsonToWkt() {
	const input = useTextInput(EXAMPLE, "geometries", decodeGeojson);
	const [format, setFormat] = useState<WktFormat>("lines");
	const [flat, setFlat] = useState(false);
	const [ewkt, setEwkt] = useState(false);

	const { data, problem } = useMemo(() => {
		try {
			return { data: readGeojson(input.source), problem: "" };
		} catch (error) {
			return { data: null, problem: error instanceof Error ? error.message : "This GeoJSON could not be read." };
		}
	}, [input.source]);
	const srid = data?.crs ? (/EPSG:.*?:?(\d{4,6})$/i.exec(data.crs)?.[1] ?? "") : "4326";
	const result = useMemo(() => (data ? convertToWkt(data.rows, { format, flat, srid: ewkt ? srid : "" }) : null), [data, format, flat, ewkt, srid]);
	const text = useMemo(() => (result ? (format === "csv" ? writeCsv(result.table, { delimiter: ",", newline: "\n", bom: false }) : result.text) : ""), [result, format]);

	const notes: string[] = [];
	if (result) {
		if (result.withoutGeometry > 0) notes.push(`${count(result.withoutGeometry, ...FEATURE)} without a geometry ${format === "csv" ? "kept with an empty wkt cell" : "left out"}.`);
		if (data.crs) notes.push(`The file names the coordinate system ${data.crs}. WKT does not store it, so set it when you import. The numbers are copied unchanged.`);
		if (result.outside > 0) notes.push(`${count(result.outside, "geometry", "geometries")} with coordinates beyond ±180 or ±90. These are not longitude and latitude in degrees, or their order is swapped. They are copied unchanged.`);
		if (result.uneven > 0) notes.push(`${count(result.uneven, "geometry", "geometries")} written without elevation, because only some of the positions have one.`);
		if (result.extra > 0) notes.push(`${count(result.extra, "geometry", "geometries")} with more than three numbers per position. Only the first three are used.`);
	}

	return (
		<ToolShell>
			<TextInputPanel input={input} id="geojson-input" title="GeoJSON" pick="Choose a GeoJSON file or drop it here" subtitle="GeoJSON, or one feature per line, up to 100 MB" accept=".geojson,.json,.geojsonl,.ndjson,application/geo+json,application/json" label="Or paste GeoJSON here" />
			<ToolPanel>
				<ToolSectionTitle title="WKT" />
				<div className="grid grid-cols-1 items-end gap-x-4 gap-y-2 sm:grid-cols-3">
					<Pick id="wkt-format" label="Output" value={format} onChange={(value) => setFormat(value as WktFormat)} options={FORMATS} />
					<Toggle id="wkt-flat" label="Leave out elevation" checked={flat} onChange={setFlat} />
					<Toggle id="wkt-srid" label="Add SRID for PostGIS" checked={ewkt} onChange={setEwkt} />
				</div>
				{problem ? (
					<Problem>{problem}</Problem>
				) : (
					<>
						<div aria-live="polite" className="space-y-1.5 text-sm text-(--color-text-primary)">
							<p><strong>{count(result.written, "geometry", "geometries")}</strong> converted from {count(data.rows.length, ...FEATURE)}.</p>
							{notes.map((note) => <p key={note}>{note}</p>)}
						</div>
						{result.broken.length > 0 && (
							<Problem>
								{count(result.broken.length, ...FEATURE)} could not be converted and {result.broken.length === 1 ? "is" : "are"} left out. {result.broken.slice(0, 5).join(" ")}{result.broken.length > 5 && " …"}
							</Problem>
						)}
						{text && <TextResult text={text} label="WKT result" fileName={`${input.name}.${format === "csv" ? "csv" : "wkt"}`} type={format === "csv" ? "text/csv" : "text/plain"} />}
					</>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
