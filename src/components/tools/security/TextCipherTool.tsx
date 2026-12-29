"use client";

import { Lock, Unlock } from "lucide-react";
import { useRef, useState } from "react";
import SecretField from "@/components/tools/security/SecretField";
import { ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton, ErrorText } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trackToolAction } from "@/lib/analytics";
import { CipherError, decryptText, encryptText } from "@/lib/security/text-cipher";

type Mode = "encrypt" | "decrypt";

const TEXT = {
	encrypt: {
		title: "Encrypt",
		input: "Text to encrypt",
		placeholder: "Write or paste the message",
		output: "Encrypted text",
		hint: "The other person needs exactly this password. It cannot be recovered. Do not send it the same way as the text.",
	},
	decrypt: {
		title: "Decrypt",
		input: "Encrypted text",
		placeholder: "Paste the whole encrypted block",
		output: "Your text",
		hint: "The one the text was encrypted with. Capitals and spaces count.",
	},
} as const;

/** Encrypt Text and Decrypt Text: one tool, opened in the mode its page is named after. */
export default function TextCipherTool({ tool }: { tool?: { id: string; slug: string } }) {
	const toolId = tool?.id ?? "encrypt-text";
	const [mode, setMode] = useState<Mode>(toolId === "decrypt-text" ? "decrypt" : "encrypt");
	const [input, setInput] = useState("");
	const [password, setPassword] = useState("");
	const [output, setOutput] = useState("");
	const [error, setError] = useState("");
	const [isBusy, setIsBusy] = useState(false);
	/** Counts runs, so a result that arrives after a change is dropped. */
	const run = useRef(0);
	const text = TEXT[mode];

	const forget = () => {
		run.current++;
		setIsBusy(false);
		setOutput("");
		setError("");
	};

	const start = async () => {
		const current = ++run.current;
		setIsBusy(true);
		setOutput("");
		setError("");
		trackToolAction(toolId, "start");
		try {
			const result = await (mode === "encrypt" ? encryptText : decryptText)(input, password);
			if (run.current === current) setOutput(result);
		} catch (problem) {
			if (run.current !== current) return;
			setError(problem instanceof CipherError ? problem.message : "This browser could not do the encryption. Update it, or open the page over https.");
		} finally {
			if (run.current === current) setIsBusy(false);
		}
	};

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Encrypt or decrypt"
				value={mode}
				onChange={(value) => {
					if (value === mode) return;
					forget();
					// The result of one direction is the natural input of the other one.
					if (output) setInput(output);
					setMode(value as Mode);
				}}
				tabs={[
					{ value: "encrypt", label: "Encrypt" },
					{ value: "decrypt", label: "Decrypt" },
				]}
			/>
			<ToolPanel>
				<div className="space-y-2">
					<Label htmlFor="cipher-input">{text.input}</Label>
					<Textarea
						id="cipher-input"
						rows={6}
						value={input}
						onChange={(event) => {
							forget();
							setInput(event.target.value);
						}}
						placeholder={text.placeholder}
						spellCheck={false}
						autoComplete="off"
						className={mode === "decrypt" ? "font-mono text-sm" : undefined}
					/>
				</div>
				<SecretField
					id="cipher-password"
					label="Password"
					value={password}
					onChange={(value) => {
						forget();
						setPassword(value);
					}}
					hint={text.hint}
					onEnter={() => void start()}
				/>
				<Button type="button" size="lg" onClick={() => void start()} disabled={isBusy}>
					{mode === "encrypt" ? <Lock className="h-4 w-4" aria-hidden="true" /> : <Unlock className="h-4 w-4" aria-hidden="true" />}
					{isBusy ? "Working…" : text.title}
				</Button>
				{error && <ErrorText>{error}</ErrorText>}
			</ToolPanel>
			<div role="status" className="sr-only">
				{output ? `${text.output} is ready below.` : ""}
			</div>
			{output && (
				<ToolPanel>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<ToolSectionTitle title={text.output} />
						<CopyButton text={output} what={text.output.toLowerCase()} />
					</div>
					<pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-4 font-mono text-sm [overflow-wrap:anywhere]">{output}</pre>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
