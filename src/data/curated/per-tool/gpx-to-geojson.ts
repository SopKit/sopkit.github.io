import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert a GPX file from a watch, bike computer or hiking app to GeoJSON that Leaflet, Mapbox, QGIS and other map software can load. Tracks and routes become lines, waypoints become points, and elevation, times and heart rate are kept.

## What goes where

- A track (trk) becomes one LineString. If the recording was paused, each segment stays a separate line inside a MultiLineString, so no straight line is drawn across the gap.
- A route (rte), meaning planned turning points and not a recording, becomes a LineString of its own. The property _gpxType says trk or rte.
- A waypoint (wpt) becomes a Point with its name, symbol, description and links.
- Elevation is the third number of each position, in metres.

GPX writes latitude first, while GeoJSON wants longitude first. The numbers are swapped for you: lat="46.5935" lon="7.9091" in the sample turns into [7.9091, 46.5935, 796].

## Times, heart rate and power

GeoJSON lines have no field for values at each point. They are stored as lists in coordinateProperties, with one entry per position: times, heart, cads for cadence, atemps for temperature, powers. These are the names the open-source toGeoJSON library uses, so code written for it can read them. A missing value is null and the lists stay in step.

If your software cannot read such lists, set Write tracks and routes as to One feature per point. Every recorded position then becomes a Point with its own time, ele, hr and other properties, which is handy for colouring by heart rate or height in QGIS. The file gets several times larger, so use Lines for a simple map.

## File size

A track with 40,000 points, each with time, heart rate and cadence, came to 2.2 MB as lines. If you only need the shape, turn off Keep times and sensor values. The output has one feature per line without further indenting, which keeps it compact and still lets you compare two versions.

## Damaged and unusual files

A recorder that runs out of battery leaves a file without its closing tags. Many programs refuse it. Here everything up to the break is converted, and a note tells you that the end is missing. Points without a usable position are skipped and counted.

Distances, moving averages and simplification are not part of this tool. A track that crosses the 180° meridian in the Pacific is not cut there, so some maps draw a line around the world. FIT and TCX files from sports watches are other formats; export the activity as GPX instead.

## Before you publish a track

The first and last points of a run are often your front door, and the times show when you are out. Delete those points or the times before you put the GeoJSON on a public web map.`,
	features: [
		"Reads GPX 1.0 and 1.1 with tracks, routes and waypoints",
		"Keeps paused segments apart instead of joining them with a line",
		"Carries over elevation, times, heart rate, cadence, temperature and power",
		"Can write each recorded point as its own feature",
		"Rescues the readable part of a file that was cut off",
		"Counts tracks, segments and points so you can check nothing is missing",
	],
	howToUse: {
		name: "How to convert GPX to GeoJSON",
		steps: [
			{ name: "Open the GPX file", text: "Use Choose a GPX file or drop it here, or paste the XML." },
			{ name: "Check the count", text: "The bold line shows the tracks, routes, points and waypoints that were found." },
			{ name: "Choose the form", text: "Keep Lines for drawing a map, or pick One feature per point to analyse single measurements." },
			{ name: "Save the GeoJSON", text: "Turn off Keep times and sensor values if you do not want them in the file, then press Download." },
		],
	},
	faqs: [
		{ question: "Does GeoJSON keep the elevation from GPX?", answer: "Yes, as the third number of each coordinate. Points without an elevation have two numbers." },
		{ question: "Why does my map show the track in the wrong place?", answer: "Usually latitude and longitude were swapped by hand afterwards. GeoJSON positions are longitude first, while Leaflet's own functions take latitude first." },
		{ question: "Can I convert a Strava or Garmin export?", answer: "Yes, if it is a GPX file. Heart rate and cadence in Garmin's track point extension are read. An original .fit file is not supported." },
		{ question: "Why are there several lines in one track?", answer: "Each segment is one uninterrupted recording. Pauses and lost satellite signal start a new one." },
		{ question: "Is my route sent anywhere?", answer: "No. The file is converted inside the browser tab, so your home and training times stay with you." },
	],
	seoDescription: "Convert GPX tracks, routes and waypoints to GeoJSON. Keeps elevation, times and heart rate, as lines or as one feature per point, in your browser.",
};
