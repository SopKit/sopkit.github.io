"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

// Real checks, honest failure states — never a simulated result.
// * Password: Have I Been Pwned k-anonymity range API. The password is
//   SHA-1 hashed locally; only the first 5 hex characters of the hash are
//   sent to api.pwnedpasswords.com, and the suffix match happens here.
// * Email: XposedOrNot's public check-email API. The email address itself
//   is sent to api.xposedornot.com (that is how the lookup works). If the
//   request fails — including being blocked by CORS — we say so and point
//   to the providers' own sites instead of inventing a result.

type PasswordResult =
	| { kind: "found"; count: number }
	| { kind: "not-found" }
	| { kind: "error"; message: string };

type EmailResult =
	| { kind: "found"; breaches: string[] }
	| { kind: "not-found" }
	| { kind: "error"; message: string };

async function sha1Hex(text: string): Promise<string> {
	const digest = await crypto.subtle.digest(
		"SHA-1",
		new TextEncoder().encode(text),
	);
	return Array.from(new Uint8Array(digest))
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("")
		.toUpperCase();
}

export default function DataBreachChecker() {
	const [password, setPassword] = useState("");
	const [passwordLoading, setPasswordLoading] = useState(false);
	const [passwordResult, setPasswordResult] = useState<PasswordResult | null>(null);

	const [email, setEmail] = useState("");
	const [emailLoading, setEmailLoading] = useState(false);
	const [emailResult, setEmailResult] = useState<EmailResult | null>(null);

	const checkPassword = async () => {
		if (!password) return;
		setPasswordLoading(true);
		setPasswordResult(null);
		try {
			const hash = await sha1Hex(password);
			const prefix = hash.slice(0, 5);
			const suffix = hash.slice(5);
			const resp = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
				headers: { "Add-Padding": "true" },
			});
			if (!resp.ok) {
				throw new Error(`Have I Been Pwned returned HTTP ${resp.status}`);
			}
			const body = await resp.text();
			let count = 0;
			for (const line of body.split("\n")) {
				const [lineSuffix, lineCount] = line.trim().split(":");
				if (lineSuffix === suffix) {
					count = Number.parseInt(lineCount, 10) || 0;
					break;
				}
			}
			setPasswordResult(
				count > 0 ? { kind: "found", count } : { kind: "not-found" },
			);
		} catch (e) {
			setPasswordResult({
				kind: "error",
				message:
					e instanceof Error
						? `Check failed: ${e.message}. No result could be determined — try again, or check directly at haveibeenpwned.com/Passwords.`
						: "Check failed. No result could be determined.",
			});
		} finally {
			setPasswordLoading(false);
		}
	};

	const checkEmail = async () => {
		const target = email.trim();
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
			setEmailResult({
				kind: "error",
				message: "Enter a valid email address to check.",
			});
			return;
		}
		setEmailLoading(true);
		setEmailResult(null);
		try {
			const resp = await fetch(
				`https://api.xposedornot.com/v1/check-email/${encodeURIComponent(target)}`,
			);
			const data = (await resp.json().catch(() => null)) as {
				breaches?: string[][];
				Error?: string;
			} | null;
			if (data && Array.isArray(data.breaches)) {
				const breaches = data.breaches.flat().filter(Boolean);
				setEmailResult(
					breaches.length
						? { kind: "found", breaches }
						: { kind: "not-found" },
				);
				return;
			}
			if (resp.status === 404 || (data && /not found/i.test(data.Error ?? ""))) {
				setEmailResult({ kind: "not-found" });
				return;
			}
			throw new Error(`XposedOrNot returned HTTP ${resp.status}`);
		} catch (e) {
			setEmailResult({
				kind: "error",
				message:
					`Check failed${e instanceof Error ? `: ${e.message}` : ""}. ` +
					"The lookup service could not be reached from your browser (it may block cross-site requests), so no result could be determined. " +
					"You can run the same check directly at xposedornot.com or haveibeenpwned.com.",
			});
		} finally {
			setEmailLoading(false);
		}
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className="text-lg">Data Breach Checker</CardTitle>
			</CardHeader>
			<CardContent className="space-y-8">
				<section className="space-y-3">
					<div>
						<h3 className="font-semibold">Check a password</h3>
						<p className="text-xs text-muted-foreground mt-1">
							Checked against the Have I Been Pwned password corpus using
							k-anonymity: your password is hashed in your browser and only
							the first 5 characters of the hash are sent. The password
							itself never leaves your device.
						</p>
					</div>
					<div className="space-y-2">
						<Label htmlFor="breach-password">Password</Label>
						<Input
							id="breach-password"
							type="password"
							autoComplete="off"
							placeholder="Password to check"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
						/>
					</div>
					<Button onClick={checkPassword} disabled={passwordLoading || !password}>
						{passwordLoading ? "Checking..." : "Check Password"}
					</Button>
					{passwordResult?.kind === "found" && (
						<div className="space-y-1" role="status">
							<p className="font-medium text-red-600">
								This password has appeared {passwordResult.count.toLocaleString()}{" "}
								time(s) in known data breaches.
							</p>
							<p className="text-xs text-muted-foreground">
								Do not use it anywhere. Change it on every account where it is
								reused and enable two-factor authentication.
							</p>
						</div>
					)}
					{passwordResult?.kind === "not-found" && (
						<p className="font-medium text-green-600" role="status">
							This password was not found in the Have I Been Pwned corpus.
							That does not guarantee it is strong or unused elsewhere.
						</p>
					)}
					{passwordResult?.kind === "error" && (
						<p className="text-sm text-destructive" role="alert">
							{passwordResult.message}
						</p>
					)}
				</section>

				<section className="space-y-3">
					<div>
						<h3 className="font-semibold">Check an email address</h3>
						<p className="text-xs text-muted-foreground mt-1">
							Looked up in XposedOrNot&apos;s breach database. Unlike the
							password check, the email address itself is sent to
							api.xposedornot.com to perform the lookup.
						</p>
					</div>
					<div className="space-y-2">
						<Label htmlFor="breach-email">Email address</Label>
						<Input
							id="breach-email"
							type="email"
							autoComplete="off"
							placeholder="your@email.com"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
						/>
					</div>
					<Button onClick={checkEmail} disabled={emailLoading || !email.trim()}>
						{emailLoading ? "Checking..." : "Check Email"}
					</Button>
					{emailResult?.kind === "found" && (
						<div className="space-y-2" role="status">
							<p className="font-medium text-red-600">
								Found in {emailResult.breaches.length} known breach(es) in the
								XposedOrNot database:
							</p>
							<ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1">
								{emailResult.breaches.map((b) => (
									<li key={b}>{b}</li>
								))}
							</ul>
							<p className="text-xs text-muted-foreground">
								Change your password on affected services (and anywhere it was
								reused) and enable two-factor authentication.
							</p>
						</div>
					)}
					{emailResult?.kind === "not-found" && (
						<p className="font-medium text-green-600" role="status">
							No breaches found for this email in the XposedOrNot database.
							Other databases may hold different records.
						</p>
					)}
					{emailResult?.kind === "error" && (
						<p className="text-sm text-destructive" role="alert">
							{emailResult.message}
						</p>
					)}
				</section>
			</CardContent>
		</Card>
	);
}
