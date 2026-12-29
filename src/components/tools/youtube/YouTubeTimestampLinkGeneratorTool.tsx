"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { CopyButton, PRE_CLASS } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { formatTime, parseTime, parseVideo, timeLinks } from "@/lib/youtube/links";

export default function YouTubeTimestampLinkGeneratorTool() {
	const [address, setAddress] = useState("https://www.youtube.com/watch?v=jNQXAC9IVRw");
	const [start, setStart] = useState("0:05");
	const [end, setEnd] = useState("");

	const video = parseVideo(address);
	const seconds = start.trim() ? parseTime(start) : (video?.start ?? 0);
	const endSeconds = end.trim() ? parseTime(end) : null;
	const timeError = seconds === null ? "Write the time as 1:30, 1:02:03, 90 or 1h2m3s." : undefined;
	const endError = end.trim() && endSeconds === null ? "Write the time as 1:30, 1:02:03, 90 or 1h2m3s." : endSeconds !== null && seconds !== null && endSeconds <= seconds ? "The stop time has to come after the start." : undefined;
	const links = video && seconds !== null && !endError ? timeLinks(video.id, seconds, endSeconds) : null;
	const versions = [
		{ name: "Short link", hint: "For chats and posts.", text: links?.short ?? "" },
		{ name: "Full link", hint: "The same moment, with the whole address.", text: links?.full ?? "" },
		{ name: "Time to type in a comment", hint: "YouTube turns it into a link under the same video.", text: links?.written ?? "" },
		{ name: endSeconds ? "Clip from start to stop" : "Player without the YouTube page", hint: endSeconds ? "For the address in an embed code. Only the embedded player can stop by itself." : "For the address in an embed code.", text: links?.embed ?? "" },
	];

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField
					label="YouTube link"
					value={address}
					onChange={(event) => setAddress(event.target.value)}
					autoComplete="off"
					spellCheck={false}
					error={address.trim() && !video ? "No video found in this. Paste the address of a video, a Short or a live stream." : undefined}
				/>
				<div className="grid grid-cols-2 gap-4">
					<ToolField label="Start at" value={start} onChange={(event) => setStart(event.target.value)} placeholder={video?.start ? formatTime(video.start) : "1:30"} autoComplete="off" error={timeError} hint={seconds ? `${seconds} seconds` : "From the beginning"} />
					<ToolField label="Stop at (optional)" value={end} onChange={(event) => setEnd(event.target.value)} placeholder="2:15" autoComplete="off" error={endError} />
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title={links && seconds ? `Links that start at ${formatTime(seconds)}` : "Links"} />
				<ul className="space-y-4">
					{versions.map((version) => (
						<li key={version.name} className="space-y-1.5">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<p className="min-w-0 text-sm">
									<span className="font-semibold">{version.name}</span> <span className="text-(--color-text-secondary)">{version.hint}</span>
								</p>
								<CopyButton text={version.text} ariaLabel={`Copy: ${version.name}`} />
							</div>
							<pre className={PRE_CLASS}>{version.text || (video ? "Correct the time above." : "Paste a link above.")}</pre>
						</li>
					))}
				</ul>
				{links && (
					<a href={links.full} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4">
						Open the moment in a new tab <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
					</a>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
