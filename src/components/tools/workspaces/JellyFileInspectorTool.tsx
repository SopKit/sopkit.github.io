"use client";

import * as React from "react";
import { AlertTriangle, Check, Copy } from "lucide-react";
import { ToolDropzone, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";

interface MagicSignature {
	label: string;
	mime: string;
	offset?: number;
	bytes: number[];
}

interface InspectedFile {
	name: string;
	size: number;
	declaredMime: string;
	lastModified: number;
	detected: { label: string; mime: string } | null;
	sha256: string;
	hexDump: string;
}

const SIGNATURES: MagicSignature[] = [
	{ label: "PNG Image", mime: "image/png", bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
	{ label: "JPEG Image", mime: "image/jpeg", bytes: [0xff, 0xd8, 0xff] },
	{ label: "GIF Image", mime: "image/gif", bytes: [0x47, 0x49, 0x46, 0x38] },
	{ label: "WebP / RIFF", mime: "image/webp", bytes: [0x52, 0x49, 0x46, 0x46] },
	{ label: "PDF Document", mime: "application/pdf", bytes: [0x25, 0x50, 0x44, 0x46, 0x2d] },
	{ label: "ZIP / DOCX / APK / JAR", mime: "application/zip", bytes: [0x50, 0x4b, 0x03, 0x04] },
	{ label: "GZIP Archive", mime: "application/gzip", bytes: [0x1f, 0x8b] },
	{ label: "7-Zip Archive", mime: "application/x-7z-compressed", bytes: [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c] },
	{ label: "RAR Archive", mime: "application/vnd.rar", bytes: [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07] },
	{
		label: "Windows PE Executable (EXE/DLL)",
		mime: "application/vnd.microsoft.portable-executable",
		bytes: [0x4d, 0x5a],
	},
	{ label: "Linux ELF Binary", mime: "application/x-elf", bytes: [0x7f, 0x45, 0x4c, 0x46] },
	{ label: "WebAssembly Module (WASM)", mime: "application/wasm", bytes: [0x00, 0x61, 0x73, 0x6d] },
	{
		label: "SQLite 3 Database",
		mime: "application/vnd.sqlite3",
		bytes: [0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x20, 0x66],
	},
	{ label: "MP4 / ISO Media", mime: "video/mp4", offset: 4, bytes: [0x66, 0x74, 0x79, 0x70] },
	{ label: "MP3 Audio (ID3)", mime: "audio/mpeg", bytes: [0x49, 0x44, 0x33] },
];

function detectFileSignature(bytes: Uint8Array): { label: string; mime: string } | null {
	for (const sig of SIGNATURES) {
		const off = sig.offset ?? 0;
		if (bytes.length < off + sig.bytes.length) continue;
		let ok = true;
		for (let i = 0; i < sig.bytes.length; i++) {
			if (bytes[off + i] !== sig.bytes[i]) {
				ok = false;
				break;
			}
		}
		if (ok) return { label: sig.label, mime: sig.mime };
	}
	return null;
}

function formatHexDump(bytes: Uint8Array, maxBytes = 512): string {
	const len = Math.min(bytes.length, maxBytes);
	const lines: string[] = [];
	for (let offset = 0; offset < len; offset += 16) {
		const addr = offset.toString(16).padStart(8, "0");
		const hexParts: string[] = [];
		let ascii = "";
		for (let i = 0; i < 16; i++) {
			if (offset + i < len) {
				const byte = bytes[offset + i];
				hexParts.push(byte.toString(16).padStart(2, "0"));
				ascii += byte >= 0x20 && byte <= 0x7e ? String.fromCharCode(byte) : ".";
			} else {
				hexParts.push("  ");
			}
			if (i === 7) hexParts.push("");
		}
		lines.push(`${addr}  ${hexParts.join(" ")}  |${ascii}|`);
	}
	return lines.join("\n");
}

function formatBytes(bytes: number, decimals = 2): string {
	if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
	const k = 1024;
	const sizes = ["B", "KB", "MB", "GB", "TB"];
	const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
	const val = bytes / Math.pow(k, i);
	return `${val.toFixed(i === 0 ? 0 : decimals)} ${sizes[i]}`;
}

async function sha256Hex(data: Uint8Array): Promise<string> {
	const copy = new Uint8Array(data.byteLength);
	copy.set(data);
	const hash = await crypto.subtle.digest("SHA-256", copy.buffer);
	return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

export default function JellyFileInspectorTool() {
	const [info, setInfo] = React.useState<InspectedFile | null>(null);
	const [error, setError] = React.useState("");
	const [copiedField, setCopiedField] = React.useState<"sha256" | "hex" | null>(null);
	const requestRef = React.useRef(0);

	const inspect = React.useCallback(async (files: File[]) => {
		const file = files[0];
		if (!file) return;
		const id = ++requestRef.current;
		setError("");
		try {
			const buf = new Uint8Array(await file.arrayBuffer());
			const sha256 = await sha256Hex(buf);
			if (id !== requestRef.current) return;
			const detected = detectFileSignature(buf);
			const hexDump = formatHexDump(buf, 512);
			setInfo({
				name: file.name,
				size: file.size,
				declaredMime: file.type || "(unknown)",
				lastModified: file.lastModified,
				detected,
				sha256,
				hexDump,
			});
		} catch (e) {
			if (id === requestRef.current) {
				setError(e instanceof Error ? e.message : "Failed to inspect file.");
			}
		}
	}, []);

	const handleCopy = async (field: "sha256" | "hex", text: string) => {
		try {
			await navigator.clipboard.writeText(text);
			setCopiedField(field);
			setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 1800);
		} catch {
			setError("Clipboard access was blocked by your browser.");
		}
	};

	return (
		<ToolShell>
			<ToolPanel className="space-y-4">
				<ToolDropzone
					title="Drop any file to inspect"
					subtitle="Detect magic byte signature, SHA-256 hash, and first 512 bytes hex dump"
					onFiles={inspect}
				/>

				{error && (
					<div
						role="alert"
						className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
					>
						<AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
						<span>{error}</span>
					</div>
				)}
			</ToolPanel>

			{info && (
				<>
					<ToolPanel className="space-y-4">
						<ToolSectionTitle title="File Details & Signature" />

						<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
							<div className="rounded-xl border border-border bg-muted/40 p-3.5">
								<div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
									File Name
								</div>
								<div className="mt-1 truncate text-sm font-semibold text-foreground">{info.name}</div>
							</div>

							<div className="rounded-xl border border-border bg-muted/40 p-3.5">
								<div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
									Size
								</div>
								<div className="mt-1 font-mono text-sm font-semibold text-foreground">
									{formatBytes(info.size)} ({info.size.toLocaleString()} B)
								</div>
							</div>

							<div className="rounded-xl border border-border bg-muted/40 p-3.5">
								<div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
									Detected Signature
								</div>
								<div className="mt-1 text-sm font-semibold text-foreground">
									{info.detected ? info.detected.label : "Plain text / Unknown binary"}
								</div>
							</div>

							<div className="rounded-xl border border-border bg-muted/40 p-3.5">
								<div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
									Declared MIME
								</div>
								<div className="mt-1 font-mono text-xs font-semibold text-foreground">
									{info.declaredMime}
								</div>
							</div>

							<div className="rounded-xl border border-border bg-muted/40 p-3.5 sm:col-span-2">
								<div className="flex items-center justify-between gap-2">
									<span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
										SHA-256
									</span>
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() => void handleCopy("sha256", info.sha256)}
										className="h-7 rounded-xl px-2.5 text-xs"
									>
										{copiedField === "sha256" ? (
											<Check className="h-3 w-3" />
										) : (
											<Copy className="h-3 w-3" />
										)}
										<span>{copiedField === "sha256" ? "Copied" : "Copy"}</span>
									</Button>
								</div>
								<div className="mt-1 truncate font-mono text-xs font-semibold text-foreground">
									{info.sha256}
								</div>
							</div>
						</div>
					</ToolPanel>

					<ToolPanel className="space-y-3">
						<div className="flex items-center justify-between gap-2">
							<ToolSectionTitle title="Header Hex Dump (First 512 Bytes)" className="mb-0" />
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={() => void handleCopy("hex", info.hexDump)}
								className="rounded-xl"
							>
								{copiedField === "hex" ? (
									<Check className="h-3.5 w-3.5" />
								) : (
									<Copy className="h-3.5 w-3.5" />
								)}
								<span>{copiedField === "hex" ? "Copied" : "Copy"}</span>
							</Button>
						</div>
						<pre className="overflow-x-auto rounded-xl border border-border bg-background p-4 font-mono text-xs leading-relaxed text-foreground">
							{info.hexDump}
						</pre>
					</ToolPanel>
				</>
			)}
		</ToolShell>
	);
}
