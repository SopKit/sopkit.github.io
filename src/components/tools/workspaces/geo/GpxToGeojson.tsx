"use client";

import { useMemo, useState } from "react";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { count, Pick, Problem, Toggle } from "@/components/tools/workspaces/csv/parts";
import { decodeXml, type GpxShape, gpxToFeatures, readGpx, writeFeatures } from "@/lib/geo/gpx";
import { TextInputPanel, TextResult, useTextInput } from "./parts";

const EXAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="example" xmlns="http://www.topografix.com/GPX/1/1">
  <wpt lat="46.5935" lon="7.9091"><ele>796</ele><name>Start</name></wpt>
  <trk>
    <name>Valley walk</name>
    <trkseg>
      <trkpt lat="46.5935" lon="7.9091"><ele>796</ele><time>2026-06-14T08:00:00Z</time></trkpt>
      <trkpt lat="46.5912" lon="7.9083"><ele>799</ele><time>2026-06-14T08:04:00Z</time></trkpt>
      <trkpt lat="46.5889" lon="7.9078"><ele>803</ele><time>2026-06-14T08:08:00Z</time></trkpt>
    </trkseg>
  </trk>
</gpx>`;

const SHAPES: [GpxShape, string][] = [
	["lines", "Lines"],
	["points", "One feature per point"],
];

export default function GpxToGeojson() {
	const input = useTextInput(EXAMPLE, "track", decodeXml);
	const [shape, setShape] = useState<GpxShape>("lines");
	const [recorded, setRecorded] = useState(true);

	const { gpx, problem } = useMemo(() => {
		try {
			return { gpx: readGpx(input.source), problem: "" };
		} catch (error) {
			return { gpx: null, problem: error instanceof Error ? error.message : "This GPX file could not be read." };
		}
	}, [input.source]);
	const converted = useMemo(() => (gpx ? gpxToFeatures(gpx, { shape, recorded }) : null), [gpx, shape, recorded]);
	const text = useMemo(() => (converted ? writeFeatures(converted.features) : ""), [converted]);

	const found = useMemo(() => {
		if (!gpx) return "";
		const of = (kind: "trk" | "rte") => gpx.lines.filter((line) => line.kind === kind);
		const points = (kind: "trk" | "rte") => of(kind).reduce((sum, line) => sum + line.segments.reduce((n, s) => n + s.length, 0), 0);
		const parts = [];
		if (of("trk").length > 0) parts.push(`${count(of("trk").length, "track")} with ${count(points("trk"), "point")} in ${count(of("trk").reduce((sum, line) => sum + line.segments.length, 0), "segment")}`);
		if (of("rte").length > 0) parts.push(`${count(of("rte").length, "route")} with ${count(points("rte"), "point")}`);
		if (gpx.waypoints.length > 0) parts.push(count(gpx.waypoints.length, "waypoint"));
		return parts.join(", ") || "No tracks, routes or waypoints";
	}, [gpx]);

	const notes: string[] = [];
	if (gpx?.cutOff) notes.push("The file ends before its closing tag, as happens when a recorder loses power. Everything before the break was converted.");
	if (gpx?.badPoints) notes.push(`${count(gpx.badPoints, "point")} without a usable latitude and longitude left out.`);
	if (converted?.shortSegments) notes.push(`${count(converted.shortSegments, "segment")} with a single point left out, because a line needs two. Choose "One feature per point" to keep ${converted.shortSegments === 1 ? "it" : "them"}.`);

	return (
		<ToolShell>
			<TextInputPanel input={input} id="gpx-input" title="GPX" pick="Choose a GPX file or drop it here" subtitle="GPX 1.0 or 1.1, up to 100 MB" accept=".gpx,.xml,application/gpx+xml,application/xml,text/xml" label="Or paste GPX here" />
			<ToolPanel>
				<ToolSectionTitle title="GeoJSON" />
				<div className="grid grid-cols-1 items-end gap-x-4 gap-y-2 sm:grid-cols-2">
					<Pick id="gpx-shape" label="Write tracks and routes as" value={shape} onChange={(value) => setShape(value as GpxShape)} options={SHAPES} />
					<Toggle id="gpx-recorded" label="Keep times and sensor values" checked={recorded} onChange={setRecorded} />
				</div>
				{problem ? (
					<Problem>{problem}</Problem>
				) : (
					<>
						<div aria-live="polite" className="space-y-1.5 text-sm text-(--color-text-primary)">
							<p><strong>{found}</strong>, written as {count(converted.features.length, "feature")}.</p>
							{notes.map((note) => <p key={note}>{note}</p>)}
						</div>
						{converted.features.length > 0 && <TextResult text={text} label="GeoJSON result" fileName={`${input.name}.geojson`} type="application/geo+json" />}
					</>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
