"use client";

import { Scissors } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { parseTime } from "@/lib/gif/video-gif";
import { formatsNote } from "@/lib/video/formats";
import { cropBox } from "@/lib/video/reencode";
import ChoiceField from "./ChoiceField";
import { VideoJobControls, VideoResultPanel, VideoSourcePanel, useVideoJob } from "./VideoJob";

const SHAPES = ["1:1", "9:16", "4:5", "16:9", "4:3"];
const SPEEDS = [["0.25", "0.25x, four times slower"], ["0.5", "0.5x"], ["0.75", "0.75x"], ["1", "1x, unchanged"], ["1.25", "1.25x"], ["1.5", "1.5x"], ["2", "2x"], ["4", "4x"]] as const;
const TURNS = [["0", "Not turned"], ["90", "Quarter turn right"], ["180", "Upside down"], ["270", "Quarter turn left"]] as const;
const NO_CROP = { left: "0", right: "0", top: "0", bottom: "0" };
const SIDES = ["left", "right", "top", "bottom"] as const;

const plain = (seconds: number) => String(Math.round(seconds * 100) / 100);

export default function VideoEditorTool() {
	const job = useVideoJob("video-editor");
	const { loaded, formats, progress, clearResult } = job;
	const [startText, setStartText] = useState("0");
	const [endText, setEndText] = useState("0");
	const [edges, setEdges] = useState(NO_CROP);
	const [turn, setTurn] = useState("0");
	const [mirror, setMirror] = useState(false);
	const [speed, setSpeed] = useState("1");
	const [sound, setSound] = useState(true);
	const [wanted, setWanted] = useState("");
	const player = useRef<HTMLVideoElement>(null);
	const busy = progress !== null;
	const container = wanted || formats?.[0]?.container || "";

	const [shown, setShown] = useState(loaded);
	if (shown !== loaded) {
		// Another video starts with its whole length and picture.
		setShown(loaded);
		setStartText("0");
		setEndText(loaded ? plain(loaded.seconds) : "0");
		setEdges(NO_CROP);
	}
	useEffect(() => clearResult(), [startText, endText, edges, turn, mirror, speed, sound, container, clearResult]);

	const plan = useMemo(() => {
		const errors: { start?: string; end?: string; crop?: string } = {};
		const start = parseTime(startText), end = parseTime(endText);
		if (start === null) errors.start = "Enter seconds, such as 2.5, or 1:05.";
		else if (loaded && start >= loaded.seconds) errors.start = `The video is ${plain(loaded.seconds)} s long.`;
		if (end === null) errors.end = "Enter seconds, such as 7.5, or 1:10.";
		else if (loaded && start !== null && end <= start) errors.end = "The end must be later than the start.";
		const [left, right, top, bottom] = SIDES.map((side) => Number(edges[side]));
		const crop = loaded ? { x: left, y: top, width: loaded.width - left - right, height: loaded.height - top - bottom } : null;
		if (SIDES.some((side) => !edges[side].trim() || !(Number(edges[side]) >= 0))) errors.crop = "Enter 0 or more pixels on every side.";
		else if (crop && (crop.width < 16 || crop.height < 16)) errors.crop = "That cuts off too much. At least 16 × 16 pixels have to stay.";
		const ready = loaded && crop && start !== null && end !== null && !Object.keys(errors).length;
		return { errors, crop, ready: ready ? { start, end: Math.min(end, loaded.seconds), crop } : null };
	}, [loaded, startText, endText, edges]);
	const { errors, ready, crop } = plan;

	const chooseShape = useCallback((shape: string) => {
		if (!loaded) return;
		const [wide, high] = shape.split(":").map(Number);
		const box = cropBox(loaded.width, loaded.height, wide / high);
		const left = Math.round(box.x), top = Math.round(box.y);
		setEdges({ left: String(left), right: String(loaded.width - left - Math.round(box.width)), top: String(top), bottom: String(loaded.height - top - Math.round(box.height)) });
	}, [loaded]);

	const seek = (seconds: number) => {
		if (player.current) player.current.currentTime = seconds;
	};
	const here = (apply: (text: string) => void) => {
		if (player.current) apply(plain(player.current.currentTime));
	};
	const length = ready ? (ready.end - ready.start) / Number(speed) : 0;
	const cropped = crop && !errors.crop && SIDES.some((side) => Number(edges[side]) > 0);

	const save = () => {
		if (ready) void job.run({ ...ready, angle: Number(turn), flipX: mirror, speed: Number(speed), sound, container }, "edited");
	};

	return (
		<ToolShell>
			<VideoSourcePanel job={job} player={player}>
				{cropped && loaded && (
					<div
						aria-hidden="true"
						data-testid="crop-frame"
						className="pointer-events-none absolute border-2 border-white shadow-[0_0_0_9999px_rgb(0_0_0/0.6)] [clip-path:inset(-9999px)]"
						style={{ left: `${(crop.x / loaded.width) * 100}%`, top: `${(crop.y / loaded.height) * 100}%`, width: `${(crop.width / loaded.width) * 100}%`, height: `${(crop.height / loaded.height) * 100}%` }}
					/>
				)}
			</VideoSourcePanel>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Trim" />
						{loaded && (
							<Slider
								aria-label="Part to keep"
								min={0}
								max={loaded.seconds}
								step={0.05}
								disabled={busy}
								value={ready ? [ready.start, ready.end] : [0, loaded.seconds]}
								onValueChange={([start, end]) => {
									const moved = plain(start) === startText ? end : start;
									setStartText(plain(start));
									setEndText(plain(end));
									seek(moved);
								}}
							/>
						)}
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div className="space-y-2">
								<ToolField label="Start (seconds or m:ss)" inputMode="decimal" value={startText} onChange={(event) => setStartText(event.target.value)} error={errors.start} disabled={busy} />
								<Button type="button" size="sm" variant="outline" disabled={!loaded || busy} onClick={() => here(setStartText)}>Start here</Button>
							</div>
							<div className="space-y-2">
								<ToolField label="End (seconds or m:ss)" inputMode="decimal" value={endText} onChange={(event) => setEndText(event.target.value)} error={loaded ? errors.end : undefined} disabled={busy} />
								<Button type="button" size="sm" variant="outline" disabled={!loaded || busy} onClick={() => here(setEndText)}>End here</Button>
							</div>
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Crop" subtitle="Pixels to cut off each side. A shape button fills them in; move the frame by taking from one side and giving to the other." />
						<div className="flex flex-wrap gap-2">
							{SHAPES.map((shape) => (
								<Button key={shape} type="button" size="sm" variant="outline" disabled={!loaded || busy} onClick={() => chooseShape(shape)}>{shape}</Button>
							))}
							<Button type="button" size="sm" variant="outline" disabled={!loaded || busy} onClick={() => setEdges(NO_CROP)}>Whole picture</Button>
						</div>
						<div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
							{SIDES.map((side) => (
								<ToolField key={side} label={side[0].toUpperCase() + side.slice(1)} type="number" inputMode="numeric" min={0} step={1} value={edges[side]} onChange={(event) => setEdges((all) => ({ ...all, [side]: event.target.value }))} disabled={busy} />
							))}
						</div>
						{errors.crop && <p role="alert" className="text-sm text-(--color-text-error)">{errors.crop}</p>}
						{loaded && crop && !errors.crop && <p className="text-sm text-(--color-text-secondary)">{Math.round(crop.width)} × {Math.round(crop.height)} pixels stay.</p>}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Picture and sound" />
						<ChoiceField id="edit-turn" label="Turn" value={turn} onChange={setTurn} options={TURNS} disabled={busy} />
						<ChoiceField id="edit-speed" label="Speed" value={speed} onChange={setSpeed} options={SPEEDS} disabled={busy} />
						<div className="flex items-center justify-between gap-4">
							<Label htmlFor="edit-mirror">Mirror left and right</Label>
							<Switch id="edit-mirror" checked={mirror} onCheckedChange={setMirror} disabled={busy} />
						</div>
						<div className="flex items-center justify-between gap-4">
							<Label htmlFor="edit-sound">Keep the sound</Label>
							<Switch id="edit-sound" checked={sound} onCheckedChange={setSound} disabled={busy} />
						</div>
						<ChoiceField id="edit-format" label="Save as" value={container} onChange={setWanted} options={(formats ?? []).map((item) => [item.container, item.container] as const)} hint={formats ? formatsNote(formats) : undefined} disabled={busy || !formats?.length} />
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
			<ToolPanel>
				{ready && <p role="status" className="text-sm text-(--color-text-secondary)">The result will be {length.toFixed(2)} s long.</p>}
				<VideoJobControls job={job} label="Save video" icon={<Scissors aria-hidden="true" className="h-4 w-4" />} seconds={length} onStart={save} disabled={!ready} />
			</ToolPanel>
			<VideoResultPanel job={job} toolId="video-editor" />
		</ToolShell>
	);
}
