"use client";

import * as React from "react";
import { Loader2, Youtube } from "lucide-react";
import { SERVER_SILENT, SOPKIT_MEDIA_API_URL } from "@/constants/config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
	error?: string;
}

export default function YouTubeVideoAnalyticsTool() {
	const [inputUrl, setInputUrl] = React.useState("");
	const [loading, setLoading] = React.useState(false);
	const [data, setData] = React.useState<AnalyticsInfo | null>(null);
	const [error, setError] = React.useState("");

	const analyze = async (override?: string) => {
		const raw = (override ?? inputUrl).trim();
		if (!raw) return;
		const normalized = /^[A-Za-z0-9_-]{11}$/.test(raw)
			? `https://www.youtube.com/watch?v=${raw}`
			: raw;
		if (override) setInputUrl(normalized);
		setLoading(true);
		setError("");
		setData(null);
		try {
			const base = SOPKIT_MEDIA_API_URL.replace(/\/+$/, "");
			const res = await fetch(`${base}/v1/media/info`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ url: normalized, playlist: false }),
			});
			const json = (await res.json()) as AnalyticsInfo;
			if (!res.ok || json.error) throw new Error(json.error || `Failed to inspect video (HTTP ${res.status})`);
			setData(json);
		} catch (err) {
			setError(err instanceof TypeError ? SERVER_SILENT : err instanceof Error ? err.message : "Could not analyze video.");
		} finally {
			setLoading(false);
		}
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
						Inspect live view counts, likes, comments, engagement rate, tags, chapters, captions, and stream quality via SopKit Media Backend (no API key required).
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
								{loading && <Loader2 className="h-4 w-4 animate-spin" />}
								{loading ? "Analyzing..." : "Analyze Video"}
							</Button>
						</div>
					</div>

					{error && <p className="text-sm text-destructive">{error}</p>}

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
										{data.uploader || "Unknown"} · Published {data.uploadDate || "—"}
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
