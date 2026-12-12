"use client";

import { Clock, Download, Play, RefreshCw, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

// Real measurement against Cloudflare's public speed-test endpoints
// (CORS-enabled): GET /__down?bytes=N returns N bytes, POST /__up accepts
// an upload body. If Cloudflare is unreachable/blocked, download falls
// back to repeatedly fetching a same-origin asset of known size and the
// result is labelled as a fallback measurement. Nothing here is simulated:
// every number is bytes actually transferred divided by elapsed time, or a
// timed round trip.
const CF_DOWN = "https://speed.cloudflare.com/__down";
const CF_UP = "https://speed.cloudflare.com/__up";
const FALLBACK_ASSET = "/search-index.json";

interface SpeedResults {
	downloadMbps: number | null;
	uploadMbps: number | null;
	pingMs: number | null;
	jitterMs: number | null;
	downloadSource: string;
	uploadError: string | null;
	timestamp: string;
}

function median(values: number[]): number {
	const sorted = [...values].sort((a, b) => a - b);
	const mid = Math.floor(sorted.length / 2);
	return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function mbps(bytes: number, seconds: number): number {
	return seconds > 0 ? (bytes * 8) / seconds / 1_000_000 : 0;
}

async function timedFetch(url: string, init?: RequestInit): Promise<Response> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 30_000);
	try {
		return await fetch(url, { ...init, signal: controller.signal, cache: "no-store" });
	} finally {
		clearTimeout(timer);
	}
}

/** Download `bytes` from Cloudflare, reporting transferred bytes. Returns bytes actually received. */
async function downloadChunk(
	bytes: number,
	onBytes: (received: number) => void,
): Promise<number> {
	const res = await timedFetch(`${CF_DOWN}?bytes=${bytes}&r=${Date.now()}`);
	if (!res.ok || !res.body) throw new Error(`Download endpoint returned HTTP ${res.status}`);
	const reader = res.body.getReader();
	let received = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		received += value.byteLength;
		onBytes(received);
	}
	return received;
}

export default function InternetSpeedTestTool() {
	const [isTestRunning, setIsTestRunning] = useState(false);
	const [currentTest, setCurrentTest] = useState("");
	const [results, setResults] = useState<SpeedResults | null>(null);
	const [progress, setProgress] = useState(0);
	const [error, setError] = useState<string | null>(null);
	const runningRef = useRef(false);

	const runSpeedTest = async () => {
		if (runningRef.current) return;
		runningRef.current = true;
		setIsTestRunning(true);
		setProgress(0);
		setResults(null);
		setError(null);

		let pingMs: number | null = null;
		let jitterMs: number | null = null;
		let downloadMbps: number | null = null;
		let uploadMbps: number | null = null;
		let downloadSource = "Cloudflare speed endpoint (speed.cloudflare.com)";
		let uploadError: string | null = null;

		try {
			// --- Ping: 5 timed tiny downloads, median + mean consecutive delta.
			setCurrentTest("ping");
			const pings: number[] = [];
			for (let i = 0; i < 5; i++) {
				const start = performance.now();
				const res = await timedFetch(`${CF_DOWN}?bytes=0&r=${Date.now()}-${i}`);
				await res.arrayBuffer();
				if (!res.ok) throw new Error(`Ping endpoint returned HTTP ${res.status}`);
				pings.push(performance.now() - start);
				setProgress(Math.round(((i + 1) / 5) * 15));
			}
			pingMs = median(pings);
			jitterMs =
				pings.length > 1
					? pings.slice(1).reduce((sum, p, i) => sum + Math.abs(p - pings[i]), 0) /
						(pings.length - 1)
					: 0;

			// --- Download: escalating payloads so fast links get a long enough
			// sample and slow links are not stuck on one huge transfer.
			setCurrentTest("download");
			try {
				let totalBytes = 0;
				const start = performance.now();
				const stages = [1_000_000, 10_000_000, 25_000_000];
				for (const stageBytes of stages) {
					const stageStartBytes = totalBytes;
					const received = await downloadChunk(stageBytes, (r) => {
						const planned = 36_000_000;
						setProgress(
							15 + Math.min(45, Math.round(((stageStartBytes + r) / planned) * 45)),
						);
					});
					totalBytes += received;
					const elapsed = (performance.now() - start) / 1000;
					// Enough sample: >4s elapsed, or >10MB in >1.5s.
					if (elapsed > 4 || (totalBytes >= 10_000_000 && elapsed > 1.5)) break;
				}
				downloadMbps = mbps(totalBytes, (performance.now() - start) / 1000);
			} catch {
				// Fallback: time repeated fetches of a same-origin asset and
				// count the bytes that actually arrived.
				downloadSource = `fallback: same-origin asset (${FALLBACK_ASSET}) — Cloudflare endpoint unreachable`;
				let totalBytes = 0;
				const start = performance.now();
				for (let i = 0; i < 8; i++) {
					const res = await timedFetch(`${FALLBACK_ASSET}?r=${Date.now()}-${i}`);
					if (!res.ok) throw new Error(`Fallback asset returned HTTP ${res.status}`);
					const buf = await res.arrayBuffer();
					totalBytes += buf.byteLength;
					setProgress(15 + Math.round(((i + 1) / 8) * 45));
					if ((performance.now() - start) / 1000 > 4) break;
				}
				if (totalBytes === 0) throw new Error("No bytes received during download test");
				downloadMbps = mbps(totalBytes, (performance.now() - start) / 1000);
			}
			setProgress(60);

			// --- Upload: POST real payloads to Cloudflare's __up endpoint.
			// fetch() exposes no upload progress, so the bar advances per stage.
			setCurrentTest("upload");
			try {
				let totalBytes = 0;
				const start = performance.now();
				const stages = [1_000_000, 5_000_000, 10_000_000];
				for (let s = 0; s < stages.length; s++) {
					const payload = new Uint8Array(stages[s]).fill(120);
					const res = await timedFetch(CF_UP, {
						method: "POST",
						body: payload,
						headers: { "Content-Type": "application/octet-stream" },
					});
					await res.arrayBuffer().catch(() => undefined);
					if (!res.ok) throw new Error(`Upload endpoint returned HTTP ${res.status}`);
					totalBytes += stages[s];
					setProgress(60 + Math.round(((s + 1) / stages.length) * 40));
					const elapsed = (performance.now() - start) / 1000;
					if (elapsed > 4 || (totalBytes >= 5_000_000 && elapsed > 1.5)) break;
				}
				uploadMbps = mbps(totalBytes, (performance.now() - start) / 1000);
			} catch (e) {
				uploadError =
					e instanceof Error
						? `Upload could not be measured (${e.message}). Your network or a blocker may be preventing the upload request.`
						: "Upload could not be measured.";
			}

			setResults({
				downloadMbps,
				uploadMbps,
				pingMs,
				jitterMs,
				downloadSource,
				uploadError,
				timestamp: new Date().toLocaleString(),
			});
			toast.success("Speed test completed");
		} catch (e) {
			setError(
				e instanceof Error
					? `Speed test failed: ${e.message}. The measurement endpoints may be blocked by your network, VPN, or an ad/privacy blocker — no result was estimated.`
					: "Speed test failed. No result was estimated.",
			);
			toast.error("Speed test failed");
		} finally {
			runningRef.current = false;
			setIsTestRunning(false);
			setCurrentTest("");
			setProgress(0);
		}
	};

	const getSpeedCategory = (speed: number) => {
		if (speed < 25) return { label: "Slow", color: "text-destructive" };
		if (speed < 50) return { label: "Fair", color: "text-primary" };
		if (speed < 100) return { label: "Good", color: "text-primary" };
		return { label: "Excellent", color: "text-primary" };
	};

	return (
		<div className="max-w-4xl mx-auto space-y-6">
			<Card className="border-border/60 shadow-sm overflow-hidden">
				<CardContent className="p-6 sm:p-10 flex flex-col items-center justify-center text-center">
					{!isTestRunning && !results && (
						<div className="space-y-6 py-6 max-w-sm mx-auto">
							<button
								type="button"
								onClick={runSpeedTest}
								className="w-36 h-36 rounded-full bg-gradient-to-tr from-primary/90 to-primary text-primary-foreground font-bold text-lg shadow-xl hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center mx-auto ring-8 ring-primary/10 hover:ring-primary/20 group"
							>
								<Play className="h-8 w-8 mb-1 fill-current group-hover:translate-x-0.5 transition-transform" />
								<span>START</span>
							</button>
							<div>
								<div className="text-base font-semibold text-foreground">
									Ready to Measure Connection
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									Transfers real test data to and from Cloudflare&apos;s speed
									endpoints (speed.cloudflare.com) and times it — typically a
									few MB to a few tens of MB depending on your connection.
								</p>
								{error && (
									<p className="text-xs text-destructive mt-3" role="alert">
										{error}
									</p>
								)}
							</div>
						</div>
					)}

					{isTestRunning && (
						<div className="space-y-6 py-4 w-full max-w-md mx-auto">
							<div className="w-36 h-36 rounded-full border-4 border-primary/20 border-t-primary animate-spin flex items-center justify-center mx-auto">
								<div className="text-2xl font-mono font-bold text-foreground">
									{progress}%
								</div>
							</div>
							<div className="space-y-2">
								<div className="text-sm font-semibold uppercase tracking-wider text-primary">
									{currentTest === "download"
										? "Testing Download Throughput..."
										: currentTest === "upload"
											? "Testing Upload Capability..."
											: "Measuring Latency & Jitter..."}
								</div>
								<Progress value={progress} className="h-2 w-full max-w-xs mx-auto" />
							</div>
						</div>
					)}

					{results && (
						<div className="space-y-8 w-full">
							<div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-border/40">
								<div className="text-left">
									<span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
										Connection Test Summary
									</span>
									<div className="text-xs text-muted-foreground">
										Completed on {results.timestamp} · Measured via{" "}
										{results.downloadSource}
									</div>
								</div>
								<Button
									onClick={runSpeedTest}
									variant="outline"
									size="sm"
									className="h-8 text-xs font-semibold"
								>
									<RefreshCw className="h-3.5 w-3.5 mr-1.5" />
									Retest Speed
								</Button>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
								<div className="p-5 rounded-2xl border border-border/60 bg-muted/20 text-center space-y-1">
									<div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
										<Download className="h-3.5 w-3.5 text-primary" />
										Download
									</div>
									<div className="text-3xl sm:text-4xl font-mono font-bold tracking-tight text-foreground">
										{results.downloadMbps !== null
											? results.downloadMbps.toFixed(2)
											: "—"}
									</div>
									<div className="text-xs text-muted-foreground">Mbps</div>
									{results.downloadMbps !== null && (
										<div className="pt-1">
											<span className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
												{getSpeedCategory(results.downloadMbps).label}
											</span>
										</div>
									)}
								</div>

								<div className="p-5 rounded-2xl border border-border/60 bg-muted/20 text-center space-y-1">
									<div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
										<Upload className="h-3.5 w-3.5 text-primary" />
										Upload
									</div>
									<div className="text-3xl sm:text-4xl font-mono font-bold tracking-tight text-foreground">
										{results.uploadMbps !== null
											? results.uploadMbps.toFixed(2)
											: "—"}
									</div>
									<div className="text-xs text-muted-foreground">Mbps</div>
									{results.uploadMbps !== null ? (
										<div className="pt-1">
											<span className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
												{getSpeedCategory(results.uploadMbps).label}
											</span>
										</div>
									) : (
										results.uploadError && (
											<p className="text-[11px] text-destructive pt-1">
												{results.uploadError}
											</p>
										)
									)}
								</div>

								<div className="p-5 rounded-2xl border border-border/60 bg-muted/20 text-center space-y-1">
									<div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
										<Clock className="h-3.5 w-3.5 text-primary" />
										Latency (Ping)
									</div>
									<div className="text-3xl sm:text-4xl font-mono font-bold tracking-tight text-foreground">
										{results.pingMs !== null ? results.pingMs.toFixed(0) : "—"}
									</div>
									<div className="text-xs text-muted-foreground">
										ms
										{results.jitterMs !== null &&
											` (${results.jitterMs.toFixed(1)} ms jitter)`}
									</div>
									{results.pingMs !== null && (
										<div className="pt-1">
											<span className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
												{results.pingMs < 30 ? "Optimal" : "Acceptable"}
											</span>
										</div>
									)}
								</div>
							</div>
						</div>
					)}
				</CardContent>
			</Card>

			<div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
				<div className="p-3.5 rounded-xl border border-border/60 bg-card/60 text-center">
					<div className="text-xs font-semibold text-foreground">Web Browsing</div>
					<div className="text-lg font-bold text-primary mt-1">1–5 Mbps</div>
					<div className="text-[11px] text-muted-foreground mt-0.5">Email &amp; Socials</div>
				</div>
				<div className="p-3.5 rounded-xl border border-border/60 bg-card/60 text-center">
					<div className="text-xs font-semibold text-foreground">HD Streaming</div>
					<div className="text-lg font-bold text-primary mt-1">5–25 Mbps</div>
					<div className="text-[11px] text-muted-foreground mt-0.5">1080p Video</div>
				</div>
				<div className="p-3.5 rounded-xl border border-border/60 bg-card/60 text-center">
					<div className="text-xs font-semibold text-foreground">4K UHD Video</div>
					<div className="text-lg font-bold text-primary mt-1">25+ Mbps</div>
					<div className="text-[11px] text-muted-foreground mt-0.5">Ultra HD &amp; HDR</div>
				</div>
				<div className="p-3.5 rounded-xl border border-border/60 bg-card/60 text-center">
					<div className="text-xs font-semibold text-foreground">Cloud Gaming</div>
					<div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">
						&lt;35 ms
					</div>
					<div className="text-[11px] text-muted-foreground mt-0.5">Low Latency</div>
				</div>
			</div>
		</div>
	);
}
