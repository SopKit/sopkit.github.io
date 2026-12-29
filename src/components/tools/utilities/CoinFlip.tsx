"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Coins, Copy, History, RotateCcw } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolField,
	ToolModeTabs,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
	addFlips,
	EMPTY_STATS,
	flipCoins,
	HISTORY_LIMIT,
	historyText,
	MAX_COINS,
	MAX_LABEL,
	parseCoinCount,
	percent,
	resolveLabels,
	seriesStatus,
	type BestOf,
	type FlipStats,
	type Side,
} from "@/lib/random/coin-flip";
import { typicalRange } from "@/lib/random/coin-probability";

type Mode = "flip" | "series";

interface Session {
	stats: FlipStats;
	history: Side[];
	/** The coins of the most recent press. */
	last: Side[];
	/** Flips in the current best-of series. */
	series: Side[];
}

const EMPTY_SESSION: Session = { stats: EMPTY_STATS, history: [], last: [], series: [] };
const FLIP_MS = 700;
const QUICK_COUNTS = [1, 10, 100, 1000];
const BEST_OF: BestOf[] = [3, 5, 7];
const HISTORY_SHOWN = 100;
const nf = new Intl.NumberFormat("en-US");

const SIDE_FILL = ["bg-(--cat-yellow)", "bg-(--cat-cyan)"] as const;

/** One-letter marks for the two sides, or A/B when both names start alike. */
function marksFor(a: string, b: string): [string, string] {
	const first = (s: string) => (Array.from(s)[0] ?? "").toLocaleUpperCase();
	return first(a) !== first(b) ? [first(a), first(b)] : ["A", "B"];
}

function Token({ side, marks }: { side: Side; marks: [string, string] }) {
	return (
		<span
			className={cn(
				"inline-flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-bold leading-none text-(--color-on-light)",
				SIDE_FILL[side],
				side === 0 ? "border-(--color-on-light)" : "border-dashed border-(--color-on-light)",
			)}
		>
			{marks[side]}
		</span>
	);
}

function CoinFace({ side, name, upright = false }: { side: Side; name: string; upright?: boolean }) {
	return (
		<span
			className={cn(
				"absolute inset-0 flex items-center justify-center rounded-full border-4 border-double border-(--color-on-light) p-3 text-center font-bold leading-tight text-(--color-on-light) [backface-visibility:hidden] [overflow-wrap:anywhere]",
				SIDE_FILL[side],
				name.length <= 6 ? "text-2xl" : name.length <= 11 ? "text-lg" : "text-sm",
			)}
			style={{ transform: side === 1 && !upright ? "rotateX(180deg)" : undefined }}
		>
			{name}
		</span>
	);
}

export default function CoinFlip() {
	const [mode, setMode] = useState<Mode>("flip");
	const [countText, setCountText] = useState("1");
	const [bestOf, setBestOf] = useState<BestOf>(3);
	const [labelA, setLabelA] = useState("Heads");
	const [labelB, setLabelB] = useState("Tails");
	const [sound, setSound] = useState(false);
	const [session, setSession] = useState<Session>(EMPTY_SESSION);
	const [face, setFace] = useState<Side>(0);
	const [flipping, setFlipping] = useState(false);
	const [failure, setFailure] = useState<string | null>(null);
	const [copyNote, setCopyNote] = useState("");

	const sessionRef = useRef<Session>(EMPTY_SESSION);
	const coinRef = useRef<HTMLDivElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const pendingRef = useRef<{ animation: Animation; land: () => void } | null>(null);
	const audioRef = useRef<AudioContext | null>(null);

	const { labels, error: labelError } = resolveLabels(labelA, labelB);
	const names = [labels.a, labels.b];
	const marks = marksFor(labels.a, labels.b);
	const parsed = parseCoinCount(countText);
	const countError = mode === "flip" && "error" in parsed ? parsed.error : null;
	const count = mode === "flip" && "count" in parsed ? parsed.count : 1;
	const blocked = Boolean(labelError || countError);

	const { stats, history, last } = session;
	const series = seriesStatus(session.series, bestOf);
	const range = useMemo(() => typicalRange(stats.total), [stats.total]);

	const update = useCallback((next: Session) => {
		sessionRef.current = next;
		setSession(next);
	}, []);

	const playLanding = useCallback(() => {
		const ctx = audioRef.current;
		if (!ctx) return;
		// Two short decaying tones: a coin settling on a table.
		[2350, 3130].forEach((frequency, i) => {
			const start = ctx.currentTime + i * 0.05;
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "triangle";
			osc.frequency.value = frequency;
			gain.gain.setValueAtTime(0.0001, start);
			gain.gain.exponentialRampToValueAtTime(0.12, start + 0.005);
			gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
			osc.connect(gain).connect(ctx.destination);
			osc.start(start);
			osc.stop(start + 0.25);
		});
	}, []);

	const flip = useCallback(() => {
		if (blocked) return;
		// A press while the coin is in the air lands it at once, then flips again.
		if (pendingRef.current) {
			const { animation, land } = pendingRef.current;
			animation.onfinish = null;
			animation.cancel();
			land();
		}

		let flips: Side[];
		try {
			flips = flipCoins(count);
		} catch {
			setFailure("This browser does not offer a secure random source, so the coin cannot be flipped fairly. Update the browser and try again.");
			return;
		}
		setFailure(null);
		setCopyNote("");

		if (sound) {
			try {
				audioRef.current ??= new AudioContext();
				void audioRef.current.resume();
			} catch {
				// No audio output: the flip still works without sound.
			}
		}

		const land = () => {
			pendingRef.current = null;
			const now = sessionRef.current;
			const previousDone = seriesStatus(now.series, bestOf).winner !== null;
			update({
				stats: addFlips(now.stats, flips),
				history: [...now.history, ...flips].slice(-HISTORY_LIMIT),
				last: flips,
				series: mode === "series" ? [...(previousDone ? [] : now.series), ...flips] : now.series,
			});
			setFace(flips[flips.length - 1]);
			setFlipping(false);
			if (sound) playLanding();
		};

		const coin = coinRef.current;
		const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (flips.length > 1 || !coin || still || typeof coin.animate !== "function") {
			land();
			return;
		}
		const before = sessionRef.current.last;
		const from = before[before.length - 1] === 1 ? 180 : 0;
		const to = 1800 + (flips[0] === 1 ? 180 : 0);
		const animation = coin.animate(
			[
				{ transform: `translateY(0) rotateX(${from}deg)`, easing: "ease-out" },
				{ transform: `translateY(-28px) rotateX(${(from + to) / 2}deg)`, offset: 0.5, easing: "ease-in" },
				{ transform: `translateY(0) rotateX(${to}deg)` },
			],
			{ duration: FLIP_MS },
		);
		animation.onfinish = land;
		pendingRef.current = { animation, land };
		setFlipping(true);
	}, [blocked, bestOf, count, mode, playLanding, sound, update]);

	// Space or Enter flips from anywhere on the page while nothing else has
	// focus and the coin is on screen. Once it is scrolled away, Space scrolls.
	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key !== " " && event.key !== "Enter") return;
			if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
			const active = document.activeElement;
			if (active && active !== document.body) return;
			const box = stageRef.current?.getBoundingClientRect();
			if (!box) return;
			const middle = box.top + box.height / 2;
			if (middle < 0 || middle > window.innerHeight) return;
			event.preventDefault();
			flip();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [flip]);

	useEffect(
		() => () => {
			if (pendingRef.current) {
				pendingRef.current.animation.onfinish = null;
				pendingRef.current.animation.cancel();
				pendingRef.current = null;
			}
			void audioRef.current?.close();
			audioRef.current = null;
		},
		[],
	);

	const reset = () => {
		if (pendingRef.current) {
			pendingRef.current.animation.onfinish = null;
			pendingRef.current.animation.cancel();
			pendingRef.current = null;
			setFlipping(false);
		}
		update(EMPTY_SESSION);
		setFace(0);
		setCopyNote("");
	};

	const copyHistory = async () => {
		try {
			await navigator.clipboard.writeText(historyText(stats, history, labels));
			setCopyNote(`Copied ${nf.format(history.length)} ${history.length === 1 ? "flip" : "flips"}.`);
		} catch {
			setCopyNote("The browser blocked copying. Allow clipboard access for this site, then press Copy again.");
		}
	};

	const lastA = last.filter((s) => s === 0).length;
	const many = last.length > 1;
	const headline =
		last.length === 0 ? "Ready to flip" : many ? `${nf.format(lastA)} ${labels.a}, ${nf.format(last.length - lastA)} ${labels.b}` : names[last[0]];
	const seriesNote =
		mode === "series" && session.series.length > 0
			? series.winner !== null
				? `${names[series.winner]} wins the best of ${bestOf}, ${series.score[series.winner]} to ${series.score[series.winner === 0 ? 1 : 0]}.`
				: `${labels.a} ${series.score[0]}, ${labels.b} ${series.score[1]}. First to ${series.target}.`
			: "";
	const detail =
		last.length === 0
			? "No flips yet"
			: many
				? `${nf.format(last.length)} coins, ${percent(lastA, last.length)} ${labels.a}`
				: `Flip ${nf.format(stats.total)}`;

	const buttonText =
		mode === "series"
			? series.winner !== null
				? `Start another best of ${bestOf}`
				: "Flip coin"
			: count === 1
				? "Flip coin"
				: `Flip ${nf.format(count)} coins`;

	const shown = history.slice(-HISTORY_SHOWN);
	const shareA = stats.total === 0 ? 50 : (stats.counts[0] / stats.total) * 100;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="Coin flip mode"
				value={mode}
				onValueChange={(v) => setMode(v as Mode)}
				tabs={[
					{ value: "flip", label: "Flip coins" },
					{ value: "series", label: "Best of 3, 5 or 7" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<div ref={stageRef} className="flex flex-col items-center gap-4 pt-6">
							<div className="flex h-36 items-center justify-center gap-6" aria-hidden="true">
								{many &&
									!flipping &&
									([0, 1] as const).map((side) => (
										<div key={side} className="relative h-28 w-28">
											<CoinFace side={side} name={nf.format(side === 0 ? lastA : last.length - lastA)} upright />
										</div>
									))}
								{/* Kept mounted so a single flip after a batch can animate at once. */}
								<div className={cn("h-36 w-36 [perspective:700px]", many && !flipping && "hidden")}>
									<div
										ref={coinRef}
										data-testid="coin"
										className="relative h-full w-full [transform-style:preserve-3d]"
										style={{ transform: `rotateX(${face === 1 ? 180 : 0}deg)` }}
									>
										<CoinFace side={0} name={labels.a} />
										<CoinFace side={1} name={labels.b} />
									</div>
								</div>
							</div>
							<div role="status" aria-live="polite" className="min-h-20 w-full text-center">
								<p className="text-2xl font-bold tracking-tight [overflow-wrap:anywhere]">{flipping ? "Flipping…" : headline}</p>
								<p className="text-sm text-(--color-text-secondary)">{flipping ? "" : detail}</p>
								{!flipping && seriesNote && <p className="mt-1 text-sm font-semibold">{seriesNote}</p>}
							</div>
							<Button type="button" size="lg" className="min-h-14 w-full text-lg" onClick={flip} disabled={blocked}>
								{buttonText}
							</Button>
							<p className="hidden text-xs text-(--color-text-secondary) sm:block">Or press Space or Enter while the coin is on screen.</p>
						</div>
						{(countError || labelError || failure) && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{failure ?? countError ?? labelError}
							</p>
						)}

						{mode === "flip" ? (
							<div className={cn(DS.panel.divider, "space-y-3")}>
								<ToolField
									label="Coins at once"
									type="number"
									min="1"
									max={MAX_COINS}
									step="1"
									inputMode="numeric"
									value={countText}
									onChange={(e) => setCountText(e.target.value)}
									aria-invalid={countError ? true : undefined}
									hint="1 to 1,000. One coin is animated; larger numbers land at once."
								/>
								<div className="flex flex-wrap gap-2" role="group" aria-label="Quick coin counts">
									{QUICK_COUNTS.map((n) => (
										<Button key={n} type="button" size="sm" variant={count === n && !countError ? "default" : "outline"} aria-pressed={count === n && !countError} onClick={() => setCountText(String(n))}>
											{nf.format(n)}
										</Button>
									))}
								</div>
							</div>
						) : (
							<div className={cn(DS.panel.divider, "space-y-3")}>
								<div className="flex flex-wrap items-center gap-2" role="group" aria-label="Series length">
									{BEST_OF.map((n) => (
										<Button
											key={n}
											type="button"
											size="sm"
											variant={bestOf === n ? "default" : "outline"}
											aria-pressed={bestOf === n}
											onClick={() => {
												setBestOf(n);
												update({ ...sessionRef.current, series: [] });
											}}
										>
											Best of {n}
										</Button>
									))}
								</div>
								<div className="grid grid-cols-2 gap-3">
									{([0, 1] as const).map((side) => (
										<div key={side} className="rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-3 text-center">
											<p className="text-xs text-(--color-text-secondary) [overflow-wrap:anywhere]">{names[side]}</p>
											<p className="text-3xl font-bold">{series.score[side]}</p>
											<p className="text-xs text-(--color-text-secondary)">
												{series.winner === null ? `needs ${series.target - series.score[side]} more` : series.winner === side ? "Winner" : "Lost"}
											</p>
										</div>
									))}
								</div>
							</div>
						)}
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<Coins className="h-4 w-4" aria-hidden="true" />} title="Totals" />
						<div className="grid grid-cols-2 gap-2.5 rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-2.5">
							<div className={DS.kpiBar.item}>
								<span className={cn(DS.kpiBar.label, "[overflow-wrap:anywhere]")}>{labels.a}</span>
								<span className={DS.kpiBar.value}>
									{nf.format(stats.counts[0])} ({percent(stats.counts[0], stats.total)})
								</span>
							</div>
							<div className={DS.kpiBar.item}>
								<span className={cn(DS.kpiBar.label, "[overflow-wrap:anywhere]")}>{labels.b}</span>
								<span className={DS.kpiBar.value}>
									{nf.format(stats.counts[1])} ({percent(stats.counts[1], stats.total)})
								</span>
							</div>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>Total flips</span>
								<span className={DS.kpiBar.value}>{nf.format(stats.total)}</span>
							</div>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>Longest streak</span>
								<span className={DS.kpiBar.value}>{stats.longest ? `${stats.longest.length} ${names[stats.longest.side]}` : "None yet"}</span>
							</div>
						</div>
						<div aria-hidden="true" className="flex h-3 overflow-hidden rounded-full border border-(--color-on-light)">
							<div className="bg-(--cat-yellow)" style={{ width: `${shareA}%` }} />
							<div className="flex-1 border-l border-(--color-on-light) bg-(--cat-cyan)" />
						</div>
						<p className="text-xs leading-relaxed text-(--color-text-secondary)">
							{stats.total < 10
								? "After 10 flips this line shows the range a fair coin usually stays in."
								: `In ${nf.format(stats.total)} fair flips, ${labels.a} comes up ${nf.format(range.low)} to ${nf.format(range.high)} times in at least 95% of sessions.`}
						</p>
						<Button type="button" variant="outline" size="sm" onClick={reset} disabled={stats.total === 0 && !flipping}>
							<RotateCcw className="h-4 w-4" aria-hidden="true" />
							Reset totals
						</Button>
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle title="Sides and sound" />
						<div className="grid grid-cols-2 gap-3">
							<ToolField label="First side" maxLength={MAX_LABEL} value={labelA} placeholder="Heads" onChange={(e) => setLabelA(e.target.value)} />
							<ToolField label="Second side" maxLength={MAX_LABEL} value={labelB} placeholder="Tails" onChange={(e) => setLabelB(e.target.value)} />
						</div>
						<div className="flex items-center justify-between gap-3">
							<Label htmlFor="coin-sound">Landing sound</Label>
							<Switch id="coin-sound" checked={sound} onCheckedChange={setSound} />
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<ToolPanel>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<ToolSectionTitle
						icon={<History className="h-4 w-4" aria-hidden="true" />}
						title="History"
						subtitle={
							history.length === 0
								? "Every flip is listed here in order until you reset or close the page."
								: `${history.length > HISTORY_SHOWN ? `Latest ${HISTORY_SHOWN} flips, newest last.` : "All flips, newest last."} ${marks[0]} = ${labels.a}, ${marks[1]} = ${labels.b}.${stats.total > HISTORY_LIMIT ? ` Copy includes the latest ${nf.format(HISTORY_LIMIT)}.` : ""}`
						}
					/>
					<Button type="button" variant="outline" size="sm" onClick={copyHistory} disabled={history.length === 0}>
						{copyNote.startsWith("Copied") ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
						Copy history
					</Button>
				</div>
				{shown.length > 0 && (
					<div role="img" aria-label={`Latest flips: ${shown.slice(-10).map((s) => names[s]).join(", ")}`} className="flex flex-wrap gap-1">
						{shown.map((side, i) => (
							<Token key={history.length - shown.length + i} side={side} marks={marks} />
						))}
					</div>
				)}
				<p role="status" className="text-xs text-(--color-text-secondary)">
					{copyNote}
				</p>
			</ToolPanel>
		</ToolShell>
	);
}
