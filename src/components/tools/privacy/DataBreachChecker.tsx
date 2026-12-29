"use client";

import { useState } from "react";
import { KeyRound, Mail } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { countInRange } from "@/lib/privacy/pwned-range";
import { Finding, Findings, useRequest } from "./parts";

// Real checks and honest failure states, never a simulated result.
// * Password: Have I Been Pwned range API. The password is hashed here with SHA-1; only the first 5 of the 40
//   hex characters are sent to api.pwnedpasswords.com, and the match happens in this browser.
// * Email: XposedOrNot's public check-email API. The address itself is sent to api.xposedornot.com.

type PasswordResult = { count: number } | { error: string };
type EmailResult = { breaches: string[] } | { error: string };

async function sha1Hex(text: string): Promise<string> {
	const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
	return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

export default function DataBreachChecker() {
	const [password, setPassword] = useState("");
	const [visible, setVisible] = useState(false);
	const [passwordResult, setPasswordResult] = useState<PasswordResult | null>(null);
	const [email, setEmail] = useState("");
	const [emailResult, setEmailResult] = useState<EmailResult | null>(null);
	const passwordRequest = useRequest(15);
	const emailRequest = useRequest(20);

	const checkPassword = () => {
		setPasswordResult(null);
		if (!password) {
			setPasswordResult({ error: "Type a password first." });
			return;
		}
		void passwordRequest.run(
			async (signal) => {
				const hash = await sha1Hex(password);
				const response = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, { headers: { "Add-Padding": "true" }, signal });
				if (!response.ok) throw new Error(`Have I Been Pwned answered with HTTP ${response.status}. No result. Try again in a minute.`);
				return { count: countInRange(await response.text(), hash.slice(5)) };
			},
			setPasswordResult,
			(reason, e) => setPasswordResult({ error: reason === "slow" ? "Have I Been Pwned did not answer within 15 seconds. No result." : e instanceof TypeError ? "Have I Been Pwned could not be reached from your network. No result." : e.message }),
		);
	};

	const checkEmail = () => {
		setEmailResult(null);
		const target = email.trim();
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
			setEmailResult({ error: "Enter a whole email address, such as name@example.com." });
			return;
		}
		void emailRequest.run(
			async (signal): Promise<EmailResult> => {
				const response = await fetch(`https://api.xposedornot.com/v1/check-email/${encodeURIComponent(target)}`, { signal });
				const data = (await response.json().catch(() => null)) as { breaches?: string[][]; Error?: string } | null;
				if (data && Array.isArray(data.breaches)) return { breaches: data.breaches.flat().filter(Boolean) };
				if (response.status === 404 || /not found/i.test(data?.Error ?? "")) return { breaches: [] };
				throw new Error(`XposedOrNot answered with HTTP ${response.status}. No result. Try again in a minute.`);
			},
			setEmailResult,
			(reason, e) => setEmailResult({ error: reason === "slow" ? "XposedOrNot did not answer within 20 seconds. No result." : e instanceof TypeError ? "XposedOrNot could not be reached from your network. No result. haveibeenpwned.com offers the same kind of check." : e.message }),
		);
	};

	return (
		<ToolShell>
			<ToolPanel>
				<form
					className="space-y-4"
					onSubmit={(e) => {
						e.preventDefault();
						checkPassword();
					}}
				>
					<ToolSectionTitle icon={<KeyRound className="h-4 w-4" aria-hidden="true" />} title="Password" subtitle="Your browser turns the password into a SHA-1 hash of 40 characters and sends only the first 5. The password never leaves this page." />
					<ToolField
						label="Password to check"
						fieldId="breach-password"
						type={visible ? "text" : "password"}
						value={password}
						onChange={(e) => {
							setPassword(e.target.value);
							setPasswordResult(null);
							passwordRequest.cancel();
						}}
						autoComplete="off"
						autoCapitalize="none"
						spellCheck={false}
					/>
					<div className="flex flex-wrap gap-2">
						<Button type="submit" size="lg" className="min-h-11" disabled={passwordRequest.busy}>
							Check Password
						</Button>
						<Button type="button" size="lg" variant="outline" className="min-h-11" aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
							{visible ? "Hide" : "Show"}
						</Button>
					</div>
				</form>
				<div role="status">
					{passwordRequest.busy && <p className="text-sm">Asking Have I Been Pwned</p>}
					{passwordResult && "count" in passwordResult && (
						<Findings>
							{passwordResult.count > 0 ? (
								<Finding tone="bad" tag="Leaked" title={`Seen ${passwordResult.count.toLocaleString("en-US")} ${passwordResult.count === 1 ? "time" : "times"} in leaked data`}>
									<p>Attackers try such passwords first. Change it everywhere you use it, and use a different one for each account.</p>
								</Finding>
							) : (
								<Finding tone="good" tag="Not listed" title="Not in the Have I Been Pwned list">
									<p>That does not make it strong. A name with a birth year may be missing from the list and still be easy to guess.</p>
								</Finding>
							)}
						</Findings>
					)}
				</div>
				{passwordResult && "error" in passwordResult && <ErrorText>{passwordResult.error}</ErrorText>}
			</ToolPanel>
			<ToolPanel>
				<form
					className="space-y-4"
					onSubmit={(e) => {
						e.preventDefault();
						checkEmail();
					}}
				>
					<ToolSectionTitle icon={<Mail className="h-4 w-4" aria-hidden="true" />} title="Email address" subtitle="The address itself is sent to XposedOrNot (api.xposedornot.com), a free breach search service. Check only addresses that are yours." />
					<ToolField
						label="Email address to check"
						fieldId="breach-email"
						type="email"
						value={email}
						onChange={(e) => {
							setEmail(e.target.value);
							setEmailResult(null);
							emailRequest.cancel();
						}}
						placeholder="name@example.com"
						autoComplete="off"
					/>
					<Button type="submit" size="lg" className="min-h-11" disabled={emailRequest.busy}>
						Check Email
					</Button>
				</form>
				<div role="status">
					{emailRequest.busy && <p className="text-sm">Asking XposedOrNot</p>}
					{emailResult && "breaches" in emailResult && (
						<Findings>
							{emailResult.breaches.length > 0 ? (
								<Finding tone="bad" tag="Found" title={`In ${emailResult.breaches.length} known ${emailResult.breaches.length === 1 ? "breach" : "breaches"}`}>
									<p>{emailResult.breaches.join(", ")}</p>
									<p>Change the password of each of these accounts, and of every account with the same password. Turn on two-step sign-in.</p>
								</Finding>
							) : (
								<Finding tone="good" tag="Not found" title="Not in the breaches that XposedOrNot knows">
									<p>Many leaks never become public, so this is no proof that the address is unknown to spammers.</p>
								</Finding>
							)}
						</Findings>
					)}
				</div>
				{emailResult && "error" in emailResult && <ErrorText>{emailResult.error}</ErrorText>}
			</ToolPanel>
		</ToolShell>
	);
}
