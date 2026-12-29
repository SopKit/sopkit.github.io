"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/tools/developer/dev-ui";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { PausedStatus } from "@/components/tools/text/TextStatGrid";
import { Button } from "@/components/ui/button";
import { checkTitle, titleVersions } from "@/lib/youtube/title-check";
import { TITLE_LIMIT } from "@/lib/youtube/title-ideas";

/** Approximate text column and letter size of places that show two lines of a title. An estimate: YouTube publishes no sizes and changes its pages. */
const PLACES = [
	{ id: "phone", name: "Home feed on a phone", width: 300, size: 15, line: 20, rows: 2 },
	{ id: "sidebar", name: "Next to a playing video on a computer", width: 225, size: 14, line: 20, rows: 2 },
	{ id: "grid", name: "Home page on a computer", width: 330, size: 16, line: 22, rows: 2 },
	{ id: "end", name: "Suggested video at the end of a video", width: 170, size: 13, line: 18, rows: 2 },
];

/** The title in the space one place gives it, with what is lost written out. */
function PlacePreview({ place, title }: { place: (typeof PLACES)[number]; title: string }) {
	const box = useRef<HTMLParagraphElement>(null);
	const [lost, setLost] = useState("");

	useLayoutEffect(() => {
		const element = box.current;
		if (!element) return;
		const measure = () => {
			const words = title.split(" ");
			const copy = element.cloneNode() as HTMLElement;
			copy.style.cssText = `position:absolute;visibility:hidden;width:${element.clientWidth}px;font-size:${place.size}px;line-height:${place.line}px;font-weight:500;overflow-wrap:anywhere`;
			copy.className = "";
			document.body.appendChild(copy);
			copy.textContent = title;
			let kept = words.length;
			while (kept > 1 && copy.offsetHeight > place.line * place.rows + 1) {
				kept--;
				copy.textContent = `${words.slice(0, kept).join(" ")}…`;
			}
			copy.remove();
			setLost(words.slice(kept).join(" "));
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(element);
		return () => observer.disconnect();
	}, [title, place]);

	return (
		<li className="space-y-1.5 border-t border-(--color-border) pt-4 first:border-t-0 first:pt-0">
			<p className="text-xs text-(--color-text-secondary)">{place.name}</p>
			<p ref={box} className="line-clamp-2 font-medium" style={{ maxWidth: place.width, fontSize: place.size, lineHeight: `${place.line}px`, overflowWrap: "anywhere" }}>
				{title || "Your title"}
			</p>
			<p className="text-xs">{lost ? <span className="font-medium text-(--color-text-error)">Cut off: {lost}</span> : "Fits on two lines"}</p>
		</li>
	);
}

export default function YouTubeTitleLengthCheckerTool() {
	const [title, setTitle] = useState("how i fixed a leaking tap in ten minutes without calling a plumber (and what NOT to do)");
	const check = checkTitle(title);
	const versions = titleVersions(title);
	const shown = title.trim();
	const isOver = check.left < 0;

	return (
		<ToolShell>
			<ToolPanel>
				<ToolField label="Video title" value={title} onChange={(event) => setTitle(event.target.value)} autoComplete="off" placeholder="Type or paste a title" />
				<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
					<p className="text-sm tabular-nums">
						<span className="text-2xl font-semibold">{check.length}</span> of {TITLE_LIMIT} characters, {check.words} {check.words === 1 ? "word" : "words"}
					</p>
					<p className={`text-sm font-semibold tabular-nums ${isOver ? "text-(--color-text-error)" : ""}`}>{isOver ? `${-check.left} too many` : `${check.left} left`}</p>
				</div>
				<div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-(--color-background-muted)">
					<div className={`h-full rounded-full ${isOver ? "bg-(--color-error)" : "bg-(--color-accent)"}`} style={{ width: `${Math.min(100, check.length)}%` }} />
				</div>
				<PausedStatus message={shown ? `${check.length} of ${TITLE_LIMIT} characters. ${check.problems.join(" ")}` : ""} />
				{check.problems.length > 0 && (
					<ul className="space-y-1 text-sm font-medium text-(--color-text-error)">
						{check.problems.map((problem) => (
							<li key={problem}>{problem}</li>
						))}
					</ul>
				)}
				{check.notes.length > 0 && (
					<ul className="space-y-1 text-sm text-(--color-text-secondary)">
						{check.notes.map((note) => (
							<li key={note}>{note}</li>
						))}
					</ul>
				)}
			</ToolPanel>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Capital letters" subtitle="The same title in five styles. Known short forms such as NASA keep their capitals." />
						{versions.length === 0 ? (
							<p className="text-sm">Type a title above to see it in each style.</p>
						) : (
							<ul className="space-y-3">
								{versions.map((version) => (
									<li key={version.name} className="flex flex-wrap items-center justify-between gap-2 border-t border-(--color-border) pt-3 first:border-t-0 first:pt-0">
										<div className="min-w-0 flex-1 basis-56">
											<p className="text-xs text-(--color-text-secondary)">{version.name}</p>
											<p className="text-sm break-words">{version.text}</p>
										</div>
										<div className="flex gap-2">
											<Button type="button" variant="ghost" size="sm" onClick={() => setTitle(version.text)} aria-label={`Use the title in ${version.name}`} disabled={version.text === title}>
												Use
											</Button>
											<CopyButton text={version.text} ariaLabel={`Copy the title in ${version.name}`} />
										</div>
									</li>
								))}
							</ul>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Where it is cut" subtitle="An estimate. YouTube publishes no sizes, uses its own font and changes its pages." />
						<ul className="space-y-4">
							{PLACES.map((place) => (
								<PlacePreview key={place.id} place={place} title={shown} />
							))}
						</ul>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
