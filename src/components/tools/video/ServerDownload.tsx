"use client";

/** A download that our server prepares first: one at a time, with progress, cancel and a readable error. */
import * as React from "react";
import { Download, RotateCcw } from "lucide-react";
import { ProblemNote, useSeconds } from "@/components/tools/shared/server-answer";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { fetchFile, type ServerFile } from "@/lib/server-api/client";
import { clearLeftovers, fileSize } from "@/lib/server-api/collect";
import { fileNameFor } from "@/lib/server-api/file-name";
import { type RequestKind, ServerProblem, waitWords } from "@/lib/server-api/problem";

export interface DownloadJob {
	path: string;
	kind: RequestKind;
	/** Becomes the file name. The ending comes from the server. */
	title: string;
	usualEnding: string;
}

type DownloadState =
	| { phase: "idle" }
	| { phase: "preparing" }
	| { phase: "receiving"; received: number; total: number | null }
	| { phase: "saved"; name: string; url: string; size: number; left: ServerFile["left"] }
	| { phase: "cancelled" }
	| { phase: "failed"; problem: ServerProblem };

/** Progress is shown this often. A fast connection delivers hundreds of pieces per second. */
const SHOW_EVERY_MS = 250;

export function useServerDownload() {
	const [state, setState] = React.useState<DownloadState>({ phase: "idle" });
	const running = React.useRef<AbortController | null>(null);
	const kept = React.useRef<(() => void) | null>(null);
	const lastJob = React.useRef<DownloadJob | null>(null);
	const opener = React.useRef<HTMLElement | null>(null);

	const release = React.useCallback(() => {
		kept.current?.();
		kept.current = null;
	}, []);

	React.useEffect(() => {
		void clearLeftovers();
		// The server stops its work when the request ends. A page kept for the Back button would not end it.
		const leave = () => {
			running.current?.abort();
			release();
		};
		window.addEventListener("pagehide", leave);
		return () => {
			window.removeEventListener("pagehide", leave);
			leave();
		};
	}, [release]);

	const run = React.useCallback(
		async (job: DownloadJob) => {
			release();
			const controller = new AbortController();
			running.current = controller;
			lastJob.current = job;
			setState({ phase: "preparing" });
			let shownAt = 0;
			try {
				const got = await fetchFile({ path: job.path, kind: job.kind, signal: controller.signal }, (received, total) => {
					if (Date.now() - shownAt < SHOW_EVERY_MS) return;
					shownAt = Date.now();
					setState({ phase: "receiving", received, total });
				});
				const name = fileNameFor(job.title, got.name, job.usualEnding);
				const url = URL.createObjectURL(got.file);
				kept.current = () => {
					URL.revokeObjectURL(url);
					got.discard();
				};
				if (controller.signal.aborted) {
					release();
					throw controller.signal.reason;
				}
				saveAs(url, name);
				setState({ phase: "saved", name, url, size: got.file.size, left: got.left });
			} catch (error) {
				if (controller.signal.aborted) setState({ phase: "cancelled" });
				else setState({ phase: "failed", problem: error instanceof ServerProblem ? error : new ServerProblem("The download failed in your browser. Reload the page and try again.") });
			} finally {
				running.current = null;
			}
		},
		[release],
	);

	const start = React.useCallback(
		(job: DownloadJob) => {
			if (running.current) return;
			opener.current = document.activeElement as HTMLElement | null;
			void run(job);
		},
		[run],
	);
	const cancel = React.useCallback(() => running.current?.abort(), []);
	const again = React.useCallback(() => {
		if (lastJob.current && !running.current) void run(lastJob.current);
	}, [run]);
	const close = React.useCallback(() => {
		release();
		setState({ phase: "idle" });
		opener.current?.focus();
		opener.current = null;
	}, [release]);

	return { state, isRunning: state.phase === "preparing" || state.phase === "receiving", start, cancel, again, close };
}

function saveAs(url: string, name: string) {
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.append(link);
	link.click();
	link.remove();
}

/** For screen readers: each phase once, and a quarter at a time. */
function spoken(state: DownloadState): string {
	switch (state.phase) {
		case "preparing":
			return "Our server is making your file.";
		case "receiving":
			return state.total ? `Downloading, ${Math.floor((state.received / state.total) * 4) * 25} percent.` : "Downloading.";
		case "saved":
			return `${state.name} is downloaded.`;
		case "cancelled":
			return "Cancelled. Nothing was saved.";
		default:
			return "";
	}
}

function Preparing() {
	const seconds = useSeconds(true);
	return (
		<>
			<p className="text-sm font-medium">
				Our server is making your file <span className="tabular-nums text-(--color-text-secondary)">{waitWords(seconds)}</span>
			</p>
			<Progress value={null} aria-label="Our server is making your file" />
			<p className="text-xs text-(--color-text-secondary)">{seconds < 30 ? "It gets the video first, then sends it to you. Keep this page open." : "Long videos and high resolutions take minutes. Keep this page open, or cancel and choose a smaller size."}</p>
		</>
	);
}

function Receiving({ received, total }: { received: number; total: number | null }) {
	const percent = total ? Math.floor((received / total) * 100) : null;
	return (
		<>
			<p className="text-sm font-medium tabular-nums">
				{total ? `Downloading ${fileSize(received)} of ${fileSize(total)} (${percent}%)` : `Downloading, ${fileSize(received)} so far`}
			</p>
			<Progress value={percent} aria-label="Download" />
			<p className="text-xs text-(--color-text-secondary)">{total ? "Keep this page open until the file is complete." : "The server did not say how large the file is. Keep this page open."}</p>
		</>
	);
}

/** Stays at the lower edge of the screen, because the buttons that start a download are spread over a long page. */
export function DownloadBar({ download }: { download: ReturnType<typeof useServerDownload> }) {
	const { state, isRunning, cancel, again, close } = download;
	const endButton = React.useRef<HTMLButtonElement>(null);
	return (
		// The second rule keeps it above the privacy question that new visitors see at the same place.
		<section aria-label="Download" className="sticky bottom-2 z-20 [body:has([aria-label='Privacy_choices'])_&]:bottom-32 sm:[body:has([aria-label='Privacy_choices'])_&]:bottom-44">
			<p role="status" className="sr-only">
				{spoken(state)}
			</p>
			{state.phase !== "idle" && (
				<div className="flex flex-col gap-3 rounded-(--radius-container) border border-(--color-border-emphasized) bg-(--color-background-card) p-4 shadow-(--shadow-med) sm:flex-row sm:items-center sm:justify-between">
					<div className="min-w-0 flex-1 space-y-2">
						{state.phase === "preparing" && <Preparing />}
						{state.phase === "receiving" && <Receiving received={state.received} total={state.total} />}
						{state.phase === "cancelled" && <p className="text-sm">Cancelled. Nothing was saved.</p>}
						{state.phase === "failed" && <ProblemNote problem={state.problem} />}
						{state.phase === "saved" && (
							<>
								<p className="text-sm font-medium [overflow-wrap:anywhere]">
									{state.name} <span className="text-(--color-text-secondary)">({fileSize(state.size)})</span>
								</p>
								<p className="text-xs text-(--color-text-secondary)">
									Your browser should have saved it. If not, press Save file.
									{state.left && state.left.remaining < 5 && ` ${state.left.remaining} of ${state.left.limit} downloads left for the next minutes.`}
								</p>
							</>
						)}
					</div>
					<div className="flex shrink-0 flex-wrap gap-2">
						{state.phase === "saved" && (
							<Button asChild variant="outline" className="min-h-11">
								<a href={state.url} download={state.name}>
									<Download className="h-4 w-4" aria-hidden="true" />
									Save file
								</a>
							</Button>
						)}
						{(state.phase === "failed" || state.phase === "cancelled") && (
							<Button type="button" variant="outline" className="min-h-11" onClick={() => {
								// This button goes away now, and the focus must not go with it.
								endButton.current?.focus();
								again();
							}}>
								<RotateCcw className="h-4 w-4" aria-hidden="true" />
								Try again
							</Button>
						)}
						{/* One button for both, so that the keyboard focus stays when the download ends. */}
						<Button key="end" ref={endButton} type="button" variant="outline" className="min-h-11" onClick={isRunning ? cancel : close}>
							{isRunning ? "Cancel" : "Close"}
						</Button>
					</div>
				</div>
			)}
		</section>
	);
}
