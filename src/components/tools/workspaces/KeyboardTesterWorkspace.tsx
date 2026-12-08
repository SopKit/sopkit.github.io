"use client";

import * as React from "react";
import { Keyboard, RotateCcw } from "lucide-react";
import {
	DS,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";

interface KeyEventRecord {
	key: string;
	code: string;
	event: "down" | "up" | "repeat";
	at: number;
}

const PREVENT_KEYS = new Set([" ", "ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "PageUp", "PageDown"]);

export function KeyboardTesterWorkspace() {
	const panelRef = React.useRef<HTMLDivElement | null>(null);
	const [pressed, setPressed] = React.useState<string[]>([]);
	const [events, setEvents] = React.useState<KeyEventRecord[]>([]);

	React.useEffect(() => {
		const clear = () => setPressed([]);
		window.addEventListener("blur", clear);
		return () => window.removeEventListener("blur", clear);
	}, []);

	const track = (event: React.KeyboardEvent<HTMLDivElement>, down: boolean) => {
		if (event.key === "Tab" || event.key === "Escape" || event.metaKey || event.ctrlKey) return;
		if (PREVENT_KEYS.has(event.key)) event.preventDefault();
		const code = event.code || event.key;
		setPressed((current) =>
			down ? [...new Set([...current, code])] : current.filter((value) => value !== code),
		);
		setEvents((current) =>
			[
				{
					key: event.key === " " ? "Space" : event.key,
					code,
					event: down ? (event.repeat ? ("repeat" as const) : ("down" as const)) : ("up" as const),
					at: performance.now(),
				},
				...current,
			].slice(0, 25),
		);
	};

	const handleReset = () => {
		setEvents([]);
		setPressed([]);
		panelRef.current?.focus();
	};

	return (
		<ToolShell>
			<ToolPanel>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<ToolSectionTitle
						icon={<Keyboard className="h-4 w-4" aria-hidden="true" />}
						title="Interactive key test pad"
						subtitle="Click the test area below and press keys to inspect their key names and physical event codes."
					/>
					<Button type="button" variant="outline" size="sm" onClick={handleReset}>
						<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
						Reset
					</Button>
				</div>

				<ToolPreviewFrame className="p-0 overflow-hidden">
					<div
						ref={panelRef}
						role="region"
						aria-label="Keyboard test area"
						tabIndex={0}
						onBlur={() => setPressed([])}
						onKeyDown={(event) => track(event, true)}
						onKeyUp={(event) => track(event, false)}
						className="flex min-h-36 w-full cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-(--color-border-emphasized) p-8 text-center transition-colors focus-visible:border-(--color-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
					>
						<span className="font-mono text-base sm:text-lg font-semibold text-(--color-text-primary)">
							{pressed.length ? pressed.join(" + ") : "Click here and press any key"}
						</span>
					</div>
				</ToolPreviewFrame>
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle
					title="Input history"
					subtitle="Showing up to the 25 most recent key events recorded in this session."
				/>
				{events.length === 0 ? (
					<div className="rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-6 text-center text-sm text-(--color-text-secondary)">
						No keys pressed yet. Focus the test pad above and press any key.
					</div>
				) : (
					<div className="overflow-x-auto rounded-(--radius-container) border border-(--color-border)">
						<table className="w-full border-collapse text-left text-xs">
							<thead className="bg-(--color-background-muted)">
								<tr>
									<th scope="col" className="border-b border-(--color-border) px-3 py-2 font-semibold">
										Key
									</th>
									<th scope="col" className="border-b border-(--color-border) px-3 py-2 font-semibold">
										Physical code
									</th>
									<th scope="col" className="border-b border-(--color-border) px-3 py-2 font-semibold">
										Event
									</th>
								</tr>
							</thead>
							<tbody>
								{events.map((record, index) => (
									<tr
										key={`${record.at}-${index}`}
										className="border-b border-(--color-border) last:border-b-0"
									>
										<td className="px-3 py-2 font-mono font-medium text-(--color-text-primary)">
											{record.key}
										</td>
										<td className="px-3 py-2 font-mono text-(--color-text-secondary)">
											{record.code}
										</td>
										<td className="px-3 py-2 font-mono text-(--color-text-secondary)">
											<span className={DS.radius.full}>{record.event}</span>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</ToolPanel>
		</ToolShell>
	);
}

export default KeyboardTesterWorkspace;
