"use client";

import { type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { AlertTriangle, ChevronLeft, ChevronRight, Maximize, Monitor, Search, X, Zap } from "lucide-react";
import { ToolShell, ToolPanel, ToolSectionTitle, DS } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { diagnosePixel, LIGHT_NAMES, type Light } from "@/lib/device/dead-pixel-diagnosis";
import { clampPatch, clockText, fillNoise, FLASH_MINUTES, FLASH_SIZES, patchKeyMove, type Point } from "@/lib/device/dead-pixel-flasher";
import {
	actionForKey,
	COLOR_SCREENS,
	cssColor,
	drawPattern,
	PATTERN_SCREENS,
	type PatternKind,
	stepScreen,
	TEST_SCREENS,
	type TestScreen,
} from "@/lib/device/dead-pixel-screens";
import { holdWakeLock } from "@/lib/device/dead-pixel-wake-lock";

const HINT_MS = 4000;

/** CSS colours for the light values used by the diagnosis, in the same order. */
const LIGHT_CSS = ["#000", "#f00", "#0f0", "#ff0", "#00f", "#f0f", "#0ff", "#fff"];
const HIDDEN_ON_BLACK = 0;
const HIDDEN_ON_WHITE = 7;

/* Safari on iPad before 16.4 has only the prefixed Fullscreen API; Safari on iPhone has none. */
type PrefixedElement = HTMLElement & { webkitRequestFullscreen?: () => void };
type PrefixedDocument = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };

function fullscreenElement(): Element | null {
	return document.fullscreenElement ?? (document as PrefixedDocument).webkitFullscreenElement ?? null;
}

async function enterFullscreen(element: PrefixedElement): Promise<boolean> {
	try {
		if (element.requestFullscreen) await element.requestFullscreen({ navigationUI: "hide" });
		else if (element.webkitRequestFullscreen) element.webkitRequestFullscreen();
		else return false;
		return true;
	} catch {
		return false;
	}
}

function leaveFullscreen() {
	if (!fullscreenElement()) return;
	if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
	else (document as PrefixedDocument).webkitExitFullscreen?.();
}

interface StageProps {
	ref: RefObject<HTMLDivElement>;
	label: string;
	background: string;
	className?: string;
	onClick?: () => void;
	onMouseMove?: (event: ReactMouseEvent) => void;
	onExit: () => void;
	onWakeLock: (held: boolean) => void;
	children: ReactNode;
}

/** Covers the window with one colour; the caller also puts it in full screen where that exists. */
function Stage({ ref, label, background, className, onClick, onMouseMove, onExit, onWakeLock, children }: StageProps) {
	const exit = useRef(onExit);
	exit.current = onExit;

	useEffect(() => {
		let entered = false;
		const onChange = () => {
			if (fullscreenElement() === ref.current) entered = true;
			else if (entered) exit.current();
		};
		document.addEventListener("fullscreenchange", onChange);
		document.addEventListener("webkitfullscreenchange", onChange);
		const root = document.documentElement;
		const { overflow } = root.style;
		root.style.overflow = "hidden";
		return () => {
			document.removeEventListener("fullscreenchange", onChange);
			document.removeEventListener("webkitfullscreenchange", onChange);
			root.style.overflow = overflow;
			leaveFullscreen();
		};
	}, [ref]);

	useEffect(() => {
		const wakeLock = navigator.wakeLock;
		return holdWakeLock({ document, request: wakeLock && (() => wakeLock.request("screen")) }, onWakeLock);
	}, [onWakeLock]);

	return createPortal(
		// Keyboard control is on the window, so it works wherever the focus is.
		<div
			ref={ref}
			role="dialog"
			aria-modal="true"
			aria-label={label}
			tabIndex={-1}
			onClick={onClick}
			onMouseMove={onMouseMove}
			style={{ background }}
			className={cn("fixed inset-x-0 top-0 z-[2147483000] h-lvh touch-none overflow-hidden outline-none select-none", className)}
		>
			{children}
		</div>,
		document.body,
	);
}

/** Tab moves between the buttons on the stage and never to the page behind it. */
function keepFocusInside(stage: HTMLElement, event: KeyboardEvent) {
	const buttons = Array.from(stage.querySelectorAll<HTMLElement>("button"));
	const at = buttons.indexOf(document.activeElement as HTMLElement);
	const next = event.shiftKey ? (at <= 0 ? buttons.length - 1 : at - 1) : (at + 1) % buttons.length;
	event.preventDefault();
	buttons[next]?.focus();
}

interface PatternCanvasProps {
	kind: PatternKind;
	onSize: (width: number, height: number) => void;
}

/** A canvas whose pixels are the device's own pixels, whatever the zoom or display scaling. */
function PatternCanvas({ kind, onSize }: PatternCanvasProps) {
	const canvas = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		const el = canvas.current;
		const observer = new ResizeObserver(([entry]) => {
			const exact = entry.devicePixelContentBoxSize?.[0];
			const width = Math.round(entry.contentRect.width * window.devicePixelRatio);
			const height = Math.round(entry.contentRect.height * window.devicePixelRatio);
			// The browser's own figure settles rounding at fractional scaling. Emulated
			// devices report it in CSS pixels, so a large difference is not rounding.
			el.width = exact && Math.abs(exact.inlineSize - width) <= 2 ? exact.inlineSize : width;
			el.height = exact && Math.abs(exact.blockSize - height) <= 2 ? exact.blockSize : height;
			drawPattern(el.getContext("2d", { alpha: false }), kind, el.width, el.height);
			onSize(el.width, el.height);
		});
		try {
			observer.observe(el, { box: "device-pixel-content-box" });
		} catch {
			observer.observe(el);
		}
		return () => observer.disconnect();
	}, [kind, onSize]);
	return <canvas ref={canvas} aria-hidden="true" data-pattern={kind} className="absolute inset-0 h-full w-full [image-rendering:pixelated]" />;
}

const HINT_CARD = cn(DS.panel.card, "text-(--color-text-primary)");

interface TestStageProps {
	stage: RefObject<HTMLDivElement>;
	index: number;
	fillsWindow: boolean;
	onGo: (index: number) => void;
	onExit: () => void;
}

function TestStage({ stage, index, fillsWindow, onGo, onExit }: TestStageProps) {
	const screen = TEST_SCREENS[index];
	const [hintVisible, setHintVisible] = useState(true);
	const [size, setSize] = useState<string | null>(null);
	const hintOff = useRef(false);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const hint = useRef<HTMLDivElement>(null);
	const ignoreWakeLock = useCallback(() => {}, []);
	const reportSize = useCallback((width: number, height: number) => setSize(`${width} × ${height}`), []);

	const showHint = useCallback(() => {
		clearTimeout(timer.current);
		if (hintOff.current) return;
		setHintVisible(true);
		const hideLater = () => {
			timer.current = setTimeout(() => {
				// Stay up while someone is on its buttons with the keyboard.
				if (hint.current?.querySelector(":focus-visible")) hideLater();
				else setHintVisible(false);
			}, HINT_MS);
		};
		hideLater();
	}, []);

	useEffect(() => {
		showHint();
		return () => clearTimeout(timer.current);
	}, [index, showHint]);

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Tab") {
				hintOff.current = false;
				flushSync(() => showHint());
				keepFocusInside(stage.current, e);
				return;
			}
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			const onButton = document.activeElement instanceof HTMLButtonElement;
			if (onButton && (e.key === " " || e.key === "Enter")) return;
			const action = actionForKey(e.key);
			if (!action) return;
			e.preventDefault();
			stage.current.focus();
			if (action.type === "exit") onExit();
			else if (action.type === "step") onGo(stepScreen(index, action.by));
			else if (action.type === "go") onGo(action.index);
			else {
				hintOff.current = hintVisible;
				if (hintVisible) setHintVisible(false);
				else showHint();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [stage, index, hintVisible, onGo, onExit, showHint]);

	return (
		<Stage
			ref={stage}
			label="Dead pixel test"
			background={cssColor(screen.color)}
			className={hintVisible ? undefined : "cursor-none"}
			onClick={() => onGo(stepScreen(index, 1))}
			onMouseMove={(e) => {
				if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) showHint();
			}}
			onExit={onExit}
			onWakeLock={ignoreWakeLock}
		>
			{screen.pattern && <PatternCanvas kind={screen.pattern} onSize={reportSize} />}
			<div
				ref={hint}
				data-hint={hintVisible ? "visible" : "hidden"}
				onClick={(e) => e.stopPropagation()}
				className={cn(
					HINT_CARD,
					"absolute left-1/2 w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 cursor-default space-y-2 p-3 text-sm",
					"bottom-[calc(100lvh-100dvh+1rem+env(safe-area-inset-bottom))]",
					// Fades out only: it must be focusable the moment it comes back.
					!hintVisible && "invisible opacity-0 transition-[opacity,visibility] duration-700 motion-reduce:transition-none",
				)}
			>
				<p aria-live="polite">
					<span className="font-semibold">
						{screen.name} ({index + 1} of {TEST_SCREENS.length}).
					</span>{" "}
					{screen.lookFor}
					{screen.pattern && size && ` Drawn at ${size} device pixels.`}
				</p>
				<div className="flex items-center gap-2">
					<Button type="button" size="icon" variant="outline" aria-label="Previous screen" onClick={() => onGo(stepScreen(index, -1))}>
						<ChevronLeft className="h-4 w-4" aria-hidden="true" />
					</Button>
					<Button type="button" size="icon" variant="outline" aria-label="Next screen" onClick={() => onGo(stepScreen(index, 1))}>
						<ChevronRight className="h-4 w-4" aria-hidden="true" />
					</Button>
					<Button type="button" variant="outline" className="ml-auto" onClick={onExit}>
						<X className="h-4 w-4" aria-hidden="true" />
						Exit
					</Button>
				</div>
				<p className="text-xs text-(--color-text-secondary)">
					<span className="pointer-coarse:hidden">Click, space or arrow keys change the screen, H hides this box, Esc leaves. </span>
					<span className="hidden pointer-coarse:inline">Tap to change the screen. This box fades out and comes back with each tap. </span>
					{fillsWindow && (
						<>
							This browser has no full screen for web pages, so the colour fills the window.
							<span className="hidden pointer-coarse:inline"> Turn the phone sideways as well, to check the strips under the browser bars.</span>
							<span className="pointer-coarse:hidden"> Use the browser's own full-screen command (F11 on Windows and Linux) to cover the rest.</span>
						</>
					)}
				</p>
			</div>
		</Stage>
	);
}

interface FlashStageProps {
	stage: RefObject<HTMLDivElement>;
	size: number;
	minutes: number;
	onExit: (finished: boolean) => void;
}

function FlashStage({ stage, size, minutes, onExit }: FlashStageProps) {
	const [at, setAt] = useState<Point>(() => ({ x: (window.innerWidth - size) / 2, y: (window.innerHeight - size) / 2 }));
	const [secondsLeft, setSecondsLeft] = useState(minutes * 60);
	const [awake, setAwake] = useState(false);
	const canvas = useRef<HTMLCanvasElement>(null);
	const grab = useRef<Point | null>(null);

	const move = useCallback(
		(to: (from: Point) => Point) => setAt((from) => clampPatch(to(from), size, stage.current.clientWidth, stage.current.clientHeight)),
		[size, stage],
	);

	useEffect(() => {
		const el = canvas.current;
		const pixels = Math.round(size * window.devicePixelRatio);
		el.width = pixels;
		el.height = pixels;
		const ctx = el.getContext("2d", { alpha: false });
		const image = ctx.createImageData(pixels, pixels);
		let seed = crypto.getRandomValues(new Int32Array(1))[0];
		let frame = requestAnimationFrame(function draw() {
			seed = fillNoise(image.data, seed);
			ctx.putImageData(image, 0, 0);
			frame = requestAnimationFrame(draw);
		});
		return () => cancelAnimationFrame(frame);
	}, [size]);

	// Only time on screen counts: nothing flashes while the page is hidden.
	useEffect(() => {
		const id = setInterval(() => {
			if (document.visibilityState === "visible") setSecondsLeft((s) => s - 1);
		}, 1000);
		return () => clearInterval(id);
	}, []);
	useEffect(() => {
		if (secondsLeft <= 0) onExit(true);
	}, [secondsLeft, onExit]);

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Tab") return keepFocusInside(stage.current, e);
			if (e.key === "Escape") return onExit(false);
			const by = patchKeyMove(e.key, e.shiftKey);
			if (!by) return;
			e.preventDefault();
			move((from) => ({ x: from.x + by.x, y: from.y + by.y }));
		};
		const onResize = () => move((from) => from);
		window.addEventListener("keydown", onKey);
		window.addEventListener("resize", onResize);
		return () => {
			window.removeEventListener("keydown", onKey);
			window.removeEventListener("resize", onResize);
		};
	}, [stage, move, onExit]);

	const onPointerDown = (e: ReactPointerEvent) => {
		e.currentTarget.setPointerCapture(e.pointerId);
		grab.current = { x: e.clientX - at.x, y: e.clientY - at.y };
	};
	const onPointerMove = (e: ReactPointerEvent) => {
		const offset = grab.current;
		if (offset) move(() => ({ x: e.clientX - offset.x, y: e.clientY - offset.y }));
	};
	const drop = () => {
		grab.current = null;
	};
	const patchIsLow = at.y + size / 2 > window.innerHeight / 2;

	return (
		<Stage ref={stage} label="Stuck pixel flasher" background="#000" onExit={() => onExit(false)} onWakeLock={setAwake}>
			<canvas
				ref={canvas}
				aria-hidden="true"
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={drop}
				onPointerCancel={drop}
				className="absolute top-0 left-0 cursor-move [image-rendering:pixelated]"
				style={{ width: size, height: size, transform: `translate(${Math.round(at.x)}px, ${Math.round(at.y)}px)` }}
			/>
			<div
				className={cn(
					HINT_CARD,
					"absolute left-1/2 flex w-[min(30rem,calc(100vw-2rem))] -translate-x-1/2 flex-wrap items-center gap-3 p-3 text-sm",
					patchIsLow ? "top-[calc(1rem+env(safe-area-inset-top))]" : "bottom-[calc(100lvh-100dvh+1rem+env(safe-area-inset-bottom))]",
				)}
			>
				<p className="min-w-0 flex-1 basis-48">
					Put the square over the stuck pixel: drag it, or use the arrow keys (Shift for 1 px steps). Then look away.
					{!awake && " This browser may let the screen sleep, so turn off auto-lock."}
				</p>
				<span role="timer" className="font-mono">
					{clockText(secondsLeft)}
				</span>
				<Button type="button" onClick={() => onExit(false)}>
					<X className="h-4 w-4" aria-hidden="true" />
					Stop
				</Button>
			</div>
		</Stage>
	);
}

function ScreenButton({ screen, onClick }: { screen: TestScreen; onClick: () => void }) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={cn(
				"flex min-h-11 items-center gap-2 border border-(--color-border-emphasized) px-2.5 py-2 text-left text-sm hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)",
				DS.radius.lg,
			)}
		>
			<span aria-hidden="true" className={cn("h-6 w-6 shrink-0 border border-(--color-border-emphasized)", DS.radius.full)} style={{ background: SWATCH[screen.pattern] ?? cssColor(screen.color) }} />
			{screen.name}
		</button>
	);
}

const SWATCH: Partial<Record<PatternKind, string>> = {
	checkerboard: "repeating-conic-gradient(#fff 0 25%, #000 0 50%) 0 0 / 8px 8px",
	"checkerboard-inverted": "repeating-conic-gradient(#000 0 25%, #fff 0 50%) 0 0 / 8px 8px",
	grid: "repeating-linear-gradient(#fff 0 1px, transparent 0 7px), repeating-linear-gradient(90deg, #fff 0 1px, #000 0 7px)",
	gradient: "linear-gradient(90deg, #000, #fff)",
};

interface LookSelectProps {
	id: string;
	label: string;
	value: Light;
	hidden: Light;
	onChange: (value: Light) => void;
}

function LookSelect({ id, label, value, hidden, onChange }: LookSelectProps) {
	return (
		<div className={DS.field.wrapper}>
			<Label htmlFor={id}>{label}</Label>
			<Select value={String(value)} onValueChange={(v) => onChange(Number(v))}>
				<SelectTrigger id={id} aria-label={label} className="w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value={String(hidden)}>I cannot see it</SelectItem>
					{LIGHT_NAMES.map((name, light) => light !== hidden && (
						<SelectItem key={name} value={String(light)}>
							{name}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	);
}

function DiagnosisPanel() {
	const [onBlack, setOnBlack] = useState<Light>(1);
	const [onWhite, setOnWhite] = useState<Light>(HIDDEN_ON_WHITE);
	const result = diagnosePixel(onBlack, onWhite);
	return (
		<ToolPanel>
			<ToolSectionTitle
				icon={<Search className="h-4 w-4" aria-hidden="true" />}
				title="Dead, stuck or hot?"
				description="Found a dot? Look at it on the black screen and on the white screen, then pick what you saw."
			/>
			<div className="grid gap-4 sm:grid-cols-2">
				<LookSelect id="dot-on-black" label="On the black screen the dot is" value={onBlack} hidden={HIDDEN_ON_BLACK} onChange={setOnBlack} />
				<LookSelect id="dot-on-white" label="On the white screen the dot is" value={onWhite} hidden={HIDDEN_ON_WHITE} onChange={setOnWhite} />
			</div>
			<div aria-live="polite" className="space-y-1">
				<p className="font-semibold">{result.title}</p>
				<p className="text-sm text-(--color-text-secondary)">{result.explanation}</p>
			</div>
			{result.appearance.length > 0 && (
				<div className="space-y-2">
					<p className="text-sm">To confirm it, this is how the dot should look on each screen:</p>
					<ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
						{result.appearance.map(({ screen, screenLight, dot }) => (
							<li key={screen} className="flex items-center gap-2 text-xs">
								<span
									aria-hidden="true"
									className={cn("flex h-9 w-9 shrink-0 items-center justify-center border border-(--color-border-emphasized)", DS.radius.lg)}
									style={{ background: LIGHT_CSS[screenLight] }}
								>
									<span className="h-2 w-2" style={{ background: LIGHT_CSS[dot] }} />
								</span>
								<span>
									<span className="block font-medium">{screen}</span>
									<span className="text-(--color-text-secondary)">{dot === screenLight ? "hidden" : `${LIGHT_NAMES[dot].toLowerCase()} dot`}</span>
								</span>
							</li>
						))}
					</ul>
				</div>
			)}
			<dl className={cn("grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2", DS.panel.divider)}>
				{[
					["Dead pixel", "Gets no light at all. Black on every colour, easiest to see on white."],
					["Stuck pixel", "One or two of its red, green and blue parts never switch off. A coloured dot, easiest to see on black."],
					["Hot pixel", "All three parts stay on. A white dot on every colour, easiest to see on black. Monitor makers say “bright pixel”."],
					["Dust or a scratch", "Sits on top of the glass, so it can shift against the picture when you move your head. Dust comes off with a soft dry cloth."],
				].map(([term, text]) => (
					<div key={term}>
						<dt className="font-medium">{term}</dt>
						<dd className="text-(--color-text-secondary)">{text}</dd>
					</div>
				))}
			</dl>
		</ToolPanel>
	);
}

type Session = { mode: "test"; index: number } | { mode: "flash" };

export default function DeadPixelTest() {
	const [session, setSession] = useState<Session | null>(null);
	const [fillsWindow, setFillsWindow] = useState(false);
	const [accepted, setAccepted] = useState(false);
	const [patchSize, setPatchSize] = useState("100");
	const [minutes, setMinutes] = useState("20");
	const [flashNote, setFlashNote] = useState("");
	const stage = useRef<HTMLDivElement>(null);
	const opener = useRef<HTMLElement | null>(null);

	const start = (next: Session) => {
		opener.current = document.activeElement as HTMLElement | null;
		setFlashNote("");
		// The stage must exist before full screen is requested, and the request
		// must happen inside this click.
		flushSync(() => {
			setFillsWindow(false);
			setSession(next);
		});
		stage.current.focus();
		void enterFullscreen(stage.current).then((ok) => setFillsWindow(!ok));
	};
	const stop = useCallback(() => {
		setSession(null);
		const returnFocus = () => opener.current?.focus({ preventScroll: true });
		// Chromium refuses focus outside the full-screen element until it has closed.
		if (fullscreenElement()) document.addEventListener("fullscreenchange", returnFocus, { once: true });
		else returnFocus();
	}, []);
	const go = useCallback((index: number) => setSession({ mode: "test", index }), []);
	const stopFlash = useCallback(
		(finished: boolean) => {
			setFlashNote(finished ? "The time is up. Check the pixel again on the black and white screens." : "Stopped. Check the pixel again on the black and white screens.");
			stop();
		},
		[stop],
	);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle
					icon={<Monitor className="h-4 w-4" aria-hidden="true" />}
					title="Full-screen test"
					description="Wipe the screen, set the brightness high, then look at each colour from close up, corners included."
				/>
				<Button type="button" size="lg" className="w-full sm:w-auto" onClick={() => start({ mode: "test", index: 0 })}>
					<Maximize className="h-4 w-4" aria-hidden="true" />
					Start the test
				</Button>
				<div className="space-y-2">
					<p className="text-sm">Or open one colour straight away:</p>
					<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
						{COLOR_SCREENS.map((screen, i) => (
							<ScreenButton key={screen.id} screen={screen} onClick={() => start({ mode: "test", index: i })} />
						))}
					</div>
				</div>
				<div className="space-y-2">
					<p className="text-sm">Patterns for sharpness, banding and uneven light:</p>
					<div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:grid-cols-3">
						{PATTERN_SCREENS.map((screen, i) => (
							<ScreenButton key={screen.id} screen={screen} onClick={() => start({ mode: "test", index: COLOR_SCREENS.length + i })} />
						))}
					</div>
				</div>
				<p className="text-xs text-(--color-text-secondary)">
					Change screens with a click, a tap, the arrow keys or space; keys 1 to 9 pick a colour. The box with the name fades after 4 seconds. Leave with Esc or the Exit button.
				</p>
			</ToolPanel>

			<DiagnosisPanel />

			<ToolPanel>
				<ToolSectionTitle
					icon={<Zap className="h-4 w-4" aria-hidden="true" />}
					title="Stuck pixel flasher"
					description="Flashes random colours in a small square that you place over one stuck pixel. Some stuck pixels recover, many do not, and there is no guarantee. It is not meant for dead (black) pixels."
				/>
				<div className="space-y-3 rounded-(--radius-container) border-2 border-(--color-error) p-4 text-sm">
					<p className="flex items-center gap-2 font-semibold">
						<AlertTriangle className="h-4 w-4 shrink-0 text-(--color-error)" aria-hidden="true" />
						Seizure warning: this flashes fast
					</p>
					<p>
						Flashing light can cause a seizure in people with photosensitive epilepsy, and some people do not know they are sensitive until it happens. Do not use this if you or anyone who can see the screen has had a seizure or is sensitive to flashing light. Do not look at the square while it runs. Stop at once if you feel dizzy or unwell.
					</p>
					<p className="hidden font-medium motion-reduce:block">Your device is set to reduce motion. This square cannot be shown without flashing.</p>
					<div className="flex items-start gap-3">
						<Checkbox id="flash-accept" checked={accepted} onCheckedChange={setAccepted} />
						<Label htmlFor="flash-accept" className="leading-snug">
							I have read the warning, and nobody who can see this screen is sensitive to flashing light.
						</Label>
					</div>
				</div>
				<div className="grid gap-4 sm:grid-cols-2">
					<div className={DS.field.wrapper}>
						<Label htmlFor="flash-size">Square size</Label>
						<Select value={patchSize} onValueChange={setPatchSize}>
							<SelectTrigger id="flash-size" aria-label="Square size" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{FLASH_SIZES.map((size) => (
									<SelectItem key={size} value={String(size)}>
										{size} × {size} px
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className={DS.field.wrapper}>
						<Label htmlFor="flash-minutes">Stop after</Label>
						<Select value={minutes} onValueChange={setMinutes}>
							<SelectTrigger id="flash-minutes" aria-label="Stop after" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{FLASH_MINUTES.map((m) => (
									<SelectItem key={m} value={String(m)}>
										{m} minutes
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</div>
				<Button type="button" variant="outline" disabled={!accepted} onClick={() => start({ mode: "flash" })}>
					<Zap className="h-4 w-4" aria-hidden="true" />
					Start flashing
				</Button>
				<p role="status" className="text-sm text-(--color-text-secondary)">
					{flashNote || (accepted ? "Stop button, Esc or the time limit ends it." : "Tick the box in the warning to turn this on.")}
				</p>
			</ToolPanel>

			{session?.mode === "test" && <TestStage stage={stage} index={session.index} fillsWindow={fillsWindow} onGo={go} onExit={stop} />}
			{session?.mode === "flash" && <FlashStage stage={stage} size={Number(patchSize)} minutes={Number(minutes)} onExit={stopFlash} />}
		</ToolShell>
	);
}
