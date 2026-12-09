"use client";

import { useState } from "react";
import { SOPKIT_MEDIA_API_URL } from "@/constants/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface SslApiResponse {
	domain: string;
	valid: boolean;
	authorized: boolean;
	authorizationError: string | null;
	issuer: string;
	subject: string;
	expires: string;
	daysLeft: number;
	protocol: string;
	cipher?: string;
	altNames?: string[];
	error?: string;
}

export default function SslCertificateChecker() {
	const [domain, setDomain] = useState("");
	const [loading, setLoading] = useState(false);
	const [result, setResult] = useState<SslApiResponse | null>(null);
	const [error, setError] = useState("");

	const check = async () => {
		setLoading(true);
		setError("");
		setResult(null);
		try {
			const base = SOPKIT_MEDIA_API_URL.replace(/\/+$/, "");
			const resp = await fetch(`${base}/v1/net/ssl?domain=${encodeURIComponent(domain.trim())}`);
			const data = (await resp.json()) as SslApiResponse;
			if (!resp.ok || data.error) throw new Error(data.error || `TLS check failed (HTTP ${resp.status})`);
			setResult(data);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not inspect TLS certificate.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg">SSL / TLS Certificate Checker</CardTitle>
			</CardHeader>
			<CardContent className="space-y-3">
				<div className="flex flex-col gap-2 sm:flex-row">
					<Input
						placeholder="sopkit.space"
						value={domain}
						onChange={(e) => setDomain(e.target.value)}
						className="rounded-xl"
					/>
					<Button onClick={check} disabled={loading || !domain.trim()} className="rounded-xl shrink-0">
						{loading ? "Checking..." : "Check SSL"}
					</Button>
				</div>
				<p className="text-[11px] text-muted-foreground">
					Verified via live TLS handshake on SopKit Network API (:443 SNI).
				</p>
				{error && <p className="text-sm text-destructive">{error}</p>}
				{result && (
					<div className="space-y-2 text-sm pt-1">
						<div className="flex gap-2 items-center">
							<span className={`font-bold ${result.valid ? "text-emerald-600" : "text-destructive"}`}>
								{result.valid ? "Valid TLS Certificate" : `Invalid (${result.authorizationError || "Expired"})`}
							</span>
						</div>
						<div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
							<span>Subject:</span>
							<span className="font-mono text-foreground">{result.subject}</span>
							<span>Issuer:</span>
							<span className="font-mono text-foreground">{result.issuer}</span>
							<span>Expires:</span>
							<span className="text-foreground">{result.expires}</span>
							<span>Days left:</span>
							<span className={result.daysLeft < 30 ? "text-destructive font-medium" : "text-foreground"}>
								{result.daysLeft} days
							</span>
							<span>Protocol:</span>
							<span className="font-mono text-foreground">{result.protocol}</span>
							{result.cipher && (
								<>
									<span>Cipher:</span>
									<span className="font-mono text-foreground">{result.cipher}</span>
								</>
							)}
						</div>
						{result.altNames && result.altNames.length > 0 && (
							<p className="text-xs text-muted-foreground">
								SANs: <span className="font-mono">{result.altNames.join(", ")}</span>
							</p>
						)}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
