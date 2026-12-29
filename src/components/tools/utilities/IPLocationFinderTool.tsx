"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { checkAddress, locate, type IpDetails } from "@/lib/network/ip";

const EXAMPLES = [
	["8.8.8.8", "Google DNS"],
	["1.1.1.1", "Cloudflare DNS"],
	["2001:4860:4860::8888", "IPv6"],
] as const;

export default function IPLocationFinderTool() {
	const [address, setAddress] = useState("");
	const [details, setDetails] = useState<IpDetails | null>(null);
	const [own, setOwn] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const requestRef = useRef<AbortController | null>(null);

	useEffect(() => () => requestRef.current?.abort(), []);

	const find = async (ip: string | null) => {
		requestRef.current?.abort();
		setError(null);
		setDetails(null);
		let target: string | null = null;
		if (ip !== null) {
			const checked = checkAddress(ip);
			if ("error" in checked) {
				setError(checked.error);
				setBusy(false);
				return;
			}
			target = checked.ip;
		}
		const controller = new AbortController();
		requestRef.current = controller;
		const timer = setTimeout(() => controller.abort(new Error("ipapi.co did not answer within 15 seconds. Try again.")), 15_000);
		setBusy(true);
		try {
			const found = await locate(target, controller.signal);
			setDetails(found);
			setOwn(ip === null);
		} catch (e) {
			if (requestRef.current === controller) {
				const timedOut = controller.signal.aborted ? (controller.signal.reason as Error) : (e as Error);
				if (timedOut.name !== "AbortError") setError(timedOut.message);
			}
		} finally {
			clearTimeout(timer);
			if (requestRef.current === controller) setBusy(false);
		}
	};

	const place = details ? [details.city, details.region, details.country].filter(Boolean).join(", ") : "";
	const point = details && details.latitude !== null && details.longitude !== null ? `${details.latitude}, ${details.longitude}` : "";

	return (
		<ToolShell>
			<ToolPanel>
				<form
					className="space-y-4"
					onSubmit={(e) => {
						e.preventDefault();
						void find(address);
					}}
				>
					<ToolSectionTitle icon={<Search className="h-4 w-4" aria-hidden="true" />} title="Address to look up" subtitle="The address you look up, and your own, are sent to the location service ipapi.co." />
					<ToolField label="IP address (IPv4 or IPv6)" value={address} placeholder="8.8.8.8" autoComplete="off" autoCapitalize="none" spellCheck={false} onChange={(e) => setAddress(e.target.value)} className="font-mono" />
					<div className="flex flex-wrap gap-2">
						<Button type="submit" size="lg" className="min-h-11" disabled={busy}>
							Look up
						</Button>
						<Button type="button" size="lg" variant="outline" className="min-h-11" disabled={busy} onClick={() => void find(null)}>
							Look up my IP
						</Button>
					</div>
					<div className="flex flex-wrap items-center gap-2 text-sm">
						<span className="text-(--color-text-secondary)">Examples:</span>
						{EXAMPLES.map(([ip, label]) => (
							<Button
								key={ip}
								type="button"
								size="sm"
								variant="outline"
								disabled={busy}
								onClick={() => {
									setAddress(ip);
									void find(ip);
								}}
							>
								{label}
							</Button>
						))}
					</div>
				</form>
				<p role="status" className="text-sm">
					{busy ? "Asking ipapi.co" : ""}
				</p>
				{error && <ErrorText>{error}</ErrorText>}
			</ToolPanel>
			{details && (
				<ToolPanel>
					<div className="flex items-start justify-between gap-3">
						<ToolSectionTitle icon={<MapPin className="h-4 w-4" aria-hidden="true" />} title={own ? "Your public address" : "Result"} />
						<CopyButton text={details.ip} label="Copy IP" />
					</div>
					<div>
						<p className="font-mono text-2xl font-bold [overflow-wrap:anywhere]">{details.ip}</p>
						<p>{place || "No location is on record for this address."}</p>
					</div>
					<Facts
						rows={[
							["Type", details.version],
							["Network owner", details.network],
							["Network number (ASN)", details.asn],
							["Postal code", details.postal],
							["Time zone", details.timezone ? `${details.timezone}${details.utcOffset ? ` (UTC${details.utcOffset})` : ""}` : ""],
							["Approximate point", point],
						]}
					/>
					{point && (
						<Button asChild variant="outline" size="sm">
							<a href={`https://www.openstreetmap.org/?mlat=${details.latitude}&mlon=${details.longitude}#map=9/${details.latitude}/${details.longitude}`} target="_blank" rel="noopener noreferrer">
								Open the point on OpenStreetMap
							</a>
						</Button>
					)}
					<p className="text-xs text-(--color-text-secondary)">The point is a guess for the network, often the center of a city or the provider&apos;s office. It is not where a person or device is.</p>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
