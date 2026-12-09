"use client";

import { useState } from "react";
import { SOPKIT_MEDIA_API_URL } from "@/constants/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface HeadersApiResponse {
	finalUrl: string;
	status: number;
	statusText: string;
	elapsedMs: number;
	redirectChain: Array<{ url: string; status: number }>;
	headers: Record<string, string>;
	score: number;
	passed: string[];
	issues: string[];
	error?: string;
}

export default function SecurityHeadersChecker() {
	const [url, setUrl] = useState("");
	const [loading, setLoading] = useState(false);
	const [result, setResult] = useState<HeadersApiResponse | null>(null);
	const [error, setError] = useState("");

	const check = async () => {
		setLoading(true);
		setError("");
		setResult(null);
		try {
			const target = url.trim().startsWith("http") ? url.trim() : `https://${url.trim()}`;
			const base = SOPKIT_MEDIA_API_URL.replace(/\/+$/, "");
			const resp = await fetch(`${base}/v1/net/headers?url=${encodeURIComponent(target)}`);
			const data = (await resp.json()) as HeadersApiResponse;
			if (!resp.ok || data.error) throw new Error(data.error || `Inspection failed (HTTP ${resp.status})`);
			setResult(data);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not inspect headers for that URL.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg">Security Headers & Redirect Checker</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3">
				<div className="flex flex-col gap-2 sm:flex-row">
					<Input
						placeholder="https://example.com"
						value={url}
						onChange={(e) => setUrl(e.target.value)}
						className="rounded-xl"
					/>
					<Button onClick={check} disabled={loading || !url.trim()} className="rounded-xl shrink-0">
						{loading ? "Checking..." : "Check Headers"}
					</Button>
				</div>
				<p className="text-[11px] text-muted-foreground">
					Inspected via SopKit Network API (SSRF-guarded server-side HTTP tracer).
				</p>
				{error && <p className="text-sm text-destructive">{error}</p>}
				{result && (
					<div className="space-y-3 pt-1">
						<div className="flex flex-wrap items-center gap-3">
							<span className="text-xl font-bold">{result.score}/100</span>
							<span
								className={`text-sm font-medium ${
									result.score >= 75 ? "text-emerald-600" : result.score >= 50 ? "text-amber-600" : "text-destructive"
								}`}
							>
								{result.score >= 75 ? "Good" : result.score >= 50 ? "Fair" : "Weak"}
							</span>
							<span className="font-mono text-xs text-muted-foreground">
								HTTP {result.status} · {result.elapsedMs}ms · {result.redirectChain.length} hop(s)
							</span>
						</div>

						{result.passed.length > 0 && (
							<div className="space-y-1">
								<p className="text-xs font-semibold text-foreground">Present Security Headers</p>
								<ul className="list-disc pl-4 text-xs text-emerald-700 dark:text-emerald-400 space-y-1 font-mono">
									{result.passed.map((item, i) => (
										<li key={i}>{item}</li>
									))}
								</ul>
							</div>
						)}

						{result.issues.length > 0 && (
							<div className="space-y-1">
								<p className="text-xs font-semibold text-foreground">Missing / Weak Headers</p>
								<ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1">
									{result.issues.map((iss, i) => (
										<li key={i}>{iss}</li>
									))}
								</ul>
							</div>
						)}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
