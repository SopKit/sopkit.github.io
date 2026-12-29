"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, Hand, Mouse, RotateCcw, Timer } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
	DEFAULT_THRESHOLD_MS,
	ENOUGH_PRESSES,
	HOLD_RETURN_MS,
	HOLD_TARGET_MS,
	MAX_THRESHOLD_MS,
	MIN_THRESHOLD_MS,
	WHEEL_FLIP_MS,
	addPress,
	addWheelStep,
	buttonName,
	holdDown,
	holdTick,
	holdUp,
	holdVerdict,
	isTooFast,
	movementEventRate,
	newHold,
	newWheelState,
	parseThreshold,
	summarisePresses,
	type ButtonPress,
	type HoldState,
} from "@/lib/device/mouse-faults";

const TILE_ORDER = [0, 1, 2, 3, 4];
const LOG_ROWS = 10;
const HOLD_SECONDS = HOLD_TARGET_MS / 1000;

const ms = (value: number) => `${value < 10 ? value.toFixed(1) : Math.round(value)} ms`;

/** Block the browser's own reaction to a mouse event: menu, autoscroll, back, forward. */
const block = (event: Event) => event.preventDefault();

/** Taps also produce mouse events, so remember what kind of pointer came last. */
function useIsTouch() {
	const lastType = useRef("mouse");
	const note = useCallback((event: PointerEvent) => {
		lastType.current = event.pointerType;
	}, []);
	const isTouch = useCallback(() => lastType.current === "touch", []);
	return { note, isTouch };
}

export default function MouseTest() {
	const padRef = useRef<HTMLDivElement>(null);
	const { note, isTouch } = useIsTouch();
	const [touchOnly, setTouchOnly] = useState(false);
	const [touched, setTouched] = useState(false);
	const [pressed, setPressed] = useState<number[]>([]);
	const [presses, setPresses] = useState<ButtonPress[]>([]);
	const [wheel, setWheel] = useState(newWheelState);
	/** The wheel stops scrolling the page once the pad has been clicked. */
	const [scrollLocked, setScrollLocked] = useState(false);
	const scrollLockedRef = useRef(false);
	const [resetCount, setResetCount] = useState(0);
	const [thresholdText, setThresholdText] = useState(String(DEFAULT_THRESHOLD_MS));

	const parsed = parseThreshold(thresholdText);
	const lastThreshold = useRef(DEFAULT_THRESHOLD_MS);
	if (parsed.value !== null) lastThreshold.current = parsed.value;
	const threshold = parsed.value ?? lastThreshold.current;

	const lockScroll = useCallback((locked: boolean) => {
		scrollLockedRef.current = locked;
		setScrollLocked(locked);
	}, []);

	useEffect(() => {
		setTouchOnly(!window.matchMedia("(any-pointer: fine)").matches);
	}, []);

	useEffect(() => {
		const pad = padRef.current;
		if (!pad) return;
		const onPointerDown = (event: PointerEvent) => {
			note(event);
			if (event.pointerType === "touch") setTouched(true);
			else if (event.pointerType === "mouse") setTouched(false);
		};
		const onDown = (event: MouseEvent) => {
			if (isTouch()) return;
			event.preventDefault();
			const { button, timeStamp } = event;
			setPressed((list) => (list.includes(button) ? list : [...list, button]));
			setPresses((list) => addPress(list, button, timeStamp));
			if (!scrollLockedRef.current) lockScroll(true);
		};
		const onUp = (event: MouseEvent) => setPressed((list) => list.filter((b) => b !== event.button));
		const onWheel = (event: WheelEvent) => {
			if (scrollLockedRef.current) event.preventDefault();
			const { deltaX, deltaY, deltaMode, timeStamp: t } = event;
			setWheel((state) => addWheelStep(state, { deltaX, deltaY, deltaMode, t }));
		};
		const onContextMenu = (event: Event) => {
			if (!isTouch()) event.preventDefault();
		};
		const onEnter = (event: MouseEvent) => {
			// A button released outside the window sends no mouseup here.
			if (event.buttons === 0) setPressed([]);
		};
		const onLeave = (event: MouseEvent) => {
			if (event.buttons === 0) lockScroll(false);
		};
		const clear = () => setPressed([]);

		pad.addEventListener("pointerdown", onPointerDown);
		pad.addEventListener("mousedown", onDown);
		// Chrome and Firefox go back or forward on mouseup, so that is the one to block.
		pad.addEventListener("mouseup", block);
		pad.addEventListener("auxclick", block);
		pad.addEventListener("contextmenu", onContextMenu);
		pad.addEventListener("wheel", onWheel, { passive: false });
		pad.addEventListener("mouseenter", onEnter);
		pad.addEventListener("mouseleave", onLeave);
		window.addEventListener("mouseup", onUp);
		window.addEventListener("blur", clear);
		return () => {
			pad.removeEventListener("pointerdown", onPointerDown);
			pad.removeEventListener("mousedown", onDown);
			pad.removeEventListener("mouseup", block);
			pad.removeEventListener("auxclick", block);
			pad.removeEventListener("contextmenu", onContextMenu);
			pad.removeEventListener("wheel", onWheel);
			pad.removeEventListener("mouseenter", onEnter);
			pad.removeEventListener("mouseleave", onLeave);
			window.removeEventListener("mouseup", onUp);
			window.removeEventListener("blur", clear);
		};
	}, [note, isTouch, lockScroll]);

	const reset = () => {
		setPressed([]);
		setPresses([]);
		setWheel(newWheelState());
		setThresholdText(String(DEFAULT_THRESHOLD_MS));
		lockScroll(false);
		setTouched(false);
		setResetCount((n) => n + 1);
	};

	const summary = useMemo(() => summarisePresses(presses, threshold), [presses, threshold]);
	const countOf = (button: number) => summary.find((s) => s.button === button)?.presses ?? 0;
	const extraButtons = summary.filter((s) => s.button > 4);
	const last = wheel.last;

	return (
		<ToolShell>
			{(touchOnly || touched) && (
				<ToolPanel role="alert">
					<p className="flex items-start gap-2 text-sm">
						<Hand className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
						<span>
							<strong>You need a mouse for this test.</strong>{" "}
							{touched
								? "That was a touch, and a finger has no buttons or wheel to check."
								: "This device reports a touch screen only."}{" "}
							Connect a USB or Bluetooth mouse, or open this page on a computer.
						</span>
					</p>
				</ToolPanel>
			)}

			<ToolPanel>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<ToolSectionTitle
						icon={<Mouse className="h-4 w-4" aria-hidden="true" />}
						title="Button and wheel pad"
						subtitle="Press every button and roll the wheel inside the pad."
					/>
					<Button type="button" variant="outline" size="sm" onClick={reset}>
						<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset everything
					</Button>
				</div>

				<div
					ref={padRef}
					role="group"
					aria-label="Mouse test pad. Press mouse buttons and roll the wheel here."
					className={cn(
						"flex h-72 cursor-crosshair select-none flex-col items-center justify-center gap-3 border-2 px-4 text-center",
						DS.radius.xl,
						scrollLocked ? "border-(--color-accent)" : "border-(--color-border-emphasized)",
						"bg-(--color-background-muted)",
					)}
				>
					<MouseDrawing pressed={pressed} wheelDirection={last?.direction ?? null} wheelTime={last?.t ?? 0} />
					<p className="text-sm font-semibold text-(--color-text-primary)">
						{pressed.length > 0 ? `Pressed: ${pressed.map(buttonName).join(" + ")}` : "Press any mouse button here"}
					</p>
					<p className="max-w-md text-xs text-(--color-text-secondary)">
						{scrollLocked
							? "The wheel is locked to the pad. Move the pointer out to scroll the page again."
							: "Click once first, or the wheel will also scroll the page."}
					</p>
				</div>

				<dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
					{TILE_ORDER.map((button) => {
						const isDown = pressed.includes(button);
						const count = countOf(button);
						const repeats = summary.find((s) => s.button === button)?.tooFast ?? 0;
						return (
							<Tile
								key={button}
								label={buttonName(button)}
								value={String(count)}
								note={isDown ? "Pressed now" : repeats > 0 ? `${repeats} too fast` : count > 0 ? "Detected" : "Not seen yet"}
								lit={isDown}
								done={count > 0 && repeats === 0}
								warn={repeats > 0}
							/>
						);
					})}
					<Tile label="Wheel up" value={String(wheel.counts.up)} note={wheel.counts.up > 0 ? "Detected" : "Not seen yet"} done={wheel.counts.up > 0} />
					<Tile label="Wheel down" value={String(wheel.counts.down)} note={wheel.counts.down > 0 ? "Detected" : "Not seen yet"} done={wheel.counts.down > 0} />
					<Tile
						label="Last wheel step"
						value={last ? `${last.delta > 0 ? "+" : "−"}${Math.round(Math.abs(last.delta) * 10) / 10} ${last.unit}` : "None yet"}
						note={last ? `Direction: ${last.direction}` : "Roll the wheel"}
					/>
				</dl>
				<p className="text-xs text-(--color-text-secondary) leading-relaxed">
					Wrong-way wheel steps: <strong className="text-(--color-text-primary)">{wheel.flips}</strong>. This counts a step in the opposite direction
					within {WHEEL_FLIP_MS} ms of the one before. It should stay at 0 while you roll one way.
					{wheel.counts.left + wheel.counts.right > 0 && ` Sideways steps: ${wheel.counts.left} left, ${wheel.counts.right} right.`}
					{extraButtons.length > 0 && ` Other buttons: ${extraButtons.map((b) => `${buttonName(b.button)} (${b.presses})`).join(", ")}.`}
				</p>
			</ToolPanel>

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<Timer className="h-4 w-4" aria-hidden="true" />}
							title="Double-click fault check"
							subtitle={`In the pad above, click one button ${ENOUGH_PRESSES} times at a normal pace, one click at a time.`}
						/>
						<ToolField
							label="Flag gaps under (ms)"
							type="number"
							inputMode="numeric"
							min={MIN_THRESHOLD_MS}
							max={MAX_THRESHOLD_MS}
							step="5"
							value={thresholdText}
							onChange={(event) => setThresholdText(event.target.value)}
							error={parsed.error ? `${parsed.error} Still using ${threshold} ms.` : undefined}
						/>
						<FaultVerdict summary={summary} threshold={threshold} />
						<PressLog presses={presses} threshold={threshold} />
						<p className="text-xs text-(--color-text-secondary) leading-relaxed">
							Why {DEFAULT_THRESHOLD_MS} ms: to make that gap yourself, one finger must let go and press again fast enough for 12.5 clicks a second. A
							worn switch does it by bouncing: one press closes the contact twice. Clicking with two fingers, or dragging a finger across the button,
							can also give short gaps, so click normally here.
						</p>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<HoldCheck key={`hold-${resetCount}`} />
					<MoveRate key={`rate-${resetCount}`} padRef={padRef} />
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

interface TileProps {
	label: string;
	value: string;
	note: string;
	lit?: boolean;
	done?: boolean;
	warn?: boolean;
}

function Tile({ label, value, note, lit = false, done = false, warn = false }: TileProps) {
	return (
		<div
			className={cn(
				"flex min-w-0 flex-col gap-0.5 border px-3 py-2",
				DS.radius.lg,
				lit ? "border-(--color-accent) bg-(--color-accent) text-(--color-on-accent)" : "border-(--color-border) bg-(--color-background-muted)",
			)}
		>
			<dt className={cn("text-xs", !lit && "text-(--color-text-secondary)")}>{label}</dt>
			<dd className="text-lg font-bold tabular-nums">{value}</dd>
			<dd className={cn("flex items-center gap-1 text-xs", !lit && "text-(--color-text-secondary)")}>
				{done && !lit && <CheckCircle2 className="h-3 w-3 shrink-0 text-(--color-text-success)" aria-hidden="true" />}
				{warn && !lit && <AlertTriangle className="h-3 w-3 shrink-0 text-(--color-text-error)" aria-hidden="true" />}
				{note}
			</dd>
		</div>
	);
}

function MouseDrawing({ pressed, wheelDirection, wheelTime }: { pressed: number[]; wheelDirection: string | null; wheelTime: number }) {
	const [recentWheel, setRecentWheel] = useState(false);
	useEffect(() => {
		if (!wheelTime) return;
		setRecentWheel(true);
		const timer = setTimeout(() => setRecentWheel(false), 250);
		return () => clearTimeout(timer);
	}, [wheelTime]);
	const fill = (button: number) => (pressed.includes(button) ? "fill-(--color-accent)" : "fill-(--color-background-card)");
	const line = "stroke-(--color-text-secondary) stroke-2";
	const arrow = (direction: string) =>
		recentWheel && wheelDirection === direction ? "fill-(--color-accent)" : "fill-(--color-text-secondary)";
	return (
		<svg viewBox="0 0 150 190" className="h-40 w-auto" aria-hidden="true">
			<path d="M28 78v44c0 32 21 56 50 56s50-24 50-56V78z" className={cn("fill-(--color-background-card)", line)} />
			<path d="M28 78V58c0-28 18-46 44-48v68z" className={cn(fill(0), line)} />
			<path d="M128 78V58c0-28-18-46-44-48v68z" className={cn(fill(2), line)} />
			<rect x="68" y="32" width="20" height="30" rx="10" className={cn(fill(1), line)} />
			<path d="M78 17l5 9H73z" className={arrow("up")} />
			<path d="M78 76l5-9H73z" className={arrow("down")} />
			<rect x="16" y="82" width="11" height="22" rx="4" className={cn(fill(4), line)} />
			<rect x="16" y="108" width="11" height="22" rx="4" className={cn(fill(3), line)} />
		</svg>
	);
}

function FaultVerdict({ summary, threshold }: { summary: ReturnType<typeof summarisePresses>; threshold: number }) {
	const faulty = summary.filter((s) => s.tooFast > 0);
	const most = summary.reduce((max, s) => Math.max(max, s.presses), 0);
	return (
		<div role="status" className="space-y-1 text-sm">
			{faulty.length > 0 ? (
				<p className="flex items-start gap-2">
					<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-error)" aria-hidden="true" />
					<span>
						<strong>
							{faulty.map((s) => `${buttonName(s.button)}: ${s.tooFast} of ${s.presses} presses came under ${threshold} ms`).join(". ")}.
						</strong>{" "}
						If you made one click each time, the mouse sent an extra one, and the switch is probably worn or dirty.
					</span>
				</p>
			) : most >= ENOUGH_PRESSES ? (
				<p className="flex items-start gap-2">
					<CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-success)" aria-hidden="true" />
					<span>
						No gap under {threshold} ms on{" "}
						{summary.filter((s) => s.presses >= ENOUGH_PRESSES).map((s) => `${buttonName(s.button)} (${s.presses} presses)`).join(", ")}. A fault that
						comes and goes can need more clicks to show.
					</span>
				</p>
			) : (
				<p className="text-(--color-text-secondary)">
					{most === 0 ? "No presses yet." : "No fast repeats so far."} Make {ENOUGH_PRESSES} presses with one button for a result.
				</p>
			)}
		</div>
	);
}

function PressLog({ presses, threshold }: { presses: ButtonPress[]; threshold: number }) {
	const rows = presses.slice(-LOG_ROWS).reverse();
	return (
		<table className="w-full text-sm">
			<caption className="pb-1 text-left text-xs text-(--color-text-secondary)">
				{presses.length > LOG_ROWS ? `Latest ${LOG_ROWS} of ${presses.length} presses, newest first` : "Presses, newest first"}
			</caption>
			<thead>
				<tr className="text-left text-(--color-text-secondary)">
					<th scope="col" className="py-1.5 pr-3 font-medium">Press</th>
					<th scope="col" className="py-1.5 pr-3 font-medium">Button</th>
					<th scope="col" className="py-1.5 pr-3 font-medium">Gap</th>
					<th scope="col" className="py-1.5 font-medium">Check</th>
				</tr>
			</thead>
			<tbody>
				{rows.length === 0 && (
					<tr className="border-t border-(--color-border)">
						<td colSpan={4} className="py-2 text-(--color-text-secondary)">
							The time since the last press of the same button will be listed here.
						</td>
					</tr>
				)}
				{rows.map((press) => {
					const bad = isTooFast(press.gapMs, threshold);
					return (
						<tr key={press.id} className={cn("border-t border-(--color-border)", bad && "font-semibold text-(--color-text-error)")}>
							<td className="py-1.5 pr-3 tabular-nums">{press.id}</td>
							<td className="py-1.5 pr-3">{buttonName(press.button)}</td>
							<td className="py-1.5 pr-3 tabular-nums">{press.gapMs === null ? "First press" : ms(press.gapMs)}</td>
							<td className="py-1.5">
								{bad ? (
									<span className="inline-flex items-center gap-1">
										<AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Too fast
									</span>
								) : press.gapMs === null ? (
									""
								) : (
									"OK"
								)}
							</td>
						</tr>
					);
				})}
			</tbody>
		</table>
	);
}

function HoldCheck() {
	const padRef = useRef<HTMLDivElement>(null);
	const holdRef = useRef<HoldState>(newHold());
	const [hold, setHold] = useState<HoldState>(holdRef.current);
	const [stopped, setStopped] = useState(false);
	const { note, isTouch } = useIsTouch();

	const apply = useCallback((next: HoldState) => {
		if (next === holdRef.current) return;
		holdRef.current = next;
		setHold(next);
	}, []);

	useEffect(() => {
		const pad = padRef.current;
		if (!pad) return;
		const onDown = (event: MouseEvent) => {
			if (isTouch()) return;
			event.preventDefault();
			setStopped(false);
			apply(holdDown(holdTick(holdRef.current, event.timeStamp), event.button, event.timeStamp));
		};
		const onUp = (event: MouseEvent) => apply(holdUp(holdTick(holdRef.current, event.timeStamp), event.button, event.timeStamp));
		const onContextMenu = (event: Event) => {
			if (!isTouch()) event.preventDefault();
		};
		const onBlur = () => {
			if (holdRef.current.phase !== "holding") return;
			setStopped(true);
			apply(newHold());
		};
		pad.addEventListener("pointerdown", note);
		pad.addEventListener("mousedown", onDown);
		pad.addEventListener("mouseup", block);
		pad.addEventListener("auxclick", block);
		pad.addEventListener("contextmenu", onContextMenu);
		window.addEventListener("mouseup", onUp);
		window.addEventListener("blur", onBlur);
		return () => {
			pad.removeEventListener("pointerdown", note);
			pad.removeEventListener("mousedown", onDown);
			pad.removeEventListener("mouseup", block);
			pad.removeEventListener("auxclick", block);
			pad.removeEventListener("contextmenu", onContextMenu);
			window.removeEventListener("mouseup", onUp);
			window.removeEventListener("blur", onBlur);
		};
	}, [apply, note, isTouch]);

	const holding = hold.phase === "holding";
	useEffect(() => {
		if (!holding) return;
		let frame = 0;
		const step = () => {
			apply(holdTick(holdRef.current, performance.now()));
			frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
		return () => cancelAnimationFrame(frame);
	}, [holding, apply]);

	const verdict = holdVerdict(hold);
	const name = hold.button === null ? "button" : `${buttonName(hold.button).toLowerCase()} button`;
	const held = `${(hold.heldMs / 1000).toFixed(1)} s`;
	return (
		<ToolPanel>
			<ToolSectionTitle
				icon={<Hand className="h-4 w-4" aria-hidden="true" />}
				title="Drag and hold check"
				subtitle={`Press in the box, keep holding and drag in circles for ${HOLD_SECONDS} seconds.`}
			/>
			<div
				ref={padRef}
				role="group"
				aria-label={`Drag and hold box. Hold a mouse button here for ${HOLD_SECONDS} seconds.`}
				className={cn(
					"relative flex h-32 cursor-grab select-none flex-col items-center justify-center overflow-hidden border-2 bg-(--color-background-muted) px-3 text-center active:cursor-grabbing",
					DS.radius.lg,
					holding ? "border-(--color-accent)" : "border-(--color-border-emphasized)",
				)}
			>
				<span
					aria-hidden="true"
					className="absolute inset-x-0 bottom-0 h-1.5 origin-left bg-(--color-accent)"
					style={{ transform: `scaleX(${hold.phase === "idle" ? 0 : hold.heldMs / HOLD_TARGET_MS})` }}
				/>
				<span className="text-2xl font-bold tabular-nums text-(--color-text-primary)">{hold.phase === "idle" ? "Hold here" : held}</span>
				<span className="text-xs text-(--color-text-secondary)">
					{holding ? `Holding the ${name}. Keep dragging.` : "Any mouse button works"}
				</span>
			</div>
			<p role="status" className="text-sm">
				{verdict === "held" ? (
					<span className="flex items-start gap-2">
						<CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-success)" aria-hidden="true" />
						<span>The {name} stayed down for {HOLD_SECONDS} seconds without letting go.</span>
					</span>
				) : verdict === "dropped" ? (
					<span className="flex items-start gap-2">
						<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-(--color-text-error)" aria-hidden="true" />
						<span>
							<strong>
								The {name} let go {hold.drops.length === 1 ? "once" : `${hold.drops.length} times`} and came straight back
							</strong>{" "}
							({hold.drops.slice(0, 5).map((d) => `at ${(d.atMs / 1000).toFixed(1)} s for ${ms(d.gapMs)}`).join(", ")}
							{hold.drops.length > 5 ? " and more" : ""}). If you kept it down, the switch is losing contact.
						</span>
					</span>
				) : verdict === "early" ? (
					<span>
						The {name} was released after {held}. If you did not lift your finger, it let go by itself. Repeat the check to see if it happens again.
					</span>
				) : stopped ? (
					<span>The page lost focus, so the check was stopped. Hold again to restart it.</span>
				) : (
					<span className="text-(--color-text-secondary)">
						A release that comes back within {HOLD_RETURN_MS} ms is reported as the button letting go by itself.
					</span>
				)}
			</p>
		</ToolPanel>
	);
}

function MoveRate({ padRef }: { padRef: React.RefObject<HTMLDivElement | null> }) {
	const [current, setCurrent] = useState<number | null>(null);
	const [highest, setHighest] = useState<number | null>(null);
	const [coalesced, setCoalesced] = useState<boolean | null>(null);

	useEffect(() => {
		const supported = typeof PointerEvent !== "undefined" && "getCoalescedEvents" in PointerEvent.prototype;
		setCoalesced(supported);
		const pad = padRef.current;
		if (!pad) return;
		let times: number[] = [];
		let timer: ReturnType<typeof setInterval> | null = null;
		const stop = () => {
			if (timer) clearInterval(timer);
			timer = null;
		};
		const measure = () => {
			if (times.length === 0 || performance.now() - times[times.length - 1] > 400) {
				times = [];
				setCurrent(null);
				stop();
				return;
			}
			const rate = movementEventRate(times);
			if (rate === null) return;
			setCurrent(rate);
			setHighest((h) => (h === null || rate > h ? rate : h));
		};
		const onMove = (event: PointerEvent) => {
			if (event.pointerType !== "mouse") return;
			const batch = supported ? event.getCoalescedEvents() : [];
			// Some browsers return an empty list for a move that was not grouped.
			if (batch.length === 0) times.push(event.timeStamp);
			else for (const item of batch) times.push(item.timeStamp);
			const cutoff = event.timeStamp - 1500;
			if (times.length > 500 && times[0] < cutoff) times = times.filter((t) => t >= cutoff);
			timer ??= setInterval(measure, 200);
		};
		pad.addEventListener("pointermove", onMove);
		return () => {
			pad.removeEventListener("pointermove", onMove);
			stop();
		};
	}, [padRef]);

	return (
		<ToolPanel>
			<ToolSectionTitle
				icon={<Activity className="h-4 w-4" aria-hidden="true" />}
				title="Browser event rate"
				subtitle="Move the mouse in fast circles inside the button pad."
			/>
			<dl className={cn(DS.kpiBar.container, "sm:grid-cols-2")}>
				<div className={DS.kpiBar.item}>
					<dt className={DS.kpiBar.label}>Now</dt>
					<dd className={cn(DS.kpiBar.value, "tabular-nums")}>{current === null ? "Not moving" : `${Math.round(current)} per s`}</dd>
				</div>
				<div className={DS.kpiBar.item}>
					<dt className={DS.kpiBar.label}>Highest</dt>
					<dd className={cn(DS.kpiBar.value, "tabular-nums")}>{highest === null ? "None yet" : `${Math.round(highest)} per s`}</dd>
				</div>
			</dl>
			<p className="text-xs text-(--color-text-secondary) leading-relaxed">
				This is how many position updates the browser hands to the page, not a direct reading of the mouse polling rate. The real polling rate can be
				higher.{" "}
				{coalesced === false
					? "This browser gives the page only one update per screen frame, so the number follows your screen and not your mouse."
					: "Updates that the browser grouped into one frame are counted one by one."}
			</p>
		</ToolPanel>
	);
}
