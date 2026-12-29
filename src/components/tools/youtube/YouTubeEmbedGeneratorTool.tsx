"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { CopyButton, PRE_CLASS, ResultHeader, SelectField, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { embedAddress, embedCode, formatTime, parseTime, parseVideo } from "@/lib/youtube/links";

type Size = "responsive" | "560x315" | "640x360" | "853x480" | "1280x720" | "vertical";
const SIZES: { value: Size; label: string }[] = [
	{ value: "responsive", label: "Fill the width of the page (16:9)" },
	{ value: "560x315", label: "560 × 315" },
	{ value: "640x360", label: "640 × 360" },
	{ value: "853x480", label: "853 × 480" },
	{ value: "1280x720", label: "1280 × 720" },
	{ value: "vertical", label: "Vertical, for Shorts (315 × 560)" },
];

export default function YouTubeEmbedGeneratorTool() {
	const [address, setAddress] = useState("https://www.youtube.com/watch?v=jNQXAC9IVRw");
	const [title, setTitle] = useState("Me at the zoo");
	const [start, setStart] = useState("");
	const [end, setEnd] = useState("");
	const [size, setSize] = useState<Size>("responsive");
	const [privacy, setPrivacy] = useState(true);
	const [controls, setControls] = useState(true);
	const [captions, setCaptions] = useState(false);
	const [loop, setLoop] = useState(false);
	const [autoplay, setAutoplay] = useState(false);
	const [withPlaylist, setWithPlaylist] = useState(true);
	/** The player loads from YouTube only after the visitor asks for it. */
	const [previewed, setPreviewed] = useState("");

	const video = parseVideo(address);
	const startSeconds = start.trim() ? parseTime(start) : (video?.start ?? 0);
	const endSeconds = end.trim() ? parseTime(end) : null;
	const startError = startSeconds === null ? "Write a time such as 90, 1:30 or 1h2m3s." : "";
	const endError = end.trim() && endSeconds === null ? "Write a time such as 90, 1:30 or 1h2m3s." : endSeconds !== null && endSeconds <= (startSeconds ?? 0) ? "The end has to come after the start." : "";
	const isValid = video !== null && !startError && !endError;

	const [width, height] = size === "responsive" ? [16, 9] : size === "vertical" ? [315, 560] : size.split("x").map(Number);
	const source = isValid
		? embedAddress({ id: video.id, start: startSeconds ?? 0, end: endSeconds, playlist: withPlaylist ? video.playlist : null, privacy, controls, loop, autoplay, captions })
		: "";
	const code = source ? embedCode(source, { responsive: size === "responsive", width, height, title }) : "";

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolField
							label="YouTube link, video ID or old embed code"
							value={address}
							onChange={(event) => setAddress(event.target.value)}
							autoComplete="off"
							spellCheck={false}
							error={address.trim() && !video ? "No video found in this. Paste the address of a video, a Short or a live stream." : undefined}
							hint="A start time inside the link is used unless you type one below."
						/>
						<ToolField label="Title of the video" value={title} onChange={(event) => setTitle(event.target.value)} autoComplete="off" hint="Screen readers announce it when they reach the player." />
						<div className="grid grid-cols-2 gap-4">
							<ToolField label="Start at" value={start} onChange={(event) => setStart(event.target.value)} placeholder={video?.start ? formatTime(video.start) : "0:00"} autoComplete="off" error={startError || undefined} />
							<ToolField label="Stop at" value={end} onChange={(event) => setEnd(event.target.value)} placeholder="the end" autoComplete="off" error={endError || undefined} />
						</div>
						<SelectField label="Size" value={size} onChange={setSize} options={SIZES} />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Player" />
						<SwitchRow id="embed-privacy" label="Privacy-enhanced mode" hint="Uses youtube-nocookie.com, so the view does not shape what YouTube recommends to your visitor." checked={privacy} onChange={setPrivacy} />
						<SwitchRow id="embed-controls" label="Show the player controls" checked={controls} onChange={setControls} />
						<SwitchRow id="embed-captions" label="Captions on from the start" hint="Works when the video has captions." checked={captions} onChange={setCaptions} />
						<SwitchRow id="embed-loop" label="Repeat" checked={loop} onChange={setLoop} />
						<SwitchRow id="embed-autoplay" label="Start by itself, without sound" hint="Browsers block a video that starts with sound. These plays do not count as views." checked={autoplay} onChange={setAutoplay} />
						{video?.playlist && <SwitchRow id="embed-list" label="Go on with the playlist in the link" checked={withPlaylist} onChange={setWithPlaylist} />}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ResultHeader title="Code for your page">
							<CopyButton text={code} label="Copy code" />
						</ResultHeader>
						<pre className={PRE_CLASS} tabIndex={0}>
							{code || "The code appears here when the link is right."}
						</pre>
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">
							Paste it in the HTML view of your page or in a Custom HTML block. If your page shows error 153, a rule on your site removes the referrer: keep the referrerpolicy part of this code.
						</p>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Preview" subtitle="Loads the player from YouTube when you press the button." />
						{previewed && previewed === source ? (
							<div className={size === "vertical" ? "mx-auto aspect-[9/16] max-w-60" : "aspect-video w-full"}>
								<iframe key={source} src={source} title={`Preview of ${title || "the video"}`} className="h-full w-full rounded-(--radius-container)" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
							</div>
						) : (
							<Button type="button" variant="outline" disabled={!source} onClick={() => setPreviewed(source)}>
								<Play className="h-4 w-4" aria-hidden="true" />
								{previewed ? "Show the new version" : "Show the player"}
							</Button>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
