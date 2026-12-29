"use client";

import { Film } from "lucide-react";
import { useEffect, useState } from "react";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { formatsNote } from "@/lib/video/formats";
import ChoiceField from "./ChoiceField";
import { VideoJobControls, VideoResultPanel, VideoSourcePanel, useVideoJob } from "./VideoJob";

const SIZES = [["0", "Same as the original"], ["1080", "1080p"], ["720", "720p"], ["480", "480p"], ["360", "360p"]] as const;
const RATES = [["0", "Like the original"], ["8000", "8,000 kbps"], ["4000", "4,000 kbps"], ["2000", "2,000 kbps"], ["1000", "1,000 kbps"], ["500", "500 kbps"]] as const;

export default function VideoConverterTool() {
	const job = useVideoJob("video-converter");
	const { loaded, formats, progress, clearResult } = job;
	const [wanted, setWanted] = useState("");
	const [size, setSize] = useState("0");
	const [rate, setRate] = useState("0");
	const [fps, setFps] = useState("0");
	const [sound, setSound] = useState(true);
	const busy = progress !== null;
	// Turning WebM into MP4 is the usual reason to come here, so MP4 is chosen where the browser can write it.
	const container = wanted || (formats?.some((item) => item.container === "MP4") ? "MP4" : "WebM");

	useEffect(() => clearResult(), [container, size, rate, fps, sound, clearResult]);

	const start = () => {
		if (!loaded) return;
		// "720p" is the shorter side, so that upright videos keep their sharpness too.
		const short = Math.min(loaded.width, loaded.height), limit = Number(size);
		const scale = limit && limit < short ? limit / short : 1;
		void job.run({ container, maxWidth: loaded.width * scale, maxHeight: loaded.height * scale, kbps: Number(rate), fps: Number(fps), sound }, "converted");
	};

	return (
		<ToolShell>
			<VideoSourcePanel job={job} />
			<ToolPanel>
				<ToolSectionTitle title="Convert to" subtitle={formats ? formatsNote(formats) : "Asking the browser which formats it can save"} />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ChoiceField id="convert-format" label="Format" value={container} onChange={setWanted} options={(formats ?? []).map((item) => [item.container, item.container] as const)} disabled={busy || !formats?.length} />
					<ChoiceField id="convert-size" label="Picture size" value={size} onChange={setSize} options={SIZES} hint="A small video is never enlarged" disabled={busy} />
					<ChoiceField id="convert-rate" label="Picture bit rate" value={rate} onChange={setRate} options={RATES} hint="Lower makes a smaller file and a softer picture" disabled={busy} />
					<ChoiceField id="convert-fps" label="Frames per second" value={fps} onChange={setFps} options={[["0", "Like the original"], ["24", "24"], ["25", "25"], ["30", "30"], ["50", "50"], ["60", "60"]]} disabled={busy} />
				</div>
				<div className="flex items-center justify-between gap-4 border-t border-(--color-border) pt-4">
					<Label htmlFor="convert-sound">Keep the sound</Label>
					<Switch id="convert-sound" checked={sound} onCheckedChange={setSound} disabled={busy} />
				</div>
				<VideoJobControls job={job} label="Convert video" icon={<Film aria-hidden="true" className="h-4 w-4" />} seconds={loaded?.seconds ?? 0} onStart={start} />
			</ToolPanel>
			<VideoResultPanel job={job} toolId="video-converter" />
		</ToolShell>
	);
}
