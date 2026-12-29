"use client";

import { Download, Eraser } from "lucide-react";
import { useEffect, useState } from "react";
import {
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { trackToolAction } from "@/lib/analytics";
import { type DecodedImage, decodeBase64Image, isCutShort } from "@/lib/image/base64-image";
import { saveBlob } from "@/lib/image/print-render";

const TOOL_ID = "base64-to-image-converter";
/** A 16 × 16 smiling face, so the page shows what the tool does before anything is pasted. */
const SAMPLE =
	"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiIgd2lkdGg9IjE2MCIgaGVpZ2h0PSIxNjAiPjxjaXJjbGUgY3g9IjgiIGN5PSI4IiByPSI3IiBmaWxsPSIjZmZkMTQ3Ii8+PGNpcmNsZSBjeD0iNS41IiBjeT0iNi41IiByPSIxIi8+PGNpcmNsZSBjeD0iMTAuNSIgY3k9IjYuNSIgcj0iMSIvPjxwYXRoIGQ9Ik00LjUgOS41YTMuNiAzLjYgMCAwIDAgNyAwIiBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiLz48L3N2Zz4=";

interface Shown extends DecodedImage {
	blob: Blob;
	url: string;
}

const formatSize = (bytes: number) => (bytes < 1024 ? `${bytes} bytes` : bytes < 1_048_576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1_048_576).toFixed(2)} MB`);

export default function Base64ToImageTool() {
	const [text, setText] = useState(SAMPLE);
	const [image, setImage] = useState<Shown | null>(null);
	const [size, setSize] = useState("");
	const [error, setError] = useState("");

	useEffect(() => {
		setSize("");
		if (!text.trim()) {
			setImage(null);
			setError("");
			return;
		}
		let url = "";
		const timer = setTimeout(() => {
			try {
				const decoded = decodeBase64Image(text);
				const blob = new Blob([decoded.bytes as BlobPart], { type: decoded.mime });
				url = URL.createObjectURL(blob);
				setImage({ ...decoded, blob, url });
				setError("");
			} catch (reason) {
				setImage(null);
				setError(reason instanceof Error ? reason.message : String(reason));
			}
		}, 200);
		return () => {
			clearTimeout(timer);
			if (url) URL.revokeObjectURL(url);
		};
	}, [text]);

	const mismatch = image?.declared && image.declared !== image.mime && !(image.mime === "image/jpeg" && image.declared === "image/jpg") && !(image.mime === "image/x-icon" && image.declared === "image/vnd.microsoft.icon");

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolField label="Base64 or data URI" htmlFor="b64-text" hint="An img tag, a CSS url(...) or a line-wrapped string works too. The picture updates as you type.">
							<Textarea
								id="b64-text"
								value={text}
								rows={11}
								spellCheck={false}
								onChange={(event) => setText(event.target.value)}
								placeholder="data:image/png;base64,iVBORw0KGgo... or only iVBORw0KGgo..."
								className="font-mono text-xs"
							/>
						</ToolField>
						{error && (
							<div role="alert" className="rounded-(--radius-element) border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
								{error}
							</div>
						)}
						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={!text}
							onClick={() => {
								setText("");
								document.getElementById("b64-text")?.focus();
							}}
						>
							<Eraser aria-hidden="true" className="h-4 w-4" />
							Clear
						</Button>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Picture" />
						<ToolPreviewFrame className="sopkit-checker flex min-h-48 items-center justify-center p-3">
							{image ? (
								// eslint-disable-next-line @next/next/no-img-element
								<img
									src={image.url}
									alt="Decoded from the pasted text"
									className="max-h-72 max-w-full object-contain"
									onLoad={(event) => setSize(`${event.currentTarget.naturalWidth} × ${event.currentTarget.naturalHeight} px, `)}
									onError={() => {
										if (image.mime === "image/heic" || image.mime === "image/tiff") setSize("This browser cannot show the format, but the file is complete. ");
										else setError("The start of the picture is there but the rest does not open. The string was probably cut off.");
									}}
								/>
							) : (
								<p className="rounded-(--radius-element) bg-(--color-background-card) px-3 py-2 text-sm text-(--color-text-secondary)">No picture yet.</p>
							)}
						</ToolPreviewFrame>
						<p role="status" className="text-sm">
							{image && `${image.name}, ${size}${formatSize(image.bytes.length)}`}
						</p>
						{image && isCutShort(image.bytes, image) && (
							<p role="status" className="rounded-(--radius-element) border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-sm">
								The end of the file is missing, so part of the picture may be blank. Copy the whole string again.
							</p>
						)}
						{mismatch && (
							<p className="rounded-(--radius-element) border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-sm">
								{`The text says ${image.declared}, but the bytes are ${image.name}. The file is saved as .${image.extension}.`}
							</p>
						)}
						<Button
							type="button"
							disabled={!image}
							onClick={() => {
								if (!image) return;
								saveBlob(image.blob, `decoded-image.${image.extension}`);
								trackToolAction(TOOL_ID, "download", { format: image.extension });
							}}
						>
							<Download aria-hidden="true" className="h-4 w-4" />
							{image ? `Download .${image.extension}` : "Download"}
						</Button>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
