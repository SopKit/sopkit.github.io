"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Gauge, X } from "lucide-react";
import { DS, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, ErrorText, SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { fileTime, FULL_PLAN, LIGHT_PLAN, maxBytes, MB, measureDownload, measurePing, measureUpload, NEEDS } from "@/lib/network/speed";
import { cn } from "@/lib/utils";

type Step = "ping" | "download" | "upload";
interface Result {
	ping?: number;
	jitter?: number;
	place?: string;
	down?: number;
	up?: number;
	upError?: string;
	bytes: number;
	at?: string;
}

const STEP_TEXT: Record<Step, string> = { ping: "Timing round trips", download: "Downloading test data", upload: "Uploading test data" };
const show = (n: number) => (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2));

export default function InternetSpeedTestTool() {
	const [light, setLight] = useState(false);
	const [step, setStep] = useState<Step | null>(null);
	const [progress, setProgress] = useState(0);
	const [live, setLive] = useState<number | null>(null);
	const [result, setResult] = useState<Result | null>(null);
	const [error, setError] = useState<string | null>(null);
	const runRef = useRef<AbortController | null>(null);

	useEffect(() => () => runRef.current?.abort(), []);

	const run = async () => {
		runRef.current?.abort();
		const controller = new AbortController();
		runRef.current = controller;
		const { signal } = controller;
		const plan = light ? LIGHT_PLAN : FULL_PLAN;
		const next: Result = { bytes: 0 };
		let painted = 0;
		// Data arrives in hundreds of pieces a second; four updates a second are readable.
		const report = (done: number, speed?: number) => {
			const now = performance.now();
			if (signal.aborted || (done < 1 && now - painted < 250)) return;
			painted = now;
			setProgress(Math.round(done * 100));
			if (speed !== undefined) setLive(speed);
		};
		const begin = (s: Step) => {
			setStep(s);
			setProgress(0);
			setLive(null);
			painted = 0;
		};
		setResult(null);
		setError(null);
		try {
			begin("ping");
			const ping = await measurePing(signal, report);
			Object.assign(next, { ping: ping.ping, jitter: ping.jitter, place: ping.place });
			setResult({ ...next });
			begin("download");
			const down = await measureDownload(plan, signal, report);
			next.down = down.speed;
			next.bytes += down.bytes;
			setResult({ ...next });
			begin("upload");
			try {
				const up = await measureUpload(plan, ping.ping, signal, report);
				next.up = up.speed;
				next.bytes += up.bytes;
			} catch (e) {
				if (signal.aborted) throw e;
				next.upError = (e as Error).message;
			}
			next.at = new Date().toLocaleString();
			setResult({ ...next });
		} catch (e) {
			if (!signal.aborted) setError(`${(e as Error).message} No speed was guessed.`);
		} finally {
			if (runRef.current === controller) {
				setStep(null);
				setLive(null);
			}
		}
	};
	const stop = () => {
		runRef.current?.abort();
		setStep(null);
		setLive(null);
		setResult((r) => (r?.at ? r : null));
	};

	const finished = Boolean(result?.at);
	const cards: { label: string; unit: string; value?: number; step: Step; note?: string }[] = [
		{ label: "Download", unit: "Mbps", value: step === "download" ? (live ?? undefined) : result?.down, step: "download" },
		{ label: "Upload", unit: "Mbps", value: step === "upload" ? (live ?? undefined) : result?.up, step: "upload", note: result?.upError ? "Not measured" : undefined },
		{ label: "Ping", unit: "ms", value: result?.ping, step: "ping", note: result?.jitter !== undefined ? `Jitter ${result.jitter.toFixed(1)} ms` : undefined },
	];
	const summary = finished && result ? `Download ${show(result.down ?? 0)} Mbps, upload ${result.up !== undefined ? `${show(result.up)} Mbps` : "not measured"}, ping ${result.ping?.toFixed(0)} ms, jitter ${result.jitter?.toFixed(1)} ms (${result.at})` : "";

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<Gauge className="h-4 w-4" aria-hidden="true" />} title="Connection speed" subtitle="Test data goes to and from Cloudflare (speed.cloudflare.com), which sees your IP address." />
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
					{cards.map((c) => (
						<div key={c.label} className={cn("rounded-(--radius-container) border bg-(--color-background-muted) p-4 text-center", step === c.step ? "border-(--color-accent)" : "border-(--color-border)")}>
							<p className="text-sm text-(--color-text-secondary)">{c.label}</p>
							<p className="text-4xl font-bold tabular-nums">{c.value === undefined ? "–" : c.unit === "ms" ? c.value.toFixed(0) : show(c.value)}</p>
							<p className="text-sm text-(--color-text-secondary)">{c.unit}</p>
							<p className="min-h-4 text-xs text-(--color-text-secondary)">{c.note}</p>
						</div>
					))}
				</div>
				<div className="min-h-10 space-y-2">
					{step ? (
						<>
							<p role="status" className="text-sm font-medium">
								{STEP_TEXT[step]}
							</p>
							<Progress value={progress} className="h-2 w-full" aria-label={STEP_TEXT[step]} />
						</>
					) : (
						<p role="status" className="text-sm">
							{finished && result ? `Done. ${(result.bytes / MB).toFixed(0)} MB of data was used${result.place ? `, to the Cloudflare site ${result.place}` : ""}.` : error ? "" : "Press Start test. Close downloads and video first, so they do not take part of the speed."}
						</p>
					)}
				</div>
				{error && <ErrorText>{error}</ErrorText>}
				{result?.upError && <ErrorText>Upload was not measured. {result.upError}</ErrorText>}
				<div className="flex flex-wrap items-center gap-3">
					{step ? (
						<Button type="button" size="lg" variant="outline" className="min-h-12 min-w-40" onClick={stop}>
							Stop
						</Button>
					) : (
						<Button type="button" size="lg" className="min-h-12 min-w-40" onClick={() => void run()}>
							{finished || error ? "Test again" : "Start test"}
						</Button>
					)}
					{finished && <CopyButton text={summary} label="Copy result" />}
				</div>
				<div className={DS.panel.divider}>
					<SwitchRow id="speed-light" label="Use less data" hint={`A test uses up to ${Math.round(maxBytes(light ? LIGHT_PLAN : FULL_PLAN) / MB)} MB now. Less data is less exact on fast connections.`} checked={light} onChange={setLight} />
				</div>
			</ToolPanel>
			{finished && result?.down !== undefined && (
				<ToolPanel>
					<ToolSectionTitle title="What this is enough for" subtitle="Speeds published by Netflix and Zoom, for one device at a time." />
					<div className="overflow-x-auto">
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-3 font-medium">Use</th>
									<th scope="col" className="py-2 pr-3 font-medium">Needs</th>
									<th scope="col" className="py-2 font-medium">Yours</th>
								</tr>
							</thead>
							<tbody>
								{NEEDS.map((need) => {
									const unknown = need.up > 0 && result.up === undefined;
									const ok = (result.down ?? 0) >= need.down && (need.up === 0 || (result.up ?? 0) >= need.up);
									return (
										<tr key={need.label} className="border-t border-(--color-border)">
											<th scope="row" className="py-2 pr-3 text-left font-normal">{need.label}</th>
											<td className="py-2 pr-3">
												{need.down} Mbps down{need.up ? `, ${need.up} up` : ""}
											</td>
											<td className="py-2">
												{unknown ? (
													"Upload unknown"
												) : (
													<span className="inline-flex items-center gap-1.5 font-medium">
														{ok ? <Check className="h-4 w-4 text-(--color-text-success)" aria-hidden="true" /> : <X className="h-4 w-4 text-(--color-text-error)" aria-hidden="true" />}
														{ok ? "Enough" : "Too slow"}
													</span>
												)}
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
					<p className="text-sm">
						A 1 GB file would take about {fileTime(1e9, result.down)} to download{result.up ? ` and ${fileTime(1e9, result.up)} to upload` : ""}.
					</p>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
