"use client";

import * as React from "react";
import { Loader2, Youtube } from "lucide-react";
import { ProblemNote, WaitNote } from "@/components/tools/shared/server-answer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { askServer } from "@/lib/server-api/client";
import { asProblem, type ServerProblem } from "@/lib/server-api/problem";

interface AnalyticsInfo {
	title: string;
	uploader?: string;
	duration?: number | null;
	uploadDate?: string;
	viewCount?: number | null;
	likeCount?: number | null;
	commentCount?: number | null;
	categories?: string[];
	tags?: string[];
	thumbnail?: string;
	chapters?: Array<{ title: string; startTime: number; endTime: number }>;
	formats?: Array<{ height: number | null; ext: string }>;
	subtitles?: Array<{ lang: string }>;
	autoCaptions?: Array<{ lang: string }>;
}

/** An inspection takes about 8 seconds. The server stops at 45. */
const WAIT_STEPS = [
	[0, "Our server is asking YouTube. This takes about 10 seconds."],
	[12, "Still asking. The first request can take 20 seconds."],
	[25, "YouTube is slow. Our server waits up to 45 seconds for it."],
] as const;

export default function YouTubeVideoAnalyticsTool() {
	const [inputUrl, setInputUrl] = React.useState("");
	const [loading, setLoading] = React.useState(false);
	const [data, setData] = React.useState<AnalyticsInfo | null>(null);
	const [problem, setProblem] = React.useState<ServerProblem | null>(null);
	const request = React.useRef<AbortController | null>(null);
	React.useEffect(() => () => request.current?.abort(), []);

	const analyze = async (override?: string) => {
		const raw = (override ?? inputUrl).trim();
		if (!raw) return;
		const normalized = /^[A-Za-z0-9_-]{11}$/.test(raw)
			? `https://www.youtube.com/watch?v=${raw}`
			: raw;
		if (override) setInputUrl(normalized);
		request.current?.abort();
		const controller = new AbortController();
		request.current = controller;
		setLoading(true);
		setProblem(null);
		setData(null);
		try {
			setData(await askServer<AnalyticsInfo>({ path: "/v1/media/info", kind: "info", signal: controller.signal, json: { url: normalized, playlist: false } }));
		} catch (error) {
			if (!controller.signal.aborted) setProblem(asProblem(error));
		} finally {
			if (request.current === controller) setLoading(false);
		}
	};

	const stop = (event: React.MouseEvent<HTMLElement>) => {
		request.current?.abort();
		// The Cancel button goes away. Keyboard users continue from the button before it.
		(event.currentTarget.previousElementSibling as HTMLElement | null)?.focus();
	};

	const engagementRate =
		data?.viewCount && data?.likeCount != null
			? (((data.likeCount + (data.commentCount || 0)) / data.viewCount) * 100).toFixed(2)
			: null;

	return (
		<div className="w-full max-w-4xl mx-auto p-4 space-y-6">
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Youtube className="w-6 h-6 text-red-600" />
						YouTube Video Analytics Inspector
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<p className="text-xs text-muted-foreground">
						Shows the views, likes, comments, category and tags of a public video. The address goes to our server, which asks YouTube. It allows 25 requests a minute for one internet connection.
					</p>
					<div className="space-y-2">
						<Label htmlFor="yt-analytics-url">YouTube Video URL or 11-Character ID</Label>
						<div className="flex flex-col gap-2 sm:flex-row">
							<Input
								id="yt-analytics-url"
								placeholder="https://youtube.com/watch?v=... or jNQXAC9IVRw"
								value={inputUrl}
								onChange={(e) => setInputUrl(e.target.value)}
								className="rounded-xl"
							/>
							<Button
								type="button"
								variant="outline"
								disabled={loading}
								onClick={() => void analyze("https://www.youtube.com/watch?v=jNQXAC9IVRw")}
								className="rounded-xl shrink-0"
							>
								Sample
							</Button>
							<Button
								type="button"
								onClick={() => void analyze()}
								disabled={loading || !inputUrl.trim()}
								className="rounded-xl shrink-0 gap-2"
							>
								{loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
								Analyze Video
							</Button>
							{loading && (
								<Button type="button" variant="outline" className="rounded-xl shrink-0" onClick={stop}>
									Cancel
								</Button>
							)}
						</div>
					</div>

					<WaitNote isWaiting={loading} steps={WAIT_STEPS} done={data ? `Found: ${data.title}` : ""} />
					{problem && <ProblemNote problem={problem} />}

					{data && (
						<div className="space-y-4 pt-2 border-t border-border">
							<div className="flex flex-col gap-4 sm:flex-row">
								{data.thumbnail && (
									<img
										src={data.thumbnail}
										alt={data.title}
										referrerPolicy="no-referrer"
										className="w-full sm:w-52 rounded-xl object-cover aspect-video bg-muted"
									/>
								)}
								<div className="space-y-1">
									<h3 className="font-semibold text-base">{data.title}</h3>
									<p className="text-xs text-muted-foreground">
										{data.uploader || "Unknown"} · Published {data.uploadDate?.replace(/^(\d{4})(\d\d)(\d\d)$/, "$1-$2-$3") || "—"}
									</p>
									{data.categories && data.categories.length > 0 && (
										<p className="text-xs text-muted-foreground">Category: {data.categories.join(", ")}</p>
									)}
								</div>
							</div>

							<div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
								<div className="rounded-xl border border-border p-3">
									<p className="text-muted-foreground">Views</p>
									<p className="text-base font-bold">{data.viewCount?.toLocaleString() ?? "—"}</p>
								</div>
								<div className="rounded-xl border border-border p-3">
									<p className="text-muted-foreground">Likes</p>
									<p className="text-base font-bold">{data.likeCount?.toLocaleString() ?? "—"}</p>
								</div>
								<div className="rounded-xl border border-border p-3">
									<p className="text-muted-foreground">Comments</p>
									<p className="text-base font-bold">{data.commentCount?.toLocaleString() ?? "—"}</p>
								</div>
								<div className="rounded-xl border border-border p-3">
									<p className="text-muted-foreground">Engagement Rate</p>
									<p className="text-base font-bold">{engagementRate ? `${engagementRate}%` : "—"}</p>
								</div>
							</div>

							{data.tags && data.tags.length > 0 && (
								<div className="space-y-1.5">
									<p className="text-xs font-semibold">Tags ({data.tags.length})</p>
									<div className="flex flex-wrap gap-1.5">
										{data.tags.map((t, i) => (
											<span key={i} className="rounded-full bg-muted px-2.5 py-0.5 text-[11px]">
												{t}
											</span>
										))}
									</div>
								</div>
							)}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
