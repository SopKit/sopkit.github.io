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
	Search,
	Server,
	SlidersHorizontal,
	Sparkles,
	Subtitles as SubtitlesIcon,
} from "lucide-react";
import { toast } from "sonner";
import { DownloadBar, useServerDownload } from "@/components/tools/video/ServerDownload";
import { ProblemNote, WaitNote } from "@/components/tools/shared/server-answer";
import { ErrorText } from "@/components/tools/shared/small-tool-kit";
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
import { SOPKIT_MEDIA_API_URL } from "@/constants/config";
import { askServer } from "@/lib/server-api/client";
import { clipProblem } from "@/lib/server-api/clip-time";
import { fileSize } from "@/lib/server-api/collect";
import { asProblem, type ServerProblem } from "@/lib/server-api/problem";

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

const YOUTUBE_SAMPLE = "https://www.youtube.com/watch?v=jNQXAC9IVRw";

const PLATFORM_META: Record<DownloaderPlatform, PlatformMeta> = {
	youtube: {
		title: "YouTube video downloader",
		placeholder: "https://www.youtube.com/watch?v=...",
		sampleUrl: YOUTUBE_SAMPLE,
		defaultTab: "video",
		hint: "Public videos and Shorts as MP4, MKV or WebM, or only the sound. You can also cut a clip and get the subtitles.",
	},
	"youtube-mp3": {
		title: "YouTube sound as MP3",
		placeholder: "https://www.youtube.com/watch?v=...",
		sampleUrl: YOUTUBE_SAMPLE,
		defaultTab: "audio",
		hint: "The sound of a public video as MP3, M4A, Opus, FLAC or WAV, with title and cover picture. No format can sound better than the video does.",
	},
	"youtube-transcript": {
		title: "YouTube subtitles and transcript",
		placeholder: "https://www.youtube.com/watch?v=...",
		sampleUrl: YOUTUBE_SAMPLE,
		defaultTab: "subtitles",
		hint: "Lists the subtitles of a video, written by hand or by YouTube, and saves one as SRT, VTT or plain text.",
	},
	"youtube-playlist": {
		title: "YouTube playlist downloader",
		placeholder: "https://www.youtube.com/playlist?list=...",
		sampleUrl: YOUTUBE_SAMPLE,
		defaultTab: "video",
		defaultPlaylist: true,
		hint: "Lists the first 50 videos of a public playlist. You download them one at a time, as video or sound.",
	},
	instagram: {
		title: "Instagram video downloader",
		placeholder: "https://www.instagram.com/reel/...",
		sampleUrl: "https://www.instagram.com/reel/",
		defaultTab: "video",
		defaultPlaylist: true,
		hint: "Videos from public reels and posts. Photos are left out. Instagram often asks for a login, and then our server gets nothing.",
	},
	tiktok: {
		title: "TikTok video downloader",
		placeholder: "https://www.tiktok.com/@user/video/...",
		sampleUrl: "https://www.tiktok.com/",
		defaultTab: "video",
		hint: "Public TikTok videos as MP4, or only the sound.",
	},
	twitter: {
		title: "X (Twitter) video downloader",
		placeholder: "https://x.com/username/status/...",
		sampleUrl: "https://x.com/",
		defaultTab: "video",
		hint: "Videos and GIFs from public posts. X stores GIFs as videos without sound, so you get a video file.",
	},
	facebook: {
		title: "Facebook video downloader",
		placeholder: "https://www.facebook.com/watch/?v=...",
		sampleUrl: "https://www.facebook.com/",
		defaultTab: "video",
		hint: "Public Facebook videos and reels, or only their sound. Videos in groups and private profiles do not work.",
	},
	reddit: {
		title: "Reddit video downloader",
		placeholder: "https://www.reddit.com/r/.../comments/...",
		sampleUrl: "https://www.reddit.com/",
		defaultTab: "video",
		hint: "Reddit keeps picture and sound in two files. Our server joins them into one.",
	},
	pinterest: {
		title: "Pinterest video downloader",
		placeholder: "https://www.pinterest.com/pin/...",
		sampleUrl: "https://www.pinterest.com/",
		defaultTab: "video",
		hint: "Videos from public pins, and their cover pictures. Pins that hold only a picture do not work.",
	},
	vimeo: {
		title: "Vimeo video downloader",
		placeholder: "https://vimeo.com/...",
		sampleUrl: "https://vimeo.com/",
		defaultTab: "video",
		hint: "Public Vimeo videos with their subtitles. Vimeo often asks for a login, and then our server gets nothing.",
	},
	soundcloud: {
		title: "SoundCloud track downloader",
		placeholder: "https://soundcloud.com/artist/track",
		sampleUrl: "https://soundcloud.com/",
		defaultTab: "audio",
		hint: "Public tracks as MP3, M4A, Opus, FLAC or WAV, with title and cover picture. Tracks for paying members do not work.",
	},
	twitch: {
		title: "Twitch clip and video downloader",
		placeholder: "https://www.twitch.tv/.../clip/...",
		sampleUrl: "https://www.twitch.tv/",
		defaultTab: "video",
		hint: "Clips and finished broadcasts of up to 4 hours. A longer broadcast does not work, not even a part of it.",
	},
	universal: {
		title: "Video and sound downloader",
		placeholder: "https://...",
		sampleUrl: YOUTUBE_SAMPLE,
		defaultTab: "video",
		hint: "Works with public videos on many sites, among them YouTube, TikTok, Reddit and X. Our server uses the open source program yt-dlp. Sites change often, so one or another may fail for a while.",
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

const SERVER_HOST = SOPKIT_MEDIA_API_URL.replace(/^https?:\/\//, "").replace(/\/.*$/, "");

const SUBTITLE_STEPS = [
	[0, "Our server is getting the subtitles. This takes about 10 seconds."],
	[15, "Still waiting for the video site. Our server stops after 45 seconds."],
] as const;

/** What the server takes. yt-dlp looks at the whole video, also for a clip. */
const MOST_SECONDS = 4 * 60 * 60;

/** An inspection takes about 8 seconds. The server stops at 45. */
const INSPECT_STEPS = [
	[0, "Our server is asking the video site. This takes about 10 seconds."],
	[12, "Still asking. The first request to a site can take 20 seconds."],
	[25, "The video site is slow. Our server waits up to 45 seconds for it."],
] as const;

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

export default function YtDlpDownloaderTool({ platform = "universal" }: { platform?: DownloaderPlatform }) {
	const meta = PLATFORM_META[platform] || PLATFORM_META.universal;
	const [url, setUrl] = React.useState("");
	const [includePlaylist, setIncludePlaylist] = React.useState(Boolean(meta.defaultPlaylist));
	const [activeTab, setActiveTab] = React.useState<DownloadTab>(meta.defaultTab);
	const [loadingInfo, setLoadingInfo] = React.useState(false);
	const [isStopped, setIsStopped] = React.useState(false);
	const [info, setInfo] = React.useState<MediaInfoResponse | null>(null);
	const [problem, setProblem] = React.useState<ServerProblem | null>(null);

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
	const [subProblem, setSubProblem] = React.useState<ServerProblem | null>(null);
	const [copiedTranscript, setCopiedTranscript] = React.useState(false);

	const download = useServerDownload();
	const inspecting = React.useRef<AbortController | null>(null);
	const reading = React.useRef<AbortController | null>(null);

	React.useEffect(() => {
		// The server stops its work when the request ends.
		const leave = () => {
			inspecting.current?.abort();
			reading.current?.abort();
		};
		window.addEventListener("pagehide", leave);
		return () => {
			window.removeEventListener("pagehide", leave);
			leave();
		};
	}, []);

	const inspectMedia = async (overrideUrl?: string, forcePlaylist?: boolean) => {
		const target = (overrideUrl ?? url).trim();
		if (!target) return;
		if (overrideUrl) setUrl(overrideUrl);
		inspecting.current?.abort();
		const controller = new AbortController();
		inspecting.current = controller;
		setLoadingInfo(true);
		setIsStopped(false);
		setProblem(null);
		setSubPreview("");
		setSubProblem(null);
		try {
			const data = await askServer<MediaInfoResponse>({
				path: "/v1/media/info",
				kind: "info",
				signal: controller.signal,
				json: { url: target, playlist: forcePlaylist ?? includePlaylist },
			});
			setInfo(data);
			const firstSub = data.subtitles?.[0]?.lang || data.autoCaptions?.[0]?.lang;
			if (firstSub) setSubLang(firstSub);
		} catch (error) {
			if (!controller.signal.aborted) setProblem(asProblem(error));
		} finally {
			if (inspecting.current === controller) setLoadingInfo(false);
		}
	};

	const stopInspection = (event: React.MouseEvent<HTMLElement>) => {
		inspecting.current?.abort();
		setIsStopped(true);
		// The Cancel button goes away. Keyboard users continue from the button next to it.
		event.currentTarget.closest("form")?.querySelector<HTMLElement>("[type=submit]")?.focus();
	};

	const mediaAddress = (info?.webpageUrl || url).trim();

	const startDownload = (opts: { mode: "video" | "audio" | "format"; formatId?: string; title?: string; usualEnding: string; itemIndex?: number }) => {
		const params = new URLSearchParams({ url: mediaAddress, mode: opts.mode, quality, container, audioFormat, audioBitrate });
		if (opts.formatId) params.set("formatId", opts.formatId);
		if (startTime.trim()) params.set("start", startTime.trim());
		if (endTime.trim()) params.set("end", endTime.trim());
		if (embedMetadata) params.set("embedMetadata", "1");
		if (embedThumbnail) params.set("embedThumbnail", "1");
		if (embedSubs && opts.mode === "video") {
			params.set("embedSubs", "1");
			params.set("subLang", subLang || "en");
		}
		if (sponsorblock) params.set("sponsorblock", "1");
		if (opts.itemIndex) params.set("itemIndex", String(opts.itemIndex));
		// The title is not sent: the page names the file, and the server only adds the ending.
		download.start({ path: `/v1/media/download?${params}`, kind: "download", title: opts.title ?? info?.title ?? "", usualEnding: opts.usualEnding });
	};

	/** FLAC and WAV keep every sample, so the server has no use for a bitrate. */
	const hasBitrate = audioFormat !== "flac" && audioFormat !== "wav";
	const subtitleQuery = { url: mediaAddress, lang: subLang || "en", format: subFormat };

	const loadSubtitlePreview = async () => {
		reading.current?.abort();
		const controller = new AbortController();
		reading.current = controller;
		setSubLoading(true);
		setSubProblem(null);
		try {
			const params = new URLSearchParams({ ...subtitleQuery, preview: "1" });
			const data = await askServer<{ content?: string }>({ path: `/v1/media/subtitle?${params}`, kind: "asset", signal: controller.signal });
			setSubPreview(data.content || "");
		} catch (error) {
			if (!controller.signal.aborted) setSubProblem(asProblem(error));
		} finally {
			if (reading.current === controller) setSubLoading(false);
		}
	};

	const downloadSubtitleFile = () =>
		download.start({ path: `/v1/media/subtitle?${new URLSearchParams(subtitleQuery)}`, kind: "asset", title: `${info?.title || "subtitles"}-${subLang}`, usualEnding: subFormat });

	const refusal = info?.isLive
		? "This is a live stream. Our server can download it once the broadcast is over."
		: (info?.duration ?? 0) > MOST_SECONDS
			? "This video is longer than 4 hours. Our server does not take it, and cannot cut a clip from it either. Subtitles and cover pictures still work."
			: null;
	const clipError = clipProblem(startTime, endTime, info?.duration);
	const cannotDownload = download.isRunning || Boolean(refusal || clipError);
	const whyNot = refusal || clipError ? <p className="text-sm font-medium text-(--color-text-error)">{refusal || `${clipError} See Clip and extras below.`}</p> : null;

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
			seen.set(item.lang, { ...item, kind: "written" });
		}
		for (const item of info?.autoCaptions || []) {
			if (!seen.has(item.lang)) seen.set(item.lang, { ...item, kind: "automatic" });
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
			<ToolPanel>
				<div className="flex items-start gap-2.5 text-sm">
					<Server className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
					<div className="space-y-1">
						<p className="font-medium">{meta.title}</p>
						<p>{meta.hint}</p>
						<p className="text-xs text-(--color-text-secondary)">
							The address goes to our server, {SERVER_HOST}, which gets the video and deletes its copy after sending it. Limits for one internet connection: 25 inspections in a minute, 8 downloads in 5 minutes, videos of up to 4 hours and files of up to 1.5 GB. Download only what you are allowed to.
						</p>
					</div>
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
									disabled={loadingInfo}
									onClick={() => void inspectMedia(meta.sampleUrl)}
									className="rounded-xl gap-1.5"
								>
									<Sparkles className="h-4 w-4" />
									Sample
								</Button>
							) : null}
							<Button type="submit" disabled={loadingInfo || !url.trim()} className="rounded-xl gap-2">
								{loadingInfo ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
								Look up
							</Button>
							{loadingInfo && (
								<Button type="button" variant="outline" className="rounded-xl" onClick={stopInspection}>
									Cancel
								</Button>
							)}
						</div>
					</div>

					<label className="flex items-center gap-2 text-sm cursor-pointer">
						<Switch checked={includePlaylist} onCheckedChange={setIncludePlaylist} />
						<span>List all videos of a playlist or post (the first 50)</span>
					</label>
				</form>

				<WaitNote isWaiting={loadingInfo} steps={INSPECT_STEPS} done={isStopped ? "Stopped." : info && !problem ? `Found: ${info.title}` : ""} />
				{problem && <ProblemNote problem={problem} />}
			</ToolPanel>

			{/* Playlist / Carousel View */}
			{info && (info.type === "playlist" || info.type === "carousel") && info.entries && (
				<ToolPanel>
					<ToolSectionTitle>
						{info.type === "carousel" ? "Videos in this post" : "Playlist"} ({info.entries.length}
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
											disabled={loadingInfo}
											aria-label={`Open ${entry.title}`}
											onClick={() => void inspectMedia(entry.url, false)}
											className="rounded-xl text-xs"
										>
											Open
										</Button>
										<Button
											type="button"
											size="sm"
											disabled={cannotDownload || (entry.duration ?? 0) > MOST_SECONDS}
											aria-label={`Video of ${entry.title}`}
											onClick={() => startDownload({ mode: "video", title: entry.title, usualEnding: container, itemIndex: entry.index })}
											className="rounded-xl text-xs gap-1"
										>
											<Film className="h-3.5 w-3.5" />
											Video
										</Button>
										<Button
											type="button"
											size="sm"
											variant="secondary"
											disabled={cannotDownload || (entry.duration ?? 0) > MOST_SECONDS}
											aria-label={`${audioFormat.toUpperCase()} of ${entry.title}`}
											onClick={() => startDownload({ mode: "audio", title: entry.title, usualEnding: audioFormat, itemIndex: entry.index })}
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
										<Label htmlFor="ytdlp-quality">Highest resolution</Label>
										<select
											id="ytdlp-quality"
											value={quality}
											onChange={(e) => setQuality(e.target.value)}
											className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
										>
											<option value="best">Best there is</option>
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
												This video comes in {availableResolutions.map((h) => `${h}p`).join(", ")}
											</p>
										)}
									</div>
									<div className="space-y-1.5">
										<Label htmlFor="ytdlp-container">File type</Label>
										<select
											id="ytdlp-container"
											value={container}
											onChange={(e) => setContainer(e.target.value)}
											className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
										>
											<option value="mp4">MP4 (plays almost everywhere)</option>
											<option value="mkv">MKV (holds every format)</option>
											<option value="webm">WebM (free formats)</option>
										</select>
									</div>
								</div>

								{whyNot}
								<Button type="button" size="lg" disabled={cannotDownload} onClick={() => startDownload({ mode: "video", usualEnding: container })} className="w-full rounded-xl gap-2">
									<Film className="h-4 w-4" aria-hidden="true" />
									Download {container.toUpperCase()}
									{quality === "best" ? ", best quality" : `, up to ${quality}p`}
								</Button>
							</div>
						)}

						{/* Mode: AUDIO */}
						{activeTab === "audio" && (
							<div className="mt-4 space-y-4">
								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									<div className="space-y-1.5">
										<Label htmlFor="ytdlp-audio-fmt">File type</Label>
										<select
											id="ytdlp-audio-fmt"
											value={audioFormat}
											onChange={(e) => setAudioFormat(e.target.value)}
											className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
										>
											<option value="mp3">MP3 (plays everywhere)</option>
											<option value="m4a">M4A (smaller, for phones and Apple)</option>
											<option value="opus">Opus (smallest)</option>
											<option value="flac">FLAC (exact copy of the sound, large)</option>
											<option value="wav">WAV (uncompressed, largest)</option>
										</select>
									</div>
									<div className="space-y-1.5">
										<Label htmlFor="ytdlp-audio-kbps">Bitrate</Label>
										<select
											id="ytdlp-audio-kbps"
											value={audioBitrate}
											disabled={!hasBitrate}
											aria-describedby="ytdlp-audio-kbps-hint"
											onChange={(e) => setAudioBitrate(e.target.value)}
											className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
										>
											<option value="320">320 kbps (largest file)</option>
											<option value="256">256 kbps</option>
											<option value="192">192 kbps (good for music)</option>
											<option value="128">128 kbps (small)</option>
											<option value="96">96 kbps (enough for speech)</option>
										</select>
										<p id="ytdlp-audio-kbps-hint" className="text-xs text-(--color-text-secondary)">
											{hasBitrate ? "A higher number makes the file larger. It cannot improve the sound of the video." : `${audioFormat.toUpperCase()} has no bitrate to choose.`}
										</p>
									</div>
								</div>

								{whyNot}
								<Button type="button" size="lg" disabled={cannotDownload} onClick={() => startDownload({ mode: "audio", usualEnding: audioFormat })} className="w-full rounded-xl gap-2">
									<Music className="h-4 w-4" aria-hidden="true" />
									Download {audioFormat.toUpperCase()}
									{hasBitrate && ` (${audioBitrate} kbps)`}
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
													{f.hasAudio ? ` · A:${f.acodec.split(".")[0]}` : " (best sound is added)"}
												</td>
												<td className="py-2 pr-3 font-mono">{f.filesize ? fileSize(f.filesize) : "—"}</td>
												<td className="py-2 text-right">
													<Button
														type="button"
														size="sm"
														variant="outline"
														disabled={cannotDownload}
														aria-label={`Get ${f.formatId}, ${f.resolution} ${f.ext}`}
														onClick={() => startDownload({ mode: "format", formatId: f.formatId, title: `${info.title}-${f.formatId}`, usualEnding: f.hasVideo ? container : f.ext })}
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
									<p className="text-sm">This video has no subtitles.</p>
								) : (
									<>
										<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
											<div className="space-y-1">
												<Label htmlFor="sub-lang">Language</Label>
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
												<Label htmlFor="sub-fmt">File type</Label>
												<select
													id="sub-fmt"
													value={subFormat}
													onChange={(e) => setSubFormat(e.target.value as "srt" | "vtt" | "txt")}
													className="flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
												>
													<option value="txt">Plain text without times (.txt)</option>
													<option value="srt">Subtitles (.srt)</option>
													<option value="vtt">Subtitles for web pages (.vtt)</option>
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
													disabled={download.isRunning}
													onClick={downloadSubtitleFile}
													className="flex-1 rounded-xl gap-1.5"
												>
													<SubtitlesIcon className="h-4 w-4" aria-hidden="true" />
													Download
												</Button>
											</div>
										</div>
										<WaitNote isWaiting={subLoading} steps={SUBTITLE_STEPS} done={subPreview ? "The text is ready below." : ""} />
										{subProblem && <ProblemNote problem={subProblem} />}
										{subPreview && (
											<div className="space-y-2">
												<div className="flex items-center justify-between">
													<span className="text-xs font-medium text-muted-foreground">
														Preview (.{subFormat})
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
										<ToolSectionTitle>Chapters (press one to download only that part)</ToolSectionTitle>
										<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
											{info.chapters.map((ch, idx) => (
												<button
													key={idx}
													type="button"
													onClick={() => {
														setStartTime(formatTimeInput(ch.startTime));
														setEndTime(formatTimeInput(ch.endTime));
														setActiveTab("video");
														toast.success(`The clip is set to "${ch.title}". Now press Download.`);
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
									<ToolSectionTitle>Cover pictures</ToolSectionTitle>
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
														disabled={download.isRunning}
														aria-label={`Save picture ${thumb.width && thumb.height ? `${thumb.width}×${thumb.height}` : idx + 1}`}
														onClick={() => download.start({ path: `/v1/media/thumbnail?${new URLSearchParams({ url: thumb.url })}`, kind: "asset", title: info.title || "thumbnail", usualEnding: "jpg" })}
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
								<h2>Clip and extras</h2>
							</div>
							<p className="text-xs text-(--color-text-secondary)">These settings belong to the downloads above. Cover picture and subtitles are not added to files from All Streams.</p>

							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<div className="space-y-1">
									<Label htmlFor="clip-start" className="flex items-center gap-1.5 text-xs">
										<Scissors className="h-3.5 w-3.5" />
										Start of the clip (optional)
									</Label>
									<Input
										id="clip-start"
										value={startTime}
										onChange={(e) => setStartTime(e.target.value)}
										placeholder="0:15"
										aria-invalid={clipError ? true : undefined}
										className="rounded-xl font-mono text-xs"
									/>
								</div>
								<div className="space-y-1">
									<Label htmlFor="clip-end" className="flex items-center gap-1.5 text-xs">
										<Scissors className="h-3.5 w-3.5" />
										End of the clip (optional)
									</Label>
									<Input
										id="clip-end"
										value={endTime}
										onChange={(e) => setEndTime(e.target.value)}
										placeholder="1:30"
										aria-invalid={clipError ? true : undefined}
										className="rounded-xl font-mono text-xs"
									/>
								</div>
							</div>

							{clipError && <ErrorText>{clipError}</ErrorText>}

							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<label className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs cursor-pointer">
									<span>Title, artist and date inside the file</span>
									<Switch checked={embedMetadata} onCheckedChange={setEmbedMetadata} />
								</label>
								<label className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs cursor-pointer">
									<span>Cover picture inside the file (not in WebM and WAV)</span>
									<Switch checked={embedThumbnail} onCheckedChange={setEmbedThumbnail} />
								</label>
								<label className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs cursor-pointer">
									<span>Subtitles ({subLang}) inside the video</span>
									<Switch checked={embedSubs} onCheckedChange={setEmbedSubs} />
								</label>
								<label className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs cursor-pointer">
									<span>Cut out sponsor messages (YouTube, reported by SponsorBlock users)</span>
									<Switch checked={sponsorblock} onCheckedChange={setSponsorblock} />
								</label>
							</div>
						</div>
					</ToolPanel>
				</>
			)}
			<DownloadBar download={download} />
		</ToolShell>
	);
}
