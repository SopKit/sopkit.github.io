"use client";

import { QrCode, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ToolField, ToolPanel, ToolPreviewFrame, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackToolAction } from "@/lib/analytics";
import { loadQrCodeLibrary } from "@/lib/load-qrcode";
import {
	buildOtpLink,
	decodeBase32,
	DEFAULT_SETTINGS,
	newSecret,
	parseOtpLink,
	settingsProblem,
	totp,
	type TotpAlgorithm,
} from "@/lib/security/totp";

/** The example secret from the Google Authenticator documentation. */
const SAMPLE = "JBSWY3DPEHPK3PXP";

const messageOf = (problem: unknown) => (problem instanceof Error ? problem.message : String(problem));

export default function TotpTool() {
	const [input, setInput] = useState(SAMPLE);
	const [digits, setDigits] = useState(String(DEFAULT_SETTINGS.digits));
	const [period, setPeriod] = useState(String(DEFAULT_SETTINGS.period));
	const [algorithm, setAlgorithm] = useState<TotpAlgorithm>(DEFAULT_SETTINGS.algorithm);
	const [account, setAccount] = useState("");
	const [issuer, setIssuer] = useState("");
	const [now, setNow] = useState<number | null>(null);
	const [codes, setCodes] = useState<{ step: number; current: string; next: string } | null>(null);
	const [error, setError] = useState("");
	const [qr, setQr] = useState<{ link: string; image: string } | null>(null);
	const [qrError, setQrError] = useState("");

	// The clock is only read in the browser, because the page itself is built ahead of time.
	useEffect(() => {
		const tick = () => setNow(Math.floor(Date.now() / 1000));
		tick();
		const timer = setInterval(tick, 250);
		return () => clearInterval(timer);
	}, []);

	const isLink = /^\s*otpauth:/i.test(input);
	const { settings, problem } = useMemo(() => {
		try {
			if (isLink) return { settings: parseOtpLink(input), problem: "" };
			const typed = { digits: Number(digits), period: Number(period), algorithm };
			decodeBase32(input);
			return { settings: { ...typed, secret: input, account, issuer }, problem: settingsProblem(typed) ?? "" };
		} catch (reason) {
			return { settings: null, problem: messageOf(reason) };
		}
	}, [input, isLink, digits, period, algorithm, account, issuer]);

	const valid = problem ? null : settings;
	const step = valid && now !== null ? Math.floor(now / valid.period) : null;
	const left = valid && now !== null ? valid.period - (now % valid.period) : 0;

	useEffect(() => {
		if (!valid || step === null) {
			setCodes(null);
			return;
		}
		let live = true;
		const at = step * valid.period;
		Promise.all([totp(valid, at), totp(valid, at + valid.period)]).then(
			([current, next]) => {
				if (!live) return;
				setError("");
				setCodes({ step, current, next });
			},
			() => live && setError("This browser could not calculate the code. Update it, or open the page over https."),
		);
		return () => {
			live = false;
		};
	}, [valid, step]);

	const link = valid ? buildOtpLink(valid) : "";
	const showQr = async () => {
		setQrError("");
		trackToolAction("totp-generator", "start");
		try {
			const library = await loadQrCodeLibrary();
			setQr({ link, image: await library.toDataURL(link, { width: 480, margin: 2, errorCorrectionLevel: "M" }) });
		} catch {
			setQrError("The QR code could not be made. Check your connection and try again.");
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<div className="space-y-2">
					<Label htmlFor="totp-secret">Secret key or otpauth:// link</Label>
					<div className="flex flex-wrap items-center gap-2">
						<Input
							id="totp-secret"
							value={input}
							onChange={(event) => setInput(event.target.value)}
							autoComplete="off"
							autoCapitalize="none"
							autoCorrect="off"
							spellCheck={false}
							aria-describedby="totp-secret-hint"
							className="h-11 min-h-11 min-w-0 flex-1 basis-60 font-mono text-base sm:text-sm"
						/>
						<Button type="button" variant="outline" className="h-11 shrink-0" onClick={() => setInput(newSecret())}>
							<RefreshCw className="h-4 w-4" aria-hidden="true" />
							New test secret
						</Button>
					</div>
					<p id="totp-secret-hint" className="text-xs text-(--color-text-secondary)">
						{input === SAMPLE ? "This is a public example. " : ""}Anyone with the key can make your codes, so use an authenticator app for real accounts.
					</p>
				</div>
				{(problem || error) && <ErrorText>{problem || error}</ErrorText>}
				{valid && (
					<div className="flex flex-wrap items-end justify-between gap-4 rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-4">
						<div>
							<p className="text-xs text-(--color-text-secondary)">Code now</p>
							<p className="font-mono text-4xl font-semibold tabular-nums tracking-wider">{codes?.step === step ? codes?.current : "……"}</p>
							<p className="mt-1 text-sm text-(--color-text-secondary)">
								Changes in <span className="tabular-nums">{left}</span> s. Next: <span className="font-mono tabular-nums">{codes?.step === step ? codes?.next : "……"}</span>
							</p>
						</div>
						<CopyButton text={codes?.step === step ? (codes?.current ?? "") : ""} label="Copy code" />
						<div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-(--color-border)">
							<div className="h-full rounded-full bg-(--color-accent)" style={{ width: `${(left / valid.period) * 100}%` }} />
						</div>
					</div>
				)}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle
					title="Settings"
					description={isLink ? "The link above already contains these settings, so they come from there." : "Nearly every service uses 6 digits, 30 seconds and SHA-1."}
				/>
				{isLink ? (
					valid && (
						<p className="text-sm">
							{[valid.issuer, valid.account].filter(Boolean).join(", ") || "No name in the link"}: {valid.digits} digits, {valid.period} seconds, {valid.algorithm}.
						</p>
					)
				) : (
					<div className="grid gap-4 sm:grid-cols-3">
						<Choice id="totp-digits" label="Digits" value={digits} onChange={setDigits} options={["6", "7", "8"].map((value) => ({ value, label: value }))} />
						<ToolField label="Period (seconds)" fieldId="totp-period" type="number" inputMode="numeric" min={5} max={600} value={period} onChange={(event) => setPeriod(event.target.value)} />
						<Choice
							id="totp-algorithm"
							label="Algorithm"
							value={algorithm}
							onChange={setAlgorithm}
							options={(["SHA-1", "SHA-256", "SHA-512"] as const).map((value) => ({ value, label: value }))}
						/>
					</div>
				)}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Setup QR code" description="For testing your own login page: an authenticator app that scans it shows the same codes." />
				{!isLink && (
					<div className="grid gap-4 sm:grid-cols-2">
						<ToolField label="Service name" fieldId="totp-issuer" value={issuer} onChange={(event) => setIssuer(event.target.value)} autoComplete="off" placeholder="Example Ltd" />
						<ToolField label="Account name" fieldId="totp-account" value={account} onChange={(event) => setAccount(event.target.value)} autoComplete="off" placeholder="ada@example.com" />
					</div>
				)}
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="outline" onClick={() => void showQr()} disabled={!valid}>
						<QrCode className="h-4 w-4" aria-hidden="true" />
						Show QR code
					</Button>
					<CopyButton text={link} label="Copy setup link" />
				</div>
				{qrError && <ErrorText>{qrError}</ErrorText>}
				{qr && valid && qr.link === link && (
					<ToolPreviewFrame className="flex justify-center bg-white">
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img src={qr.image} alt="QR code that adds this secret key to an authenticator app" width={240} height={240} />
					</ToolPreviewFrame>
				)}
			</ToolPanel>
		</ToolShell>
	);
}
