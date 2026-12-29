"use client";

import { Download, ExternalLink } from "lucide-react";
import { type FormEvent, useState } from "react";
import { ErrorNote } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { readVideoId, THUMBNAILS } from "@/lib/social/youtube-thumbnail";

type Size = { width: number; height: number } | "missing";

export default function YoutubeThumbnailDownloader() {
	const [text, setText] = useState("");
	const [videoId, setVideoId] = useState("");
	const [error, setError] = useState("");
	const [sizes, setSizes] = useState<Record<string, Size>>({});

	const show = (event: FormEvent) => {
		event.preventDefault();
		const id = readVideoId(text);
		setSizes({});
		setVideoId(id);
		setError(id ? "" : text.trim() ? "There is no YouTube video in this link. Copy it from the address bar or the Share button of the video." : "Paste the link of a video first.");
	};

	const save = async (address: string, name: string) => {
		try {
			const response = await fetch(address);
			if (!response.ok) throw new Error("not found");
			const file = URL.createObjectURL(await response.blob());
			const link = document.createElement("a");
			link.href = file;
			link.download = name;
			document.body.appendChild(link);
			link.click();
			link.remove();
			setTimeout(() => URL.revokeObjectURL(file), 10_000);
			setError("");
		} catch {
			setError("The picture could not be saved. Press Open and save it from there with a right-click or a long press.");
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<form onSubmit={show} className="space-y-4">
					<ToolField label="Video link or ID" fieldId="video-link" hint="Links to videos, Shorts, live streams and youtu.be work." value={text} onChange={(event) => setText(event.target.value)} placeholder="https://www.youtube.com/watch?v=…" autoComplete="off" autoCapitalize="off" spellCheck={false} />
					<Button type="submit">Get Thumbnails</Button>
				</form>
				{error && <ErrorNote>{error}</ErrorNote>}
				<p className="text-sm text-(--color-text-secondary)">A thumbnail belongs to the owner of the channel. Ask before you publish it as your own.</p>
			</ToolPanel>
			{videoId && (
				<ToolPanel>
					<ToolSectionTitle>Thumbnails of this video</ToolSectionTitle>
					<ul className="grid gap-4 sm:grid-cols-2">
						{THUMBNAILS.map((item) => {
							const address = `https://img.youtube.com/vi/${videoId}/${item.key}.jpg`;
							const size = sizes[item.key];
							return (
								<li key={`${videoId}-${item.key}`} className="space-y-2">
									<div className="flex aspect-video items-center justify-center overflow-hidden rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted)">
										{size === "missing" ? (
											<p className="p-4 text-center text-sm text-(--color-text-secondary)">YouTube has no picture in this size for this video.</p>
										) : (
											<img
												src={address}
												alt={`Thumbnail, ${item.name}`}
												className="h-full w-full object-contain"
												// For a missing size YouTube sends a grey 120 × 90 picture and not an error.
												onLoad={({ currentTarget: { naturalWidth: width, naturalHeight: height } }) => setSizes((current) => ({ ...current, [item.key]: width === 120 && item.key !== "default" ? "missing" : { width, height } }))}
												onError={() => setSizes((current) => ({ ...current, [item.key]: "missing" }))}
											/>
										)}
									</div>
									<p className="text-sm text-(--color-text-primary)">
										{item.name}
										{size && size !== "missing" ? `: ${size.width} × ${size.height}` : ""}
									</p>
									{size !== "missing" && (
										<div className="flex flex-wrap gap-2">
											<Button type="button" size="sm" variant="outline" aria-label={`Download ${item.name}`} onClick={() => void save(address, `${videoId}-${item.key}.jpg`)}>
												<Download className="h-3.5 w-3.5" aria-hidden="true" /> Download
											</Button>
											<Button size="sm" variant="ghost" asChild>
												<a href={address} target="_blank" rel="noopener noreferrer" aria-label={`Open ${item.name}`}>
													Open <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
												</a>
											</Button>
										</div>
									)}
								</li>
							);
						})}
					</ul>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
