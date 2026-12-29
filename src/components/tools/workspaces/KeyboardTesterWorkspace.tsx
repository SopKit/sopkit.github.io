"use client";

import * as React from "react";
import { AlertTriangle, Check, Keyboard, RotateCcw } from "lucide-react";
import { DS, ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
	type KeyCap,
	LAYOUT_OPTIONS,
	type LayoutId,
	buildLayout,
	isKeyGap,
	isKeyStack,
	keyName,
	layoutKeys,
} from "@/lib/device/keyboard-layouts";
import {
	CHATTER_MS,
	EMPTY_KEYBOARD_STATE,
	type KeyInput,
	type KeyboardState,
	applyKey,
	releaseAll,
	stuckKeys,
} from "@/lib/device/keyboard-state";
import { cn } from "@/lib/utils";

type Action = { type: "key"; input: KeyInput } | { type: "release" } | { type: "reset" };

function reducer(state: KeyboardState, action: Action): KeyboardState {
	if (action.type === "key") return applyKey(state, action.input);
	if (action.type === "release") return releaseAll(state);
	return EMPTY_KEYBOARD_STATE;
}

/** Two presses of Esc within this time leave the keyboard area. */
const LEAVE_MS = 600;

const onMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

function isTyping(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false;
	return target.isContentEditable || target.matches("textarea, select, input:not([type=checkbox]):not([type=radio]):not([type=range])");
}

const listNames = (codes: string[], mac: boolean) => codes.map((code) => keyName(code, mac)).join(", ");

export function KeyboardTesterWorkspace() {
	const [state, dispatch] = React.useReducer(reducer, EMPTY_KEYBOARD_STATE);
	const [layoutId, setLayoutId] = React.useState<LayoutId>("windows-full");
	const [iso, setIso] = React.useState(false);
	const [captured, setCaptured] = React.useState(false);
	const [touchKeyboard, setTouchKeyboard] = React.useState(false);
	const [now, setNow] = React.useState(0);
	const padRef = React.useRef<HTMLDivElement>(null);
	const afterPadRef = React.useRef<HTMLDivElement>(null);
	const lastEscape = React.useRef(Number.NEGATIVE_INFINITY);

	React.useEffect(() => {
		if (onMac()) setLayoutId("mac-laptop");
	}, []);

	React.useEffect(() => {
		const mac = onMac();
		const handle = (event: KeyboardEvent) => {
			const inPad = document.activeElement === padRef.current;
			if (!inPad && isTyping(event.target)) return;
			if (!event.code) {
				if (event.key === "Unidentified" || event.key === "Process") setTouchKeyboard(true);
				return;
			}
			if (inPad) {
				event.preventDefault();
				event.stopPropagation();
			}
			const type = event.type === "keydown" ? "down" : "up";
			const at = performance.now();
			dispatch({
				type: "key",
				input: {
					type,
					code: event.code,
					key: event.key,
					repeat: event.repeat,
					at,
					shift: event.shiftKey,
					ctrl: event.ctrlKey,
					alt: event.altKey || event.getModifierState("AltGraph"),
					meta: event.metaKey,
					mac,
				},
			});
			setNow(at);
			if (inPad && event.code === "Escape" && type === "down" && !event.repeat) {
				if (at - lastEscape.current < LEAVE_MS) afterPadRef.current?.focus();
				lastEscape.current = at;
			}
		};
		const release = () => dispatch({ type: "release" });
		window.addEventListener("keydown", handle, true);
		window.addEventListener("keyup", handle, true);
		window.addEventListener("blur", release);
		return () => {
			window.removeEventListener("keydown", handle, true);
			window.removeEventListener("keyup", handle, true);
			window.removeEventListener("blur", release);
		};
	}, []);

	const anyHeld = state.held.length > 0;
	React.useEffect(() => {
		if (!anyHeld) return;
		const timer = setInterval(() => setNow(performance.now()), 500);
		return () => clearInterval(timer);
	}, [anyHeld]);

	const mac = layoutId.startsWith("mac");
	const layout = React.useMemo(() => buildLayout(layoutId, iso), [layoutId, iso]);
	const keys = React.useMemo(() => layoutKeys(layout), [layout]);
	const onBoard = React.useMemo(() => new Set(keys.map((key) => key.code)), [keys]);
	const heldCodes = new Set(state.held.map((key) => key.code));
	const missing = keys.filter((key) => !state.presses[key.code]);
	const extra = Object.keys(state.presses).filter((code) => !onBoard.has(code));
	const stuck = stuckKeys(state, now);
	const doubles = Object.entries(state.chatter);
	const started = Object.keys(state.presses).length > 0;

	const renderCap = (cap: KeyCap, half = false) => {
		const down = heldCodes.has(cap.code);
		const seen = Boolean(state.presses[cap.code]);
		const faulty = Boolean(state.chatter[cap.code]) || stuck.some((key) => key.code === cap.code);
		const typed = state.typed[cap.code];
		const label = typed && cap.width === 1 ? typed.toUpperCase() : cap.label;
		return (
			<div
				key={cap.code}
				data-code={cap.code}
				data-state={down ? "held" : faulty ? "check" : seen ? "worked" : "untested"}
				title={cap.name}
				style={half ? undefined : { flex: `${cap.width} ${cap.width} 0%` }}
				className={cn(
					"relative flex min-w-0 items-center justify-center overflow-hidden rounded-(--radius-element) border text-[9px] font-medium leading-none sm:text-xs",
					half ? "h-[14px] sm:h-[19px] sm:text-[10px]" : "h-[30px] sm:h-10",
					down
						? "border-(--color-accent) bg-(--color-accent) font-bold text-(--color-on-accent)"
						: faulty
							? "border-2 border-(--color-border-warning) bg-(--color-background-yellow) text-(--color-text-primary)"
							: seen
								? "border-(--color-border-success) bg-(--color-background-green) font-bold text-(--color-text-primary)"
								: "border-(--color-border-emphasized) bg-(--color-background-card) text-(--color-text-secondary)",
				)}
			>
				<span className="whitespace-nowrap">{label}</span>
				{seen && !down && !half && (
					<Check aria-hidden="true" className="absolute right-0.5 top-0.5 hidden h-2.5 w-2.5 text-(--color-text-success) sm:block" />
				)}
			</div>
		);
	};

	return (
		<ToolShell>
			<ToolPanel>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<ToolSectionTitle
						icon={<Keyboard className="h-4 w-4" aria-hidden="true" />}
						title="Keyboard test"
						subtitle="Press every key once. Each one lights up while it is down and stays green when it has worked."
					/>
					<Button type="button" variant="outline" size="sm" onClick={() => dispatch({ type: "reset" })}>
						<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
						Start again
					</Button>
				</div>

				<div className="grid gap-4 sm:grid-cols-2">
					<ToolField label="Keyboard layout" htmlFor="keyboard-layout">
						<Select value={layoutId} onValueChange={(value: LayoutId) => setLayoutId(value)}>
							<SelectTrigger id="keyboard-layout" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{LAYOUT_OPTIONS.map((option) => (
									<SelectItem key={option.id} value={option.id}>
										{option.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</ToolField>
					<div className="flex items-center justify-between gap-3 sm:pt-6">
						<Label htmlFor="keyboard-iso">European shape (extra key beside left Shift)</Label>
						<Switch id="keyboard-iso" checked={iso} onCheckedChange={setIso} />
					</div>
				</div>

				<div
					ref={padRef}
					role="application"
					aria-label="Keyboard test area"
					aria-describedby="keyboard-help"
					tabIndex={0}
					onFocus={() => setCaptured(true)}
					onBlur={() => setCaptured(false)}
					className={cn(
						"cursor-pointer border-2 bg-(--color-background-muted) p-2 sm:p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)",
						DS.radius.lg,
						captured ? "border-(--color-accent)" : "border-dashed border-(--color-border-emphasized)",
					)}
				>
					<div aria-hidden="true" className="flex flex-wrap items-start justify-center gap-x-4 gap-y-3 select-none">
						{layout.blocks.map((block) => (
							<div
								key={block.id}
								className={cn("space-y-0.5 sm:space-y-1", block.id === "main" ? "w-full" : "max-w-full")}
								style={block.id === "main" ? undefined : { width: `${block.units * 2.9}rem` }}
							>
								{block.rows.map((row, index) => (
									// The rows of a drawing never move, so their position is their identity.
									<div key={`${block.id}-${index}`} className="flex min-h-[30px] gap-0.5 sm:min-h-10 sm:gap-1">
										{row.map((item, position) => {
											if (isKeyStack(item)) {
												return (
													<div key={item.stack[0].code} className="flex min-w-0 flex-col gap-0.5" style={{ flex: `${item.width} ${item.width} 0%` }}>
														{item.stack.map((cap) => renderCap(cap, true))}
													</div>
												);
											}
											if (isKeyGap(item)) {
												return (
													<div
														key={`gap-${position}`}
														title={item.label ? "Fn is not reported to browsers" : undefined}
														style={{ flex: `${item.gap} ${item.gap} 0%` }}
														className={cn(
															"min-w-0",
															item.label &&
																"flex h-[30px] items-center justify-center rounded-(--radius-element) border border-dashed border-(--color-border-emphasized) text-[9px] text-(--color-text-secondary) sm:h-10 sm:text-xs",
														)}
													>
														{item.label}
													</div>
												);
											}
											return renderCap(item);
										})}
									</div>
								))}
							</div>
						))}
					</div>
				</div>
				<p id="keyboard-help" className="text-xs text-(--color-text-secondary)">
					{captured
						? "Browser shortcuts are off, so Tab, F5, Space and the arrows are safe to press. Press Esc twice quickly to leave the keyboard."
						: "Keys register at once. Click the keyboard first if you want to test Tab, F5, Space or the arrows without moving the page."}
				</p>

				{touchKeyboard && (
					<div role="alert" className="rounded-(--radius-container) border border-(--color-border-warning) p-3 text-sm text-(--color-text-primary)">
						An on-screen keyboard does not say which key was touched. Connect a USB or Bluetooth keyboard to run this test.
					</div>
				)}
			</ToolPanel>

			<ToolPanel>
				<dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
					<div aria-live="polite" className="min-w-0">
						<dt className="text-xs text-(--color-text-secondary)">Down now</dt>
						<dd data-testid="down-now" className="mt-1 break-words text-lg font-semibold text-(--color-text-primary)">
							{anyHeld ? `${state.held.length}: ${listNames([...heldCodes], mac)}` : "Nothing"}
						</dd>
					</div>
					<div className="min-w-0">
						<dt className="text-xs text-(--color-text-secondary)">Most keys down at once</dt>
						<dd data-testid="most-held" className="mt-1 break-words text-lg font-semibold text-(--color-text-primary)">
							{state.mostHeld}
							{state.mostHeld > 1 && (
								<span className="block text-xs font-normal text-(--color-text-secondary)">{listNames(state.mostHeldCodes, mac)}</span>
							)}
						</dd>
					</div>
					<div className="min-w-0">
						<dt className="text-xs text-(--color-text-secondary)">Keys that worked</dt>
						<dd data-testid="worked" className="mt-1 text-lg font-semibold text-(--color-text-primary)">
							{keys.length - missing.length} of {keys.length}
						</dd>
					</div>
				</dl>

				{(stuck.length > 0 || doubles.length > 0) && (
					<div role="alert" className="space-y-2 rounded-(--radius-container) border border-(--color-border-warning) p-3 text-sm text-(--color-text-primary)">
						{stuck.map((key) => (
							<p key={key.code} className="flex items-start gap-2">
								<AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-warning)" />
								<span>
									{keyName(key.code, mac)} has been down for more than {Math.floor((now - key.since) / 6000) * 6} seconds. If no finger is on it, the key is stuck.
								</span>
							</p>
						))}
						{doubles.map(([code, count]) => (
							<p key={code} className="flex items-start gap-2">
								<AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-warning)" />
								<span>
									{keyName(code, mac)} was pressed twice within {CHATTER_MS} ms{count > 1 ? `, ${count} times` : ""}. One tap is probably being sent as two.
								</span>
							</p>
						))}
					</div>
				)}

				{extra.length > 0 && (
					<p className="text-sm text-(--color-text-secondary)">
						Also seen, but not on this drawing: <span className="text-(--color-text-primary)">{listNames(extra, mac)}</span>
					</p>
				)}

				{started && (
					<div data-testid="missing" className="text-sm">
						<h3 className="font-semibold text-(--color-text-primary)">
							{missing.length ? `Not seen yet (${missing.length})` : "Every key on this drawing has worked"}
						</h3>
						{missing.length > 0 && <p className="mt-1 text-(--color-text-secondary)">{missing.map((key) => key.name).join(", ")}</p>}
					</div>
				)}
			</ToolPanel>

			<ToolPanel>
				<div ref={afterPadRef} tabIndex={-1} className="outline-none">
					<ToolSectionTitle title="Last 25 presses" subtitle="Code is the position on the keyboard. Key is what your system typed." />
				</div>
				{state.log.length === 0 ? (
					<p className="text-sm text-(--color-text-secondary)">No keys pressed yet.</p>
				) : (
					<div className="max-h-80 overflow-auto rounded-(--radius-container) border border-(--color-border)" tabIndex={0} role="region" aria-label="Last 25 presses">
						<table className="w-full border-collapse text-left text-xs">
							<thead className="bg-(--color-background-muted)">
								<tr>
									{["Key", "Code", "Held for", "Since last press of this key"].map((heading) => (
										<th key={heading} scope="col" className="border-b border-(--color-border) px-3 py-2 font-semibold">
											{heading}
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{state.log.map((entry) => (
									<tr key={entry.id} className="border-b border-(--color-border) font-mono last:border-b-0">
										<td className="px-3 py-2 font-medium text-(--color-text-primary)">{entry.key === " " ? "Space" : entry.key}</td>
										<td className="px-3 py-2 text-(--color-text-secondary)">{entry.code}</td>
										<td className="px-3 py-2 text-(--color-text-secondary)">{entry.heldMs === null ? "-" : `${Math.round(entry.heldMs)} ms`}</td>
										<td className="px-3 py-2 text-(--color-text-secondary)">
											{entry.gapMs === null ? "-" : `${Math.round(entry.gapMs)} ms`}
											{entry.chatter && <strong className="ml-2 text-(--color-text-warning)">Too fast</strong>}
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
