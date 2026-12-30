"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { SERVER_SILENT, SOPKIT_MEDIA_API_URL } from "@/constants/config";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { hostFrom } from "@/lib/privacy/host";
import { certificateDays, expiryAdvice, explainTlsError, nameCovers, type CertificateFacts } from "@/lib/privacy/tls-report";
import { Finding, Findings, useRequest } from "./parts";

export default function SslCertificateChecker() {
	const [domain, setDomain] = useState("");
	const [result, setResult] = useState<CertificateFacts | null>(null);
	const [error, setError] = useState<string | null>(null);
	const { busy, run, cancel } = useRequest(30);

	const check = (raw: string) => {
		setResult(null);
		setError(null);
		cancel();
		const read = hostFrom(raw);
		if ("error" in read) {
			setError(read.error);
			return;
		}
		void run(
			async (signal) => {
				const response = await fetch(`${SOPKIT_MEDIA_API_URL.replace(/\/+$/, "")}/v1/net/ssl?domain=${encodeURIComponent(read.host)}`, { signal });
				const data = (await response.json().catch(() => null)) as (CertificateFacts & { error?: string }) | null;
				if (!response.ok || !data || data.error) throw new Error(data?.error || `Our server answered with HTTP ${response.status}.`);
				return data;
			},
			setResult,
			(reason, e) =>
				setError(
					reason === "slow"
						? `${read.host} did not answer within 30 seconds.`
						: e instanceof TypeError
							? SERVER_SILENT
							: /HTTP 5/.test(e.message)
							? `No certificate received from ${read.host}. The name may be wrong, or nothing answers on port 443. If the site opens with https in your browser, it may block our server.`
							: e.message,
				),
		);
	};

	const names = result?.altNames ?? [];
	const covering = result ? names.find((n) => nameCovers(result.domain, n)) : undefined;
	const lifetime = result ? certificateDays(result.validFrom, result.validTo) : null;
	const old = result ? /^(?:SSLv|TLSv1$|TLSv1\.1$)/.test(result.protocol) : false;

	return (
		<ToolShell>
			<ToolPanel>
				<form
					className="space-y-4"
					onSubmit={(e) => {
						e.preventDefault();
						check(domain);
					}}
				>
					<ToolSectionTitle icon={<Lock className="h-4 w-4" aria-hidden="true" />} title="Website to check" subtitle="The domain goes to our server, which opens a TLS connection on port 443 and reads the certificate." />
					<ToolField label="Domain name" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="example.com" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} hint="Check www and the bare domain separately. They can have different certificates." />
					<div className="flex flex-wrap gap-2">
						<Button type="submit" size="lg" className="min-h-11" disabled={busy}>
							Check SSL
						</Button>
						<Button
							type="button"
							size="lg"
							variant="outline"
							className="min-h-11"
							disabled={busy}
							onClick={() => {
								setDomain("example.com");
								check("example.com");
							}}
						>
							Try example.com
						</Button>
					</div>
				</form>
				<p role="status" className="text-sm">
					{busy ? "Connecting" : result ? `Certificate received from ${result.domain}.` : ""}
				</p>
				{error && <ErrorText>{error}</ErrorText>}
			</ToolPanel>
			{result && (
				<ToolPanel>
					<Findings>
						{result.authorized ? (
							<Finding tone="good" tag="Trusted" title={`The certificate of ${result.domain} passes the check`}>
								<p>The chain leads to a public authority, the name fits, and the dates are right.</p>
							</Finding>
						) : (
							<Finding tone="bad" tag="Not trusted" title={explainTlsError(result.authorizationError, result.domain)}>
								{result.authorizationError && <p>Error code: {result.authorizationError}</p>}
							</Finding>
						)}
						<Finding tone={result.daysLeft <= 14 ? "bad" : result.daysLeft <= 30 ? "warn" : "good"} tag={result.daysLeft < 0 ? "Expired" : `${result.daysLeft} ${result.daysLeft === 1 ? "day" : "days"} left`} title={`Valid until ${result.validTo ?? result.expires}`}>
							<p>{expiryAdvice(result.daysLeft)}</p>
						</Finding>
						{old && (
							<Finding tone="warn" tag="Old" title={`The connection used ${result.protocol}`}>
								<p>Current browsers refuse TLS 1.0 and 1.1. Turn on TLS 1.2 and 1.3.</p>
							</Finding>
						)}
					</Findings>
					<Facts
						rows={[
							["Issued by", result.issuer],
							["Issued to", result.subject],
							["Valid from", result.validFrom],
							lifetime === null ? null : ["Total lifetime", `${lifetime} days`],
							covering ? ["Name that covers this domain", covering] : null,
							["Protocol", result.protocol],
							["Cipher", result.cipher?.replace(/\s*\(.*\)$/, "")],
							["Serial number", result.serialNumber],
						]}
					/>
					{names.length > 0 && (
						<div>
							<h2 className="text-sm font-semibold">{names.length >= 20 ? "First 20 names on the certificate" : `Names on the certificate (${names.length})`}</h2>
							<p className="mt-1 text-sm text-(--color-text-secondary) [overflow-wrap:anywhere]">{names.join(", ")}</p>
						</div>
					)}
				</ToolPanel>
			)}
		</ToolShell>
	);
}
