"use client";

import { useEffect, useState } from "react";
import { CopyButton, NoteList, ResultHeader } from "@/components/tools/developer/dev-ui";
import { ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { type ScreenReport, screenReport } from "@/lib/dev/screen-info";
import { type Fact, FactList } from "./FactList";

const size = (width: number, height: number) => `${width} × ${height}`;

interface Reading {
	report: ScreenReport;
	facts: Fact[];
	notes: string[];
}

function read(): Reading {
	const isChromium = "userAgentData" in navigator;
	const ratio = window.devicePixelRatio || 1;
	const report = screenReport({ width: screen.width, height: screen.height, ratio, inner: window.innerWidth, outer: window.outerWidth, chromium: isChromium });
	const isMac = /\bMac OS X\b/.test(navigator.userAgent) && navigator.maxTouchPoints < 2;
	const gamut = matchMedia("(color-gamut: p3)").matches ? "Display P3 or wider" : matchMedia("(color-gamut: srgb)").matches ? "sRGB" : "Less than sRGB";
	const facts: Fact[] = [
		{ label: "Shape", value: report.shape, hint: `${((report.width * report.height) / 1e6).toFixed(1)} million pixels` },
		{ label: "Size in CSS pixels", value: size(screen.width, screen.height), hint: "What JavaScript and media queries see, after the display scaling of the system" },
		{ label: "Display scaling", value: `${Math.round(report.scale * 100)} %`, hint: `Device pixel ratio ${report.scale}` },
		{ label: "Browser window", value: size(window.innerWidth, window.innerHeight), hint: "The visible part of the page (viewport), in CSS pixels" },
		{ label: "Usable area", value: size(screen.availWidth, screen.availHeight), hint: "The screen without taskbar, dock or menu bar" },
		{ label: "Orientation", value: screen.width >= screen.height ? "Landscape" : "Portrait" },
		{ label: "Colours", value: gamut, hint: `${screen.colorDepth} bits for each pixel${matchMedia("(dynamic-range: high)").matches ? ", HDR" : ""}` },
	];
	const notes: string[] = [];
	if (report.zoom !== 1) notes.push(`The page seems to be zoomed to about ${Math.round(report.zoom * 100)} %, and this was taken out of the result. Press Ctrl+0 (Cmd+0 on a Mac) to be sure.`);
	else if (!isChromium && !/^(?:1|1\.25|1\.5|1\.75|2|2\.5|3)$/.test(String(Number(ratio.toFixed(2)))) && navigator.maxTouchPoints === 0) notes.push("The page may be zoomed. Press Ctrl+0 (Cmd+0 on a Mac) for the exact numbers.");
	if (isMac && ratio >= 2) notes.push("macOS draws the picture at twice the size chosen under Displays and then fits it to the panel. With \"More Space\" the result is larger than the real panel.");
	if ((screen as Screen & { isExtended?: boolean }).isExtended) notes.push("More than one display is connected. These numbers belong to the one with this window. Move the window to measure another.");
	return { report, facts, notes };
}

export default function ScreenResolutionTool() {
	const [reading, setReading] = useState<Reading | null>(null);

	useEffect(() => {
		let query: MediaQueryList | null = null;
		const update = () => {
			setReading(read());
			// Moving the window to another monitor changes the ratio without a resize.
			query?.removeEventListener("change", update);
			query = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
			query.addEventListener("change", update);
		};
		update();
		window.addEventListener("resize", update);
		return () => {
			window.removeEventListener("resize", update);
			query?.removeEventListener("change", update);
		};
	}, []);

	const summary = reading ? [`Screen resolution: ${size(reading.report.width, reading.report.height)}${reading.report.name ? ` (${reading.report.name})` : ""}`, ...reading.facts.map((fact) => `${fact.label}: ${String(fact.value)}`)].join("\n") : "";
	return (
		<ToolShell>
			<ToolPanel>
				<ResultHeader title="Your screen resolution">
					<CopyButton text={summary} label="Copy all" />
				</ResultHeader>
				<div role="status">
					<p className="font-mono text-3xl font-semibold text-(--color-text-primary) sm:text-4xl">{reading ? size(reading.report.width, reading.report.height) : "Reading…"}</p>
					<p className="mt-1 min-h-5 text-sm text-(--color-text-secondary)">{reading ? `pixels, width × height${reading.report.name ? `. This size is called ${reading.report.name}` : ""}` : ""}</p>
				</div>
				{reading && <FactList facts={reading.facts} />}
				{reading && <NoteList notes={reading.notes} />}
			</ToolPanel>
		</ToolShell>
	);
}
