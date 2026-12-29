"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { CopyButton, PRE_CLASS } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { parseChannel, subscribeLink } from "@/lib/youtube/links";

export default function YouTubeSubscribeLinkGeneratorTool() {
	const [channel, setChannel] = useState("@YouTube");
	const [label, setLabel] = useState("Subscribe on YouTube");
	const result = parseChannel(channel);
	const link = "url" in result ? subscribeLink(result.url) : "";
	const text = label.trim() || "Subscribe on YouTube";
	const html = link ? `<a href="${link}" target="_blank" rel="noopener">${text.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</a>` : "";
	const versions = [
		{ name: "Link", hint: "For a bio, a video description or a message.", text: link },
		{ name: "HTML", hint: "For a web page or an email footer.", text: html },
		{ name: "Markdown", hint: "For a README, a newsletter editor or a forum.", text: link ? `[${text.replace(/([\][])/g, "\\$1")}](${link})` : "" },
	];

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField
					label="Your handle, channel ID or channel address"
					value={channel}
					onChange={(event) => setChannel(event.target.value)}
					placeholder="@YourChannel"
					autoComplete="off"
					autoCapitalize="none"
					spellCheck={false}
					error={"error" in result ? result.error : undefined}
					hint={"url" in result && result.guessed ? `Read as the handle @${channel.trim()}. If your handle is different, type it with the @.` : "The handle is under your channel name and starts with @."}
				/>
				<ToolField label="Text of the link, for HTML and Markdown" value={label} onChange={(event) => setLabel(event.target.value)} autoComplete="off" />
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Your subscribe link" />
				<ul className="space-y-4">
					{versions.map((version) => (
						<li key={version.name} className="space-y-1.5">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<p className="text-sm">
									<span className="font-semibold">{version.name}</span> <span className="text-(--color-text-secondary)">{version.hint}</span>
								</p>
								<CopyButton text={version.text} ariaLabel={`Copy ${version.name}`} />
							</div>
							<pre className={PRE_CLASS}>{version.text || "Type your channel above."}</pre>
						</li>
					))}
				</ul>
				{link && (
					<a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4">
						Try it in a new tab <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
					</a>
				)}
				<p className="text-xs leading-relaxed text-(--color-text-secondary)">
					A person who is signed in on a computer and does not subscribe yet gets a question with a Subscribe button. Everybody else sees the channel page. Nobody is subscribed without pressing the button.
				</p>
			</ToolPanel>
		</ToolShell>
	);
}
