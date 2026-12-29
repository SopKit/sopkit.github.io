"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { MailOpen } from "lucide-react";
import { ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { gmailNotes, isHtml, previewDocument } from "@/lib/privacy/email-html";
import { Finding, Findings, TextField } from "./parts";

const EXAMPLE = `<html>
<head>
<style>
  .button { background: #1d4ed8; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-decoration: none; display: inline-block; }
  @media (max-width: 480px) { .button { display: block; text-align: center; } }
</style>
</head>
<body style="margin:0; background:#f3f4f6;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:16px;">
  <table role="presentation" width="600" style="max-width:100%; background:#ffffff; border-radius:8px;"><tr><td style="padding:24px; font-family:Arial, sans-serif; color:#111827;">
    <img src="https://example.com/logo.png" width="120" height="32" alt="Example Shop">
    <h1 style="font-size:22px;">Your order is on its way</h1>
    <p>Parcel 48213 left our warehouse today. It should arrive on Friday.</p>
    <p><a class="button" href="https://example.com/track">Track the parcel</a></p>
  </td></tr></table>
</td></tr></table>
</body>
</html>`;

export default function EmailPreviewGenerator() {
	const [html, setHtml] = useState("");
	const [width, setWidth] = useState("phone");
	const [dark, setDark] = useState(false);
	const [images, setImages] = useState(false);
	const settled = useDeferredValue(html);
	const page = useMemo(() => previewDocument({ html: settled, dark, images }), [settled, dark, images]);
	const notes = useMemo(() => gmailNotes(settled), [settled]);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle icon={<MailOpen className="h-4 w-4" aria-hidden="true" />} title="Email" />
				<TextField id="preview-html" label="HTML code or plain text" value={html} onChange={setHtml} placeholder="<html>..." tall mono hint="Scripts are removed, as every mail program does." />
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="outline" size="lg" className="min-h-11" onClick={() => setHtml(EXAMPLE)}>
						Load example
					</Button>
					<Button type="button" variant="ghost" size="lg" className="min-h-11" disabled={!html} onClick={() => setHtml("")}>
						Clear
					</Button>
				</div>
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Preview" subtitle="Drawn by your own browser. Outlook for Windows and Gmail change some code, so send a test before a large mailing." />
				<ToolModeTabs
					tabs={[
						{ value: "phone", label: "Phone, 375 px" },
						{ value: "desktop", label: "Desktop, 700 px" },
					]}
					value={width}
					onChange={setWidth}
					ariaLabel="Width of the preview"
				/>
				<div className="overflow-x-auto rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-2">
					{html ? (
						// No allow-scripts and no allow-same-origin: the mail can neither run code nor read this page.
						<iframe title="Email preview" srcDoc={page} sandbox="" className="mx-auto block h-[520px] rounded-(--radius-container) bg-white" style={{ width: width === "phone" ? 375 : 700 }} />
					) : (
						<p className="p-6 text-sm text-(--color-text-secondary)">Paste an email or load the example.</p>
					)}
				</div>
				<SwitchRow id="preview-dark" label="Dark background" hint="Shows an email without colours of its own on dark. Mail programs that recolour emails do it in their own ways, which no web page can copy." checked={dark} onChange={setDark} />
				<SwitchRow id="preview-images" label="Load remote pictures" hint="Off, like in a mail program that blocks pictures. On, your browser fetches them from the addresses in the email, and the sender's server can see that." checked={images} onChange={setImages} />
			</ToolPanel>
			{settled && (
				<ToolPanel>
					<ToolSectionTitle title="What Gmail would change" subtitle="From Google's published list of supported CSS." />
					<div aria-live="polite">
						{!isHtml(settled) ? (
							<p className="text-sm">This is plain text. Every mail program shows it.</p>
						) : notes.length === 0 ? (
							<p className="text-sm">Nothing found that Gmail is known to drop.</p>
						) : (
							<Findings>
								{notes.map((n) => (
									<Finding key={n.title} tone="warn" tag="Check" title={n.title}>
										<p>{n.detail}</p>
									</Finding>
								))}
							</Findings>
						)}
					</div>
				</ToolPanel>
			)}
		</ToolShell>
	);
}
