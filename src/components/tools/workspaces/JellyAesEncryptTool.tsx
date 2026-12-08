"use client";

import * as React from "react";
import { AlertTriangle, Check, Copy, Lock, Unlock } from "lucide-react";
import {
	ToolField,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const AES_PBKDF2_ITERATIONS = 120_000;

function bytesToBase64(bytes: Uint8Array): string {
	let binary = "";
	for (let offset = 0; offset < bytes.length; offset += 16384) {
		binary += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
	}
	return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
	const bin = atob(b64.trim());
	const out = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) {
		out[i] = bin.charCodeAt(i);
	}
	return out;
}

async function deriveAesKey(passphrase: string, salt: Uint8Array, usage: KeyUsage): Promise<CryptoKey> {
	const keyMaterial = await crypto.subtle.importKey(
		"raw",
		new TextEncoder().encode(passphrase),
		"PBKDF2",
		false,
		["deriveKey"],
	);
	const saltBuffer = new Uint8Array(salt).buffer;
	return crypto.subtle.deriveKey(
		{ name: "PBKDF2", salt: saltBuffer, iterations: AES_PBKDF2_ITERATIONS, hash: "SHA-256" },
		keyMaterial,
		{ name: "AES-GCM", length: 256 },
		false,
		[usage],
	);
}

async function aesGcmEncrypt(plaintext: string, passphrase: string): Promise<string> {
	if (!passphrase) throw new Error("Passphrase is required");
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const iv = crypto.getRandomValues(new Uint8Array(12));
	const key = await deriveAesKey(passphrase, salt, "encrypt");
	const cipher = new Uint8Array(
		await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext)),
	);
	const packed = new Uint8Array(1 + salt.length + iv.length + cipher.length);
	packed[0] = 1;
	packed.set(salt, 1);
	packed.set(iv, 1 + salt.length);
	packed.set(cipher, 1 + salt.length + iv.length);
	return bytesToBase64(packed);
}

async function aesGcmDecrypt(payloadBase64: string, passphrase: string): Promise<string> {
	if (!passphrase) throw new Error("Passphrase is required");
	const packed = base64ToBytes(payloadBase64);
	if (packed.length < 1 + 16 + 12 + 16 || packed[0] !== 1) {
		throw new Error("Invalid or corrupted ciphertext payload");
	}
	const salt = packed.slice(1, 17);
	const iv = packed.slice(17, 29);
	const cipher = packed.slice(29);
	const key = await deriveAesKey(passphrase, salt, "decrypt");
	const plainBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher);
	return new TextDecoder().decode(plainBuf);
}

export default function JellyAesEncryptTool() {
	const [mode, setMode] = React.useState<"encrypt" | "decrypt">("encrypt");
	const [passphrase, setPassphrase] = React.useState("");
	const [input, setInput] = React.useState("");
	const [output, setOutput] = React.useState("");
	const [error, setError] = React.useState("");
	const [busy, setBusy] = React.useState(false);
	const [copied, setCopied] = React.useState(false);

	const run = async () => {
		setBusy(true);
		setError("");
		try {
			const result =
				mode === "encrypt" ? await aesGcmEncrypt(input, passphrase) : await aesGcmDecrypt(input, passphrase);
			setOutput(result);
		} catch {
			setOutput("");
			setError(
				mode === "encrypt"
					? "Encryption failed. Make sure a valid passphrase and text are provided."
					: "Decryption failed: wrong passphrase or corrupted ciphertext.",
			);
		} finally {
			setBusy(false);
		}
	};

	const handleCopy = async () => {
		if (!output) return;
		try {
			await navigator.clipboard.writeText(output);
			setCopied(true);
			setTimeout(() => setCopied(false), 1800);
		} catch {
			setError("Clipboard access was blocked by your browser.");
		}
	};

	return (
		<ToolShell>
			<ToolPanel className="space-y-5">
				<ToolSectionTitle
					title="AES-256-GCM Cipher"
					description="PBKDF2-SHA256 key derivation (120,000 iterations) running locally via Web Crypto."
				/>

				<ToolModeTabs
					ariaLabel="Encryption mode"
					value={mode}
					onChange={(val) => {
						setMode(val as "encrypt" | "decrypt");
						setError("");
					}}
					tabs={[
						{ value: "encrypt", label: "Encrypt (AES-256-GCM)" },
						{ value: "decrypt", label: "Decrypt" },
					]}
				/>

				<ToolField
					label="Passphrase"
					htmlFor="jelly-aes-passphrase"
					type="password"
					value={passphrase}
					onChange={(e) => setPassphrase(e.target.value)}
					placeholder="Enter passphrase for PBKDF2-SHA256 key derivation..."
				/>

				<div className="grid gap-4 lg:grid-cols-2">
					<div className="space-y-2">
						<Label htmlFor="jelly-aes-input">
							{mode === "encrypt" ? "Plaintext" : "Ciphertext (Base64)"}
						</Label>
						<Textarea
							id="jelly-aes-input"
							rows={8}
							value={input}
							onChange={(e) => setInput(e.target.value)}
							placeholder={
								mode === "encrypt" ? "Enter plaintext to encrypt..." : "Paste Base64 ciphertext to decrypt..."
							}
							className="font-mono text-sm rounded-xl"
						/>
					</div>

					<div className="space-y-2">
						<div className="flex items-center justify-between gap-2">
							<Label htmlFor="jelly-aes-output">Result</Label>
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => void handleCopy()}
								disabled={!output}
								className="rounded-xl"
							>
								{copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
								<span>{copied ? "Copied" : "Copy"}</span>
							</Button>
						</div>
						<Textarea
							id="jelly-aes-output"
							rows={8}
							readOnly
							value={output}
							placeholder="Output appears here..."
							className="font-mono text-sm rounded-xl"
						/>
					</div>
				</div>

				{error && (
					<div
						role="alert"
						className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
					>
						<AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
						<span>{error}</span>
					</div>
				)}

				<div className="flex items-center gap-3">
					<Button
						type="button"
						size="lg"
						onClick={() => void run()}
						disabled={busy || !passphrase || !input}
						className="rounded-xl"
					>
						{mode === "encrypt" ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
						<span>{busy ? "Processing..." : mode === "encrypt" ? "Encrypt" : "Decrypt"}</span>
					</Button>
				</div>
			</ToolPanel>
		</ToolShell>
	);
}
