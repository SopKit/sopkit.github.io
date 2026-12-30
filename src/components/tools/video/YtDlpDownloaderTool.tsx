"use client";

import * as React from "react";
import {
	Check,
	ClipboardPaste,
	Copy,
	Download,
	FileText,
	Film,
	Image as ImageIcon,
	ListVideo,
	Loader2,
	Music,
	Scissors,
	Server,
	SlidersHorizontal,
	Sparkles,
	Subtitles,
} from "lucide-react";
import { toast } from "sonner";
import { SERVER_SILENT, SOPKIT_MEDIA_API_URL } from "@/constants/config";
import {
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export type DownloaderPlatform =
	| "youtube"
	| "youtube-mp3"
	| "youtube-transcript"
	| "youtube-playlist"
	| "instagram"
	| "tiktok"
	| "twitter"
	| "facebook"
	| "reddit"
	| "pinterest"
	| "vimeo"
	| "soundcloud"
	| "twitch"
	| "universal";

interface PlatformMeta {
	title: string;
	placeholder: string;
	sampleUrl: string;
	defaultTab: DownloadTab;
	defaultPlaylist?: boolean;
	hint: string;
}

type DownloadTab = "video" | "audio" | "streams" | "subtitles" | "thumbnails";

const PLATFORM_META: Record<DownloaderPlatform, PlatformMeta> = {
	youtube: {
		title: "YouTube Video Downloader (yt-dlp)",
		placeholder: "https://www.youtube.com/watch?v=... or Shorts / youtu.be link",
		sampleUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
		defaultTab: "video",
		hint: "Supports 4K/1080p/720p MP4 & WebM muxing, MP3/FLAC/WAV audio extraction, timestamp trimming, chapters, SponsorBlock removal, subtitles, and playlists.",
	},
	"youtube-mp3": {
		title: "YouTube to MP3 & Audio Extractor",
		placeholder: "https://www.youtube.com/watch?v=... or Music link",
		sampleUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
		defaultTab: "audio",
		hint: "Extracts audio with ffmpeg up to 320 kbps MP3, M4A, Opus, WAV, or lossless FLAC with cover art and ID3 tags.",
	},
	"youtube-transcript": {
		title: "YouTube Subtitles & Transcript Downloader",
		placeholder: "https://www.youtube.com/watch?v=...",
		sampleUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
		defaultTab: "subtitles",
		hint: "Inspects manual and auto-generated caption tracks in all available languages and downloads clean SRT, VTT, or plain-text transcripts.",
	},
	"youtube-playlist": {
		title: "YouTube Playlist Downloader",
		placeholder: "https://www.youtube.com/playlist?list=...",
		sampleUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
		defaultTab: "video",
		defaultPlaylist: true,
		hint: "Lists up to 50 tracks or playlist items so you can inspect formats and download selected videos or MP3 audio tracks one by one.",
	},
	instagram: {
		title: "Instagram Reels, Posts & Carousel Downloader",
		placeholder: "https://www.instagram.com/reel/... or /p/... URL",
		sampleUrl: "https://www.instagram.com/reel/",
		defaultTab: "video",
		defaultPlaylist: true,
		hint: "Fetches public Instagram Reels, videos, IGTV clips, audio tracks, and multi-item photo/video carousels via yt-dlp.",
	},
	tiktok: {
		title: "TikTok Video & Audio Downloader",
		placeholder: "https://www.tiktok.com/@user/video/...",
		sampleUrl: "https://www.tiktok.com/",
		defaultTab: "video",
		hint: "Saves public TikTok clips as MP4 or extracts the trending sound into MP3 / M4A.",
	},
	twitter: {
		title: "X (Twitter) Video & GIF Downloader",
		placeholder: "https://x.com/username/status/...",
		sampleUrl: "https://x.com/",
		defaultTab: "video",
		hint: "Downloads X / Twitter post videos, multi-bitrate MP4 streams, and GIF animations.",
	},
	facebook: {
		title: "Facebook Video & Reels Downloader",
		placeholder: "https://www.facebook.com/watch/?v=... or /reel/...",
		sampleUrl: "https://www.facebook.com/",
		defaultTab: "video",
		hint: "Fetches public Facebook Watch videos and Reels with HD quality selection and MP3 audio extraction.",
	},
	reddit: {
		title: "Reddit Video & Audio Mux Downloader",
		placeholder: "https://www.reddit.com/r/.../comments/...",
		sampleUrl: "https://www.reddit.com/",
		defaultTab: "video",
		hint: "Automatically merges Reddit DASH v.redd.it video and separate audio tracks using ffmpeg into one playable MP4.",
	},
	pinterest: {
		title: "Pinterest Video & Pin Media Downloader",
		placeholder: "https://www.pinterest.com/pin/...",
		sampleUrl: "https://www.pinterest.com/",
		defaultTab: "video",
		hint: "Extracts original MP4 video streams and cover thumbnails from public Pinterest Idea Pins and Video Pins.",
	},
	vimeo: {
		title: "Vimeo HD Video & Audio Downloader",
		placeholder: "https://vimeo.com/...",
		sampleUrl: "https://vimeo.com/",
		defaultTab: "video",
		hint: "Downloads public Vimeo videos up to native source quality alongside WebVTT/SRT captions and thumbnails.",
	},
	soundcloud: {
		title: "SoundCloud MP3 & Track Downloader",
		placeholder: "https://soundcloud.com/artist/track",
		sampleUrl: "https://soundcloud.com/",
		defaultTab: "audio",
		hint: "Downloads public SoundCloud tracks and sets to MP3, M4A, Opus, WAV, or FLAC with artwork metadata embedded.",
	},
	twitch: {
		title: "Twitch Clip & VOD Downloader",
		placeholder: "https://www.twitch.tv/.../clip/... or /videos/...",
		sampleUrl: "https://www.twitch.tv/",
		defaultTab: "video",
		hint: "Saves Twitch clips and VOD segments with start/end timestamp cutting.",
	},
	universal: {
		title: "Universal Video & Media Downloader (yt-dlp)",
		placeholder: "Paste a YouTube, Instagram, TikTok, Reddit, X, Vimeo, or 1000+ site URL...",
		sampleUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
		defaultTab: "video",
		hint: "Powered by live yt-dlp + ffmpeg backend for over 1,000 public video and audio extractors with full format control.",
	},
};

interface FormatInfo {
	formatId: string;
	ext: string;
	resolution: string;
	height: number | null;
	width: number | null;
	fps: number | null;
	vcodec: string;
	acodec: string;
	hasVideo: boolean;
	hasAudio: boolean;
	filesize: number | null;
	abr: number | null;
	tbr: number | null;
	note: string;
}

interface CaptionInfo {
	lang: string;
	label: string;
	formats: string[];
}

interface ChapterInfo {
	title: string;
	startTime: number;
	endTime: number;
}

interface CollectionEntry {
	index: number;
	id: string;
	title: string;
	url: string;
	duration: number | null;
	durationString: string;
	thumbnail: string;
	uploader: string;
}

interface MediaInfoResponse {
	type: "video" | "playlist" | "carousel";
	id: string;
	extractor: string;
	title: string;
	description?: string;
	uploader?: string;
	channelUrl?: string;
	webpageUrl?: string;
	duration?: number | null;
	durationString?: string;
	uploadDate?: string;
	viewCount?: number | null;
	likeCount?: number | null;
	commentCount?: number | null;
	isLive?: boolean;
	thumbnail?: string;
	thumbnails?: Array<{ url: string; width: number | null; height: number | null; id: string }>;
	chapters?: ChapterInfo[];
	subtitles?: CaptionInfo[];
	autoCaptions?: CaptionInfo[];
	formats?: FormatInfo[];
	count?: number;
	entries?: CollectionEntry[];
}

interface RateMeta {
	limit?: string;
	remaining?: string;
	reset?: string;
}

function formatBytes(bytes: number | null | undefined): string {
	if (!bytes || bytes <= 0) return "—";
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
	if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatDuration(sec: number | null | undefined): string {
	if (sec == null || !Number.isFinite(sec)) return "—";
	const total = Math.max(0, Math.round(sec));
	const h = Math.floor(total / 3600);
	const m = Math.floor((total % 3600) / 60);
	const s = total % 60;
	if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
	return `${m}:${String(s).padStart(2, "0")}`;
}

function formatTimeInput(sec: number): string {
	const total = Math.max(0, Math.floor(sec));
	const h = Math.floor(total / 3600);
	const m = Math.floor((total % 3600) / 60);
	const s = total % 60;
	if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
	return `${m}:${String(s).padStart(2, "0")}`;
}

function readRateHeaders(headers: Headers): RateMeta | null {
	const limit = headers.get("x-ratelimit-limit");
	const remaining = headers.get("x-ratelimit-remaining");
	const reset = headers.get("x-ratelimit-reset");
	if (!limit && !remaining) return null;
	return { limit: limit || undefined, remaining: remaining || undefined, reset: reset || undefined };
}

export default function YtDlpDownloaderTool({ platform = "universal" }: { platform?: DownloaderPlatform }) {
	const meta = PLATFORM_META[platform] || PLATFORM_META.universal;
	const apiBase = SOPKIT_MEDIA_API_URL.replace(/\/+$/, "");

	const [url, setUrl] = React.useState("");
	const [includePlaylist, setIncludePlaylist] = React.useState(Boolean(meta.defaultPlaylist));
	const [activeTab, setActiveTab] = React.useState<DownloadTab>(meta.defaultTab);
	const [loadingInfo, setLoadingInfo] = React.useState(false);
	const [info, setInfo] = React.useState<MediaInfoResponse | null>(null);
	const [error, setError] = React.useState("");
	const [rateMeta, setRateMeta] = React.useState<RateMeta | null>(null);

	// Download settings
	const [quality, setQuality] = React.useState("1080");
	const [container, setContainer] = React.useState("mp4");
	const [audioFormat, setAudioFormat] = React.useState("mp3");
	const [audioBitrate, setAudioBitrate] = React.useState("192");
	const [startTime, setStartTime] = React.useState("");
	const [endTime, setEndTime] = React.useState("");
	const [embedMetadata, setEmbedMetadata] = React.useState(true);
	const [embedThumbnail, setEmbedThumbnail] = React.useState(true);
	const [embedSubs, setEmbedSubs] = React.useState(false);
	const [sponsorblock, setSponsorblock] = React.useState(false);
	const [subLang, setSubLang] = React.useState("en");

	// Subtitle preview state
	const [subFormat, setSubFormat] = React.useState<"srt" | "vtt" | "txt">("txt");
	const [subPreview, setSubPreview] = React.useState("");
	const [subLoading, setSubLoading] = React.useState(false);
	const [copiedTranscript, setCopiedTranscript] = React.useState(false);

	// Download progress state
	const [downloadingLabel, setDownloadingLabel] = React.useState<string | null>(null);
	const [downloadedBytes, setDownloadedBytes] = React.useState(0);
	const [expectedBytes, setExpectedBytes] = React.useState<number | null>(null);
	const abortRef = React.useRef<AbortController | null>(null);

	React.useEffect(() => {
		return () => abortRef.current?.abort();
	}, []);

	const inspectMedia = async (overrideUrl?: string, forcePlaylist?: boolean) => {
		const target = (overrideUrl ?? url).trim();
		if (!target) {
			setError("Paste a public media URL first.");
			return;
		}
		if (overrideUrl) setUrl(overrideUrl);
		setLoadingInfo(true);
		setError("");
		setSubPreview("");
		try {
			const res = await fetch(`${apiBase}/v1/media/info`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ url: target, playlist: forcePlaylist ?? includePlaylist }),
			});
			const rMeta = readRateHeaders(res.headers);
			if (rMeta) setRateMeta(rMeta);
			const data = (await res.json()) as MediaInfoResponse & { error?: string };
			if (!res.ok) throw new Error(data.error || `Inspection failed (HTTP ${res.status})`);
			setInfo(data);
			const firstSub = data.subtitles?.[0]?.lang || data.autoCaptions?.[0]?.lang;
			if (firstSub) setSubLang(firstSub);
			toast.success(`Loaded ${data.extractor} metadata`);
		} catch (err) {
			const msg = err instanceof TypeError ? SERVER_SILENT : err instanceof Error ? err.message : "Could not inspect this URL.";
			setError(msg);
			toast.error(msg);
		} finally {
			setLoadingInfo(false);
		}
	};

	const triggerBlobDownload = async (requestUrl: string, fallbackName: string, label: string) => {
		abortRef.current?.abort();
		const controller = new AbortController();
		abortRef.current = controller;
		setDownloadingLabel(label);
		setDownloadedBytes(0);
		setExpectedBytes(null);
		setError("");

		try {
			const res = await fetch(requestUrl, { signal: controller.signal });
			const rMeta = readRateHeaders(res.headers);
			if (rMeta) setRateMeta(rMeta);

			if (!res.ok) {
				const errJson = (await res.json().catch(() => ({}))) as { error?: string };
				throw new Error(errJson.error || `Download failed (HTTP ${res.status})`);
			}

			const total = Number(res.headers.get("content-length") || 0) || null;
			setExpectedBytes(total);

			const disposition = res.headers.get("content-disposition") || "";
			const filenameMatch = disposition.match(/filename="([^"]+)"/i);
			const outName = filenameMatch?.[1] || fallbackName;

			if (!res.body) throw new Error("Empty response stream from media server.");

			const reader = res.body.getReader();
			const chunks: BlobPart[] = [];
			let received = 0;

			while (true) {
				const { done, value } = await reader.read();
				if (done) break;
				if (value) {
					chunks.push(value);
					received += value.byteLength;
					setDownloadedBytes(received);
				}
			}

			const contentType = res.headers.get("content-type") || "application/octet-stream";
			const blob = new Blob(chunks, { type: contentType });
			const objectUrl = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = objectUrl;
			link.download = outName;
			document.body.appendChild(link);
			link.click();
			link.remove();
			setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
			toast.success(`Saved ${outName}`);
		} catch (err) {
			if ((err as { name?: string }).name === "AbortError") {
				toast.info("Download cancelled");
			} else {
				const msg = err instanceof TypeError ? SERVER_SILENT : err instanceof Error ? err.message : "Download failed.";
				setError(msg);
				toast.error(msg);
			}
		} finally {
			setDownloadingLabel(null);
		}
	};

	const buildDownloadUrl = (opts: {
		mode: "video" | "audio" | "format";
		formatId?: string;
		overrideUrl?: string;
		overrideTitle?: string;
		itemIndex?: number;
	}) => {
		const target = (opts.overrideUrl || info?.webpageUrl || url).trim();
		const params = new URLSearchParams({
			url: target,
			mode: opts.mode,
			quality,
			container,
			audioFormat,
			audioBitrate,
			title: opts.overrideTitle || info?.title || "sopkit-media",
		});
		if (opts.formatId) params.set("formatId", opts.formatId);
		if (startTime.trim()) params.set("start", startTime.trim());
		if (endTime.trim()) params.set("end", endTime.trim());
		if (embedMetadata) params.set("embedMetadata", "1");
		if (embedThumbnail) params.set("embedThumbnail", "1");
		if (embedSubs && opts.mode !== "audio") {
			params.set("embedSubs", "1");
			params.set("subLang", subLang || "en");
		}
		if (sponsorblock) params.set("sponsorblock", "1");
		if (opts.itemIndex) params.set("itemIndex", String(opts.itemIndex));
		return `${apiBase}/v1/media/download?${params.toString()}`;
	};

	const loadSubtitlePreview = async () => {
		const target = (info?.webpageUrl || url).trim();
		if (!target) return;
		setSubLoading(true);
		setError("");
		try {
			const params = new URLSearchParams({
				url: target,
				lang: subLang || "en",
				format: subFormat,
				preview: "1",
			});
			const res = await fetch(`${apiBase}/v1/media/subtitle?${params.toString()}`);
			const rMeta = readRateHeaders(res.headers);
			if (rMeta) setRateMeta(rMeta);
			const data = (await res.json()) as { content?: string; error?: string };
			if (!res.ok) throw new Error(data.error || "Could not extract subtitles.");
			setSubPreview(data.content || "");
		} catch (err) {
			const msg = err instanceof TypeError ? SERVER_SILENT : err instanceof Error ? err.message : "Subtitle extraction failed.";
			setError(msg);
			toast.error(msg);
		} finally {
			setSubLoading(false);
		}
	};

	const downloadSubtitleFile = () => {
		const target = (info?.webpageUrl || url).trim();
		const params = new URLSearchParams({
			url: target,
			lang: subLang || "en",
			format: subFormat,
			title: info?.title || "subtitles",
		});
		void triggerBlobDownload(
			`${apiBase}/v1/media/subtitle?${params.toString()}`,
			`${info?.title || "subtitles"}-${subLang}.${subFormat}`,
			`Downloading ${subLang}.${subFormat}...`,
		);
	};

	const availableResolutions = React.useMemo(() => {
		if (!info?.formats?.length) return [];
		const heights = Array.from(
			new Set(
				info.formats
					.filter((f) => f.hasVideo && f.height)
					.map((f) => Number(f.height)),
			),
		).sort((a, b) => b - a);
		return heights;
	}, [info]);

	const allCaptionLangs = React.useMemo(() => {
		const seen = new Map<string, CaptionInfo & { kind: string }>();
		for (const item of info?.subtitles || []) {
			seen.set(item.lang, { ...item, kind: "Manual" });
		}
		for (const item of info?.autoCaptions || []) {
			if (!seen.has(item.lang)) seen.set(item.lang, { ...item, kind: "Auto" });
		}
		return Array.from(seen.values());
	}, [info]);

	const handlePaste = async () => {
		try {
			const clip = await navigator.clipboard.readText();
			if (clip) {
				setUrl(clip);
				toast.success("Pasted URL from clipboard");
			}
		} catch {
			toast.error("Clipboard read permission denied by browser");
		}
	};

	return (
		<ToolShell>
			{/* Honest backend + rate limit disclosure */}
			<ToolPanel>
				<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div className="flex items-start gap-2.5 text-xs text-muted-foreground">
						<Server className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
						<div>
							<p className="font-medium text-foreground">{meta.title}</p>
							<p>{meta.hint}</p>
							<p className="mt-1 text-[11px] opacity-80">
								Processed on your SopKit Media Backend (yt-dlp + ffmpeg) at{" "}
								<span className="font-mono">{apiBase}</span>. Rate-limited per IP (25 info/min, 8 downloads/5 min, max 4h / 1.5 GB).
							</p>
						</div>
					</div>
					{rateMeta && (
						<div className="shrink-0 rounded-full border border-border bg-muted/60 px-3 py-1 font-mono text-[11px] text-foreground">
							Quota: {rateMeta.remaining ?? "?"}/{rateMeta.limit ?? "?"} left
						</div>
					)}
				</div>
			</ToolPanel>

			{/* URL Input Bar */}
			<ToolPanel>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						void inspectMedia();
					}}
					className="space-y-3"
				>
					<Label htmlFor="ytdlp-url-input" className="text-sm font-medium">
						Media URL
					</Label>
					<div className="flex flex-col gap-2 sm:flex-row">
						<Input
							id="ytdlp-url-input"
							type="url"
							value={url}
							onChange={(e) => setUrl(e.target.value)}
							placeholder={meta.placeholder}
							className="flex-1 rounded-xl font-mono text-sm"
						/>
						<div className="flex flex-wrap gap-2">
							<Button type="button" variant="outline" onClick={handlePaste} className="rounded-xl gap-1.5">
								<ClipboardPaste className="h-4 w-4" />
								Paste
							</Button>
							{platform.startsWith("youtube") || platform === "universal" ? (
								<Button
									type="button"
									variant="outline"
									onClick={() => void inspectMedia(meta.sampleUrl)}
									className="rounded-xl gap-1.5"
								>
									<Sparkles className="h-4 w-4" />
									Sample
								</Button>
							) : null}
							<Button type="submit" disabled={loadingInfo || !url.trim()} className="rounded-xl gap-2">
								{loadingInfo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
								{loadingInfo ? "Fetching info..." : "Fetch Formats"}
							</Button>
						</div>
					</div>

					<div className="flex flex-wrap items-center justify-between gap-3 pt-1">
						<label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
							<Switch checked={includePlaylist} onCheckedChange={setIncludePlaylist} />
							<span>Extract full playlist or Instagram carousel entries (up to 50 items)</span>
						</label>

						{downloadingLabel && (
							<div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs">
								<Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
								<span className="font-medium">{downloadingLabel}</span>
								<span className="font-mono text-muted-foreground">
									{formatBytes(downloadedBytes)}
									{expectedBytes ? ` / ${formatBytes(expectedBytes)}` : ""}
								</span>
								<Button
									type="button"
									size="sm"
									variant="ghost"
									onClick={() => abortRef.current?.abort()}
									className="h-6 px-2 text-xs"
								>
									Cancel
								</Button>
							</div>
						)}
					</div>
				</form>

				{error && (
					<div className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
						{error}
					</div>
				)}
			</ToolPanel>

			{/* Playlist / Carousel View */}
			{info && (info.type === "playlist" || info.type === "carousel") && info.entries && (
				<ToolPanel>
					<ToolSectionTitle>
						{info.type === "carousel" ? "Carousel Media Items" : "Playlist Tracks"} ({info.entries.length}
						{info.count && info.count > info.entries.length ? ` of ${info.count}` : ""})
					</ToolSectionTitle>
					<div className="mt-2 space-y-2.5">
						<div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/60">
							<div>
								<h3 className="text-base font-semibold text-foreground">{info.title}</h3>
								{info.uploader && <p className="text-xs text-muted-foreground">{info.uploader}</p>}
							</div>
						</div>
						<div className="max-h-[480px] overflow-y-auto space-y-2 pr-1">
							{info.entries.map((entry) => (
								<div
									key={`${entry.index}-${entry.id}`}
									className="flex flex-col gap-3 rounded-xl border border-border/70 bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-between"
								>
									<div className="flex items-center gap-3 min-w-0">
										<span className="w-6 shrink-0 text-center font-mono text-xs text-muted-foreground">
											#{entry.index}
										</span>
										{entry.thumbnail ? (
											<img
												src={entry.thumbnail}
												alt={entry.title}
												referrerPolicy="no-referrer"
												className="h-12 w-20 shrink-0 rounded-lg object-cover bg-muted"
											/>
										) : (
											<div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg bg-muted">
												<ListVideo className="h-5 w-5 text-muted-foreground" />
											</div>
										)}
										<div className="min-w-0">
											<p className="truncate text-sm font-medium text-foreground">{entry.title}</p>
											<p className="text-xs text-muted-foreground">
												{entry.uploader ? `${entry.uploader} · ` : ""}
												{formatDuration(entry.duration)}
											</p>
										</div>
									</div>
									<div className="flex flex-wrap gap-1.5 shrink-0">
										<Button
											type="button"
											size="sm"
											variant="outline"
											onClick={() => void inspectMedia(entry.url, false)}
											className="rounded-xl text-xs"
										>
											Inspect
										</Button>
										<Button
											type="button"
											size="sm"
											onClick={() =>
												void triggerBlobDownload(
													buildDownloadUrl({
														mode: "video",
														overrideUrl: info.webpageUrl || url,
														overrideTitle: entry.title,
														itemIndex: entry.index,
													}),
													`${entry.title}.${container}`,
													`Downloading #${entry.index}...`,
												)
											}
											className="rounded-xl text-xs gap-1"
										>
											<Film className="h-3.5 w-3.5" />
											Video
										</Button>
										<Button
											type="button"
											size="sm"
											variant="secondary"
											onClick={() =>
												void triggerBlobDownload(
													buildDownloadUrl({
														mode: "audio",
														overrideUrl: info.webpageUrl || url,
														overrideTitle: entry.title,
														itemIndex: entry.index,
													}),
													`${entry.title}.${audioFormat}`,
													`Extracting MP3 #${entry.index}...`,
												)
											}
											className="rounded-xl text-xs gap-1"
										>
											<Music className="h-3.5 w-3.5" />
											{audioFormat.toUpperCase()}
										</Button>
									</div>
								</div>
							))}
						</div>
					</div>
				</ToolPanel>
			)}

			{/* Single Video / Media Inspector + Full Feature Suite */}
			{info && info.type === "video" && (
				<>
					{/* Summary Header Card */}
					<ToolPanel>
						<div className="flex flex-col gap-4 sm:flex-row">
							{info.thumbnail && (
								<div className="relative w-full sm:w-64 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
									<img
										src={info.thumbnail}
										alt={info.title}
										referrerPolicy="no-referrer"
										className="aspect-video w-full object-cover"
									/>
									{info.duration != null && (
										<span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-1.5 py-0.5 font-mono text-[11px] text-white">
											{formatDuration(info.duration)}
										</span>
									)}
								</div>
							)}
							<div className="flex-1 min-w-0 space-y-2">
								<div className="flex flex-wrap items-center gap-2">
									<span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
										{info.extractor}
									</span>
									{info.isLive && (
										<span className="rounded-full bg-destructive/15 px-2.5 py-0.5 text-[11px] font-medium text-destructive">
											Live Stream
										</span>
									)}
									{availableResolutions.length > 0 && (
										<span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
											Max {availableResolutions[0]}p
										</span>
									)}
								</div>
								<h2 className="text-base sm:text-lg font-semibold leading-snug text-foreground">
									{info.title}
								</h2>
								<p className="text-xs text-muted-foreground">
									{info.uploader || "Unknown creator"}
									{info.uploadDate
										? ` · ${info.uploadDate.slice(0, 4)}-${info.uploadDate.slice(4, 6)}-${info.uploadDate.slice(6, 8)}`
										: ""}
									{info.viewCount != null ? ` · ${info.viewCount.toLocaleString()} views` : ""}
									{info.likeCount != null ? ` · ${info.likeCount.toLocaleString()} likes` : ""}
								</p>
								{info.description && (
									<p className="line-clamp-2 text-xs text-muted-foreground">{info.description}</p>
								)}
							</div>
						</div>
					</ToolPanel>

					{/* Download Mode Tabs */}
					<ToolPanel>
						<ToolModeTabs
							value={activeTab}
							onChange={(v) => setActiveTab(v as DownloadTab)}
							tabs={[
								{ value: "video", label: "Video (MP4/WebM)" },
								{ value: "audio", label: "Audio (MP3/FLAC/WAV)" },
								{ value: "streams", label: `All Streams (${info.formats?.length || 0})` },
								{ value: "subtitles", label: `Subtitles (${allCaptionLangs.length})` },
								{ value: "thumbnails", label: "Thumbnails & Chapters" },
							]}
						/>

						{/* Mode: VIDEO */}
						{activeTab === "video" && (
							<div className="mt-4 space-y-4">
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<div className="space-y-1.5">
										<Label htmlFor="ytdlp-quality">Maximum Resolution</Label>
										<select
											id="ytdlp-quality"
											value={quality}
											onChange={(e) => setQuality(e.target.value)}
											className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
										>
											<option value="best">Best Available Quality</option>
											<option value="2160">4K Ultra HD (2160p)</option>
											<option value="1440">2K QHD (1440p)</option>
											<option value="1080">1080p Full HD</option>
											<option value="720">720p HD</option>
											<option value="480">480p SD</option>
											<option value="360">360p Compact</option>
											<option value="240">240p Low Data</option>
										</select>
										{availableResolutions.length > 0 && (
											<p className="text-[11px] text-muted-foreground">
												Detected stream heights: {availableResolutions.map((h) => `${h}p`).join(", ")}
											</p>
										)}
									</div>
									<div className="space-y-1.5">
										<Label htmlFor="ytdlp-container">Output Container (ffmpeg mux)</Label>
										<select
											id="ytdlp-container"
											value={container}
											onChange={(e) => setContainer(e.target.value)}
											className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
										>
											<option value="mp4">MP4 (Best compatibility)</option>
											<option value="mkv">MKV (All codecs + soft subs)</option>
											<option value="webm">WebM (VP9 / AV1 + Opus)</option>
										</select>
									</div>
								</div>

								<Button
									type="button"
									size="lg"
									disabled={Boolean(downloadingLabel)}
									onClick={() =>
										void triggerBlobDownload(
											buildDownloadUrl({ mode: "video" }),
											`${info.title}.${container}`,
											`Preparing ${quality === "best" ? "Best" : `${quality}p`} ${container.toUpperCase()}...`,
										)
									}
									className="w-full rounded-xl gap-2"
								>
									<Film className="h-4 w-4" />
									Download {quality === "best" ? "Best" : `${quality}p`} {container.toUpperCase()} Video
								</Button>
							</div>
						)}

						{/* Mode: AUDIO */}
						{activeTab === "audio" && (
							<div className="mt-4 space-y-4">
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<div className="space-y-1.5">
										<Label htmlFor="ytdlp-audio-fmt">Audio Codec / Format</Label>
										<select
											id="ytdlp-audio-fmt"
											value={audioFormat}
											onChange={(e) => setAudioFormat(e.target.value)}
											className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
										>
											<option value="mp3">MP3 (Universal audio)</option>
											<option value="m4a">M4A / AAC (Apple & mobile)</option>
											<option value="opus">Opus (Smallest high clarity)</option>
											<option value="flac">FLAC (Lossless uncompressed)</option>
											<option value="wav">WAV (Raw studio PCM)</option>
										</select>
									</div>
									<div className="space-y-1.5">
										<Label htmlFor="ytdlp-audio-kbps">Audio Quality / Bitrate</Label>
										<select
											id="ytdlp-audio-kbps"
											value={audioBitrate}
											onChange={(e) => setAudioBitrate(e.target.value)}
											className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
										>
											<option value="320">320 kbps (Highest)</option>
											<option value="256">256 kbps (High)</option>
											<option value="192">192 kbps (Standard)</option>
											<option value="128">128 kbps (Compact)</option>
											<option value="96">96 kbps (Voice / Speech)</option>
										</select>
									</div>
								</div>

								<Button
									type="button"
									size="lg"
									disabled={Boolean(downloadingLabel)}
									onClick={() =>
										void triggerBlobDownload(
											buildDownloadUrl({ mode: "audio" }),
											`${info.title}.${audioFormat}`,
											`Extracting ${audioBitrate}k ${audioFormat.toUpperCase()}...`,
										)
									}
									className="w-full rounded-xl gap-2"
								>
									<Music className="h-4 w-4" />
									Extract & Download {audioFormat.toUpperCase()} ({audioBitrate} kbps)
								</Button>
							</div>
						)}

						{/* Mode: EXACT STREAMS */}
						{activeTab === "streams" && (
							<div className="mt-4 overflow-x-auto">
								<table className="w-full text-left text-xs">
									<thead>
										<tr className="border-b border-border text-muted-foreground">
											<th className="py-2 pr-3">ID</th>
											<th className="py-2 pr-3">Format</th>
											<th className="py-2 pr-3">Resolution / FPS</th>
											<th className="py-2 pr-3">Codecs</th>
											<th className="py-2 pr-3">Size</th>
											<th className="py-2 text-right">Download</th>
										</tr>
									</thead>
									<tbody>
										{(info.formats || []).map((f) => (
											<tr key={f.formatId} className="border-b border-border/50">
												<td className="py-2 pr-3 font-mono">{f.formatId}</td>
												<td className="py-2 pr-3 uppercase font-medium">{f.ext}</td>
												<td className="py-2 pr-3">
													{f.resolution}
													{f.fps ? ` · ${f.fps}fps` : ""}
													{f.note ? ` (${f.note})` : ""}
												</td>
												<td className="py-2 pr-3 font-mono text-[11px] text-muted-foreground">
													{f.hasVideo ? `V:${f.vcodec.split(".")[0]}` : "Audio only"}
													{f.hasAudio ? ` · A:${f.acodec.split(".")[0]}` : " (muxed w/ audio)"}
												</td>
												<td className="py-2 pr-3 font-mono">{formatBytes(f.filesize)}</td>
												<td className="py-2 text-right">
													<Button
														type="button"
														size="sm"
														variant="outline"
														disabled={Boolean(downloadingLabel)}
														onClick={() =>
															void triggerBlobDownload(
																buildDownloadUrl({ mode: "format", formatId: f.formatId }),
																`${info.title}-${f.formatId}.${f.hasVideo ? container : f.ext}`,
																`Downloading stream #${f.formatId}...`,
															)
														}
														className="rounded-xl h-7 px-2.5 text-xs gap-1"
													>
														<Download className="h-3 w-3" />
														Get
													</Button>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}

						{/* Mode: SUBTITLES / TRANSCRIPTS */}
						{activeTab === "subtitles" && (
							<div className="mt-4 space-y-4">
								{allCaptionLangs.length === 0 ? (
									<p className="text-xs text-muted-foreground">
										No subtitle or auto-caption tracks were reported for this URL.
									</p>
								) : (
									<>
										<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
											<div className="space-y-1">
												<Label htmlFor="sub-lang">Track Language</Label>
												<select
													id="sub-lang"
													value={subLang}
													onChange={(e) => setSubLang(e.target.value)}
													className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
												>
													{allCaptionLangs.map((c) => (
														<option key={c.lang} value={c.lang}>
															{c.label} ({c.lang}) · {c.kind}
														</option>
													))}
												</select>
											</div>
											<div className="space-y-1">
												<Label htmlFor="sub-fmt">Subtitle Format</Label>
												<select
													id="sub-fmt"
													value={subFormat}
													onChange={(e) => setSubFormat(e.target.value as "srt" | "vtt" | "txt")}
													className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
												>
													<option value="txt">Plain Text Transcript (.txt)</option>
													<option value="srt">SubRip Subtitles (.srt)</option>
													<option value="vtt">WebVTT Captions (.vtt)</option>
												</select>
											</div>
											<div className="flex items-end gap-2">
												<Button
													type="button"
													variant="outline"
													disabled={subLoading}
													onClick={() => void loadSubtitlePreview()}
													className="flex-1 rounded-xl gap-1.5"
												>
													{subLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
													Preview
												</Button>
												<Button
													type="button"
													disabled={Boolean(downloadingLabel)}
													onClick={downloadSubtitleFile}
													className="flex-1 rounded-xl gap-1.5"
												>
													<Subtitles className="h-4 w-4" />
													Download
												</Button>
											</div>
										</div>
										{subPreview && (
											<div className="space-y-2">
												<div className="flex items-center justify-between">
													<span className="text-xs font-medium text-muted-foreground">
														Transcript Preview ({subLang} · .{subFormat})
													</span>
													<Button
														type="button"
														size="sm"
														variant="outline"
														onClick={() => {
															navigator.clipboard.writeText(subPreview);
															setCopiedTranscript(true);
															setTimeout(() => setCopiedTranscript(false), 1500);
														}}
														className="rounded-xl h-7 gap-1 text-xs"
													>
														{copiedTranscript ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
														Copy Text
													</Button>
												</div>
												<pre className="max-h-72 overflow-auto rounded-xl border border-border bg-muted/40 p-3 font-mono text-xs whitespace-pre-wrap">
													{subPreview}
												</pre>
											</div>
										)}
									</>
								)}
							</div>
						)}

						{/* Mode: THUMBNAILS & CHAPTERS */}
						{activeTab === "thumbnails" && (
							<div className="mt-4 space-y-6">
								{info.chapters && info.chapters.length > 0 && (
									<div className="space-y-2">
										<ToolSectionTitle>Chapters (Click to pre-fill Clip Trimmer)</ToolSectionTitle>
										<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
											{info.chapters.map((ch, idx) => (
												<button
													key={idx}
													type="button"
													onClick={() => {
														setStartTime(formatTimeInput(ch.startTime));
														setEndTime(formatTimeInput(ch.endTime));
														setActiveTab("video");
														toast.success(`Clip range set to "${ch.title}"`);
													}}
													className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-left text-xs hover:bg-muted/50"
												>
													<span className="truncate font-medium text-foreground">{ch.title}</span>
													<span className="ml-2 shrink-0 font-mono text-muted-foreground">
														{formatTimeInput(ch.startTime)}–{formatTimeInput(ch.endTime)}
													</span>
												</button>
											))}
										</div>
									</div>
								)}

								<div className="space-y-2">
									<ToolSectionTitle>Available Cover Images / Thumbnails</ToolSectionTitle>
									<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
										{(info.thumbnails || []).slice().reverse().map((thumb, idx) => (
											<div key={idx} className="overflow-hidden rounded-xl border border-border bg-muted/20">
												<img
													src={thumb.url}
													alt={`${info.title} thumbnail ${thumb.width || ""}`}
													referrerPolicy="no-referrer"
													className="aspect-video w-full object-cover bg-muted"
												/>
												<div className="flex items-center justify-between p-2.5 text-xs">
													<span className="font-mono text-muted-foreground">
														{thumb.width && thumb.height ? `${thumb.width}×${thumb.height}` : thumb.id || "Image"}
													</span>
													<Button
														type="button"
														size="sm"
														variant="outline"
														onClick={() =>
															void triggerBlobDownload(
																`${apiBase}/v1/media/thumbnail?url=${encodeURIComponent(thumb.url)}&title=${encodeURIComponent(info.title || "thumbnail")}`,
																`${info.title || "thumbnail"}.jpg`,
																"Downloading thumbnail...",
															)
														}
														className="rounded-xl h-7 px-2.5 gap-1 text-xs"
													>
														<ImageIcon className="h-3 w-3" />
														Save
													</Button>
												</div>
											</div>
										))}
									</div>
								</div>
							</div>
						)}
					</ToolPanel>

					{/* Clip Trimming & Post-Processing Options */}
					<ToolPanel>
						<div className="space-y-4">
							<div className="flex items-center gap-2 text-sm font-semibold text-foreground">
								<SlidersHorizontal className="h-4 w-4 text-primary" />
								<span>Clip Trimmer & ffmpeg Post-Processing</span>
							</div>

							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<div className="space-y-1">
									<Label htmlFor="clip-start" className="flex items-center gap-1.5 text-xs">
										<Scissors className="h-3.5 w-3.5" />
										Clip Start Time (optional)
									</Label>
									<Input
										id="clip-start"
										value={startTime}
										onChange={(e) => setStartTime(e.target.value)}
										placeholder="e.g. 0:15 or 90"
										className="rounded-xl font-mono text-xs"
									/>
								</div>
								<div className="space-y-1">
									<Label htmlFor="clip-end" className="flex items-center gap-1.5 text-xs">
										<Scissors className="h-3.5 w-3.5" />
										Clip End Time (optional)
									</Label>
									<Input
										id="clip-end"
										value={endTime}
										onChange={(e) => setEndTime(e.target.value)}
										placeholder="e.g. 1:30 or leave blank for end"
										className="rounded-xl font-mono text-xs"
									/>
								</div>
							</div>

							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<label className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs cursor-pointer">
									<span>Embed Metadata Tags (Title, Artist, Date)</span>
									<Switch checked={embedMetadata} onCheckedChange={setEmbedMetadata} />
								</label>
								<label className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs cursor-pointer">
									<span>Embed Thumbnail as Cover Art</span>
									<Switch checked={embedThumbnail} onCheckedChange={setEmbedThumbnail} />
								</label>
								<label className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs cursor-pointer">
									<span>Soft-Embed Selected Subtitle ({subLang})</span>
									<Switch checked={embedSubs} onCheckedChange={setEmbedSubs} />
								</label>
								<label className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs cursor-pointer">
									<span>Strip SponsorBlock Sponsor Segments</span>
									<Switch checked={sponsorblock} onCheckedChange={setSponsorblock} />
								</label>
							</div>
						</div>
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
