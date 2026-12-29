"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { ErrorNote } from "@/components/tools/developer/dev-ui";
import { Button } from "@/components/ui/button";
import { loadQrCodeLibrary } from "@/lib/load-qrcode";

/** A QR code of a link, drawn in the browser. The picture on the page is small, the saved one is large enough to print. */
export function QrPanel({ link, fileName }: { link: string; fileName: string }) {
	const [code, setCode] = useState({ link: "", image: "", error: "" });

	useEffect(() => {
		if (!link) return;
		let live = true;
		const timer = setTimeout(async () => {
			try {
				const library = await loadQrCodeLibrary();
				const image = await library.toDataURL(link, { width: 1024, margin: 4, errorCorrectionLevel: "M" });
				if (live) setCode({ link, image, error: "" });
			} catch (error) {
				if (live) setCode({ link, image: "", error: /too big|amount of data/i.test(String(error)) ? "The link is too long for a QR code. Shorten the text in it." : "The QR code could not be made. Reload the page and try again." });
			}
		}, 250);
		return () => {
			live = false;
			clearTimeout(timer);
		};
	}, [link]);

	if (code.error && code.link === link) return <ErrorNote>{code.error}</ErrorNote>;
	return (
		<div className="flex flex-wrap items-center gap-4">
			<div className="h-40 w-40 shrink-0 overflow-hidden rounded-(--radius-container) border border-(--color-border) bg-white">
				{code.image && <img src={code.image} alt="QR code of the link" width={160} height={160} className={`h-full w-full ${code.link === link ? "" : "opacity-30"}`} />}
			</div>
			<div className="min-w-0 space-y-2">
				<Button type="button" size="sm" variant="outline" disabled={code.link !== link || !code.image} asChild={code.link === link && !!code.image}>
					{code.link === link && code.image ? (
						<a href={code.image} download={fileName}>
							<Download className="h-3.5 w-3.5" aria-hidden="true" /> Download QR code
						</a>
					) : (
						<>
							<Download className="h-3.5 w-3.5" aria-hidden="true" /> Download QR code
						</>
					)}
				</Button>
				<p className="text-xs text-(--color-text-secondary)">PNG, 1024 × 1024 pixels. It holds the link itself, so it never expires.</p>
			</div>
		</div>
	);
}
