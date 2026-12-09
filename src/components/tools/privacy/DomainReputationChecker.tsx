"use client";

import { useState } from "react";
import { SOPKIT_MEDIA_API_URL } from "@/constants/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface DomainCheckResponse {
	domain: string;
	score: number;
	flags: string[];
	registrar?: string | null;
	createdDate?: string | null;
	expiresDate?: string | null;
	ageDays?: number | null;
	dns?: {
		a: string[];
		aaaa: string[];
		mx: string[];
		ns: string[];
	};
	error?: string;
}

export default function DomainReputationChecker() {
	const [domain, setDomain] = useState("");
	const [loading, setLoading] = useState(false);
	const [result, setResult] = useState<DomainCheckResponse | null>(null);
	const [error, setError] = useState("");

	const check = async () => {
		setLoading(true);
		setError("");
		setResult(null);
		try {
			const base = SOPKIT_MEDIA_API_URL.replace(/\/+$/, "");
			const resp = await fetch(`${base}/v1/net/domain?domain=${encodeURIComponent(domain.trim())}`);
			const data = (await resp.json()) as DomainCheckResponse;
			if (!resp.ok || data.error) throw new Error(data.error || `Lookup failed (HTTP ${resp.status})`);
			setResult(data);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not check domain reputation.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg">Domain Reputation, RDAP Age & DNS Checker</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3">
				<div className="flex flex-col gap-2 sm:flex-row">
					<Input
						placeholder="example.com"
						value={domain}
						onChange={(e) => setDomain(e.target.value)}
						className="rounded-xl"
					/>
					<Button onClick={check} disabled={loading || !domain.trim()} className="rounded-xl shrink-0">
						{loading ? "Checking..." : "Check Domain"}
					</Button>
				</div>
				<p className="text-[11px] text-muted-foreground">
					Live RDAP WHOIS age, registrar, SPF/DMARC, and DNS lookup via SopKit Network API.
				</p>
				{error && <p className="text-sm text-destructive">{error}</p>}
				{result && (
					<div className="space-y-3 pt-1">
						<div className="flex gap-2 items-center">
							<span
								className={`text-lg font-bold ${
									result.score >= 70 ? "text-emerald-600" : result.score >= 40 ? "text-amber-600" : "text-destructive"
								}`}
							>
								{result.score >= 70 ? "Good" : result.score >= 40 ? "Fair" : "Risky"}
							</span>
							<span className="text-sm text-muted-foreground">Score: {result.score}/100</span>
						</div>

						{(result.registrar || result.createdDate || result.expiresDate) && (
							<div className="grid grid-cols-2 gap-1.5 text-xs text-muted-foreground rounded-xl border border-border p-2.5">
								{result.registrar && (
									<>
										<span>Registrar:</span>
										<span className="text-foreground font-medium">{result.registrar}</span>
									</>
								)}
								{result.createdDate && (
									<>
										<span>Registered:</span>
										<span className="font-mono text-foreground">{result.createdDate}</span>
									</>
								)}
								{result.expiresDate && (
									<>
										<span>Expires:</span>
										<span className="font-mono text-foreground">{result.expiresDate}</span>
									</>
								)}
							</div>
						)}

						<ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1">
							{result.flags.map((f, i) => (
								<li key={i}>{f}</li>
							))}
						</ul>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
