"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CopyButton, ErrorNote, NoteList, PRE_CLASS, ResultHeader, SwitchRow } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { checkSignature, knownClaims, readToken, timeState, type Token, warnings } from "@/lib/text/dev/jwt";

/** The example of RFC 7519 with one more field; its secret is "your-256-bit-secret". */
const SAMPLE = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

type Verdict = { state: "none" | "good" | "bad" | "error"; text: string };

export default function JwtDecoderTool() {
	const [input, setInput] = useState(SAMPLE);
	const [key, setKey] = useState("");
	const [base64, setBase64] = useState(false);
	const [verdict, setVerdict] = useState<Verdict>({ state: "none", text: "" });
	const [now, setNow] = useState<number | null>(null);

	// The clock is only read in the browser, because the page itself is built ahead of time.
	useEffect(() => {
		const tick = () => setNow(Date.now() / 1000);
		tick();
		const timer = setInterval(tick, 1000);
		return () => clearInterval(timer);
	}, []);

	const { token, error } = useMemo((): { token: Token | null; error: string } => {
		if (!input.trim()) return { token: null, error: "" };
		try {
			return { token: readToken(input), error: "" };
		} catch (problem) {
			return { token: null, error: problem instanceof Error ? problem.message : String(problem) };
		}
	}, [input]);

	useEffect(() => {
		let live = true;
		if (!token || !key.trim()) {
			setVerdict({ state: "none", text: "" });
			return;
		}
		checkSignature(token, key, base64).then(
			(good) => live && setVerdict(good ? { state: "good", text: "The signature fits this key. Header and payload were not changed." } : { state: "bad", text: "The signature does not fit. The key is another one, or the token was changed." }),
			(problem) => live && setVerdict({ state: "error", text: problem instanceof Error ? problem.message : String(problem) }),
		);
		return () => {
			live = false;
		};
	}, [token, key, base64]);

	const alg = token ? String(token.header.value.alg ?? "") : "";
	const shared = !alg || alg.startsWith("HS");
	const claims = token ? knownClaims(token.payload.value) : [];
	const time = token && now !== null ? timeState(token.payload.value, now) : null;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Token" fieldId="jwt-input" hint="With or without the word Bearer in front">
					<Textarea id="jwt-input" value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false} autoComplete="off" className="min-h-32 break-all font-mono text-sm" placeholder="eyJhbGciOi…" />
				</ToolField>
				<div>
					<Button type="button" size="sm" variant="ghost" disabled={!input} onClick={() => { setInput(""); setKey(""); }}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
					</Button>
				</div>
				{error && <ErrorNote>{error}</ErrorNote>}
			</ToolPanel>
			{token && (
				<>
					<div className="grid gap-4 md:grid-cols-2">
						<ToolPanel className="min-w-0">
							<ResultHeader title="Header">
								<CopyButton text={token.header.text} ariaLabel="Copy header" />
							</ResultHeader>
							<pre className={PRE_CLASS}>{token.header.text}</pre>
						</ToolPanel>
						<ToolPanel className="min-w-0">
							<ResultHeader title="Payload">
								<CopyButton text={token.payload.text} ariaLabel="Copy payload" />
							</ResultHeader>
							<pre className={PRE_CLASS}>{token.payload.text}</pre>
						</ToolPanel>
					</div>
					<ToolPanel>
						<ToolSectionTitle>Dates and known claims</ToolSectionTitle>
						{time && <p className={`text-sm font-medium ${time.ok ? "text-(--color-text-primary)" : "text-(--color-text-error)"}`}>{time.text}</p>}
						{claims.length > 0 && (
							<dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[12rem_1fr]">
								{claims.map((claim) => (
									<div key={claim.name} className="contents">
										<dt className="text-(--color-text-secondary)">{claim.label} ({claim.name})</dt>
										<dd className="min-w-0 break-words text-(--color-text-primary)">{claim.value}</dd>
									</div>
								))}
							</dl>
						)}
						<NoteList notes={warnings(token)} />
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle>Check the signature</ToolSectionTitle>
						<ToolField label={shared ? "Shared secret" : "Public key"} fieldId="jwt-key" hint={shared ? "Used in this tab only. Do not type the secret of a live system on a computer you do not trust." : "PEM (BEGIN PUBLIC KEY), a JWK, or the JWK set of the issuer"}>
							{shared ? <Input id="jwt-key" type="password" value={key} onChange={(event) => setKey(event.target.value)} autoComplete="off" /> : <Textarea id="jwt-key" value={key} onChange={(event) => setKey(event.target.value)} spellCheck={false} className="min-h-28 font-mono text-sm" />}
						</ToolField>
						{shared && <SwitchRow id="jwt-base64" label="The secret is Base64" checked={base64} onChange={setBase64} />}
						<p role="status" className={`text-sm ${verdict.state === "bad" || verdict.state === "error" ? "text-(--color-text-error)" : "text-(--color-text-primary)"}`}>
							{verdict.text || `Not checked. The token names ${alg || "no algorithm"}. Decoding alone does not prove who made it.`}
						</p>
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
