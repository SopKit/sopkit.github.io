"use client";

import { useEffect, useRef, useState } from "react";
import { ScanSearch } from "lucide-react";
import { ToolDropzone, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ErrorText, Facts } from "@/components/tools/shared/small-tool-kit";
import { formatOf, judge, readCamera, readParts, type Finding as Label, type ImageFormat } from "@/lib/privacy/ai-labels";
import { Finding, Findings, Quote, type Tone } from "./parts";

const MAX_MB = 60;
const TAGS: Record<Label["strength"], { tone: Tone; tag: string }> = {
	"says-ai": { tone: "warn", tag: "AI label" },
	"says-partly": { tone: "warn", tag: "Partly AI" },
	camera: { tone: "good", tag: "Camera label" },
	info: { tone: "info", tag: "Info" },
};

interface Outcome {
	name: string;
	size: number;
	format: ImageFormat;
	labels: Label[];
	camera: ReturnType<typeof readCamera>;
	blocks: string[];
}

function headline({ labels, camera }: Outcome): string {
	if (labels.some((l) => l.strength === "says-ai")) return "The file says that it was made with AI.";
	if (labels.some((l) => l.strength === "says-partly")) return "The file says that part of it was made with AI.";
	if (labels.some((l) => l.strength === "camera")) return "The file says that it comes from a camera or scanner.";
	return camera.make || camera.model ? "No AI label. The file names a camera, but such an entry is easy to write by hand." : "No AI label found. That proves nothing: most AI pictures lose their label on the way.";
}

export default function AiImageDetector() {
	const [outcome, setOutcome] = useState<Outcome | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [preview, setPreview] = useState<string | null>(null);
	const latest = useRef(0);
	useEffect(
		() => () => {
			if (preview) URL.revokeObjectURL(preview);
		},
		[preview],
	);

	const open = async (file: File | undefined) => {
		if (!file) return;
		const mine = ++latest.current;
		setOutcome(null);
		setError(null);
		setPreview(null);
		if (file.size > MAX_MB * 1024 * 1024) {
			setError(`${file.name} is larger than ${MAX_MB} MB.`);
			return;
		}
		try {
			const bytes = new Uint8Array(await file.arrayBuffer());
			const format = formatOf(bytes);
			if (format === "unknown") throw new Error(`${file.name} is not a JPEG, PNG, WebP, AVIF, HEIC or GIF picture.`);
			const parts = await readParts(bytes);
			if (mine !== latest.current) return;
			setOutcome({ name: file.name, size: file.size, format, labels: judge(parts), camera: readCamera(parts), blocks: [...new Set(parts.map((p) => p.where))] });
			setPreview(URL.createObjectURL(file));
		} catch (e) {
			if (mine === latest.current) setError((e as Error).message);
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<ScanSearch className="h-4 w-4" aria-hidden="true" />} title="Picture to read" subtitle="Reads the labels inside the file: Content Credentials (C2PA), the IPTC source type and saved AI settings. It does not judge the picture by its looks." />
				<ToolDropzone title="Choose a picture or drop it here" subtitle={`JPEG, PNG, WebP, AVIF, HEIC or GIF, up to ${MAX_MB} MB. Use the original file, not a screenshot.`} accept="image/*,.heic,.avif" onFiles={(files) => void open(files[0])} enablePaste />
				{error && <ErrorText>{error}</ErrorText>}
			</ToolPanel>
			{outcome && (
				<ToolPanel>
					<div className="flex flex-wrap items-start gap-4">
						{preview && (
							// eslint-disable-next-line @next/next/no-img-element -- a local object URL
							<img src={preview} alt="" className="max-h-32 max-w-40 rounded-(--radius-container) border border-(--color-border)" onError={() => setPreview(null)} />
						)}
						<p role="status" className="min-w-0 flex-1 basis-56 text-base font-semibold">
							{headline(outcome)}
						</p>
					</div>
					{outcome.labels.length > 0 && (
						<Findings>
							{outcome.labels.map((l, i) => (
								<Finding key={`${l.title}-${i}`} {...TAGS[l.strength]} title={l.title}>
									<p>{l.detail}</p>
									{l.quote && <Quote>{l.quote}</Quote>}
								</Finding>
							))}
						</Findings>
					)}
					<Facts
						rows={[
							["File", outcome.name],
							["Format", outcome.format],
							["Size", outcome.size < 1024 * 1024 ? `${Math.max(1, Math.round(outcome.size / 1024))} KB` : `${(outcome.size / 1024 / 1024).toFixed(1)} MB`],
							["Camera in EXIF", [outcome.camera.make, outcome.camera.model].filter(Boolean).join(" ")],
							["Software in EXIF", outcome.camera.software],
							["Metadata found", outcome.blocks.join(", ") || "None"],
						]}
					/>
					<p className="text-xs text-(--color-text-secondary)">Messengers, social networks and screenshots remove these labels, and anybody can remove or write them. Do not call a picture fake or real because of this page alone.</p>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
