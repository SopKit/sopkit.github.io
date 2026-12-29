"use client";

import { Mic, MicOff, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DS, ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type NoteMatch, TUNINGS, detectPitch, matchNote, median, noteHz, noteName, pitchRange, tuningAdvice } from "@/lib/audio/tuner";
import { type MicProblem, detectPlatform, explainMicError, preflightProblem } from "@/lib/device/mic-errors";
import { cn } from "@/lib/utils";

interface Reading {
	hz: number;
	match: NoteMatch;
	/** False once the string has faded and the last reading is only being kept on screen. */
	live: boolean;
}

type Status = "idle" | "asking" | "listening";

const A4_MIN = 415;
const A4_MAX = 466;
const READ_EVERY_MS = 50;
const KEEP_MS = 400;

const parseA4 = (text: string) => {
	const value = Number(text);
	return text.trim() !== "" && value >= A4_MIN && value <= A4_MAX ? value : null;
};

const signed = (cents: number) => `${cents > 0 ? "+" : cents < 0 ? "-" : ""}${Math.abs(cents)}`;

export default function GuitarTunerTool() {
	const [status, setStatus] = useState<Status>("idle");
	const [problem, setProblem] = useState<MicProblem | null>(null);
	const [tuningId, setTuningId] = useState("standard");
	const [onlyString, setOnlyString] = useState(-1);
	const [a4Text, setA4Text] = useState("440");
	const [reading, setReading] = useState<Reading | null>(null);
	const [toneError, setToneError] = useState("");

	const tuning = TUNINGS.find((item) => item.id === tuningId) ?? TUNINGS[0];
	const a4 = parseA4(a4Text);
	const reference = a4 ?? 440;
	const settings = useRef({ tuning, onlyString, a4: reference });
	settings.current = { tuning, onlyString, a4: reference };

	const session = useRef(0);
	const streamRef = useRef<MediaStream | null>(null);
	const contextRef = useRef<AudioContext | null>(null);
	const frameRef = useRef(0);
	const toneRef = useRef<AudioContext | null>(null);

	const release = useCallback(() => {
		session.current++;
		cancelAnimationFrame(frameRef.current);
		for (const track of streamRef.current?.getTracks() ?? []) {
			track.onended = null;
			track.stop();
		}
		streamRef.current = null;
		void contextRef.current?.close();
		contextRef.current = null;
	}, []);

	useEffect(
		() => () => {
			release();
			void toneRef.current?.close();
			toneRef.current = null;
		},
		[release],
	);

	const stop = () => {
		release();
		setStatus("idle");
		setReading(null);
	};

	const fail = (name: string, message = "") => {
		release();
		setStatus("idle");
		setReading(null);
		const context = {
			secure: window.isSecureContext,
			supported: typeof navigator.mediaDevices?.getUserMedia === "function",
			framed: window.self !== window.top,
			platform: detectPlatform(navigator.userAgent),
			message,
		};
		setProblem(preflightProblem(context) ?? explainMicError(name, context));
	};

	const start = async () => {
		setProblem(null);
		if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) return fail("");
		release();
		const mine = session.current;
		setStatus("asking");
		try {
			// Call filters treat a held note as background noise and fade it out, so they are switched off.
			const stream = await navigator.mediaDevices.getUserMedia({
				audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
			});
			if (mine !== session.current) {
				for (const track of stream.getTracks()) track.stop();
				return;
			}
			streamRef.current = stream;
			for (const track of stream.getTracks()) track.onended = () => fail("NotReadableError");
			const context = new AudioContext();
			contextRef.current = context;
			await context.resume();
			const analyser = context.createAnalyser();
			context.createMediaStreamSource(stream).connect(analyser);
			setStatus("listening");
			listen(context, analyser);
		} catch (error) {
			if (mine !== session.current) return;
			fail((error as DOMException)?.name ?? "", (error as DOMException)?.message);
		}
	};

	const listen = (context: AudioContext, analyser: AnalyserNode) => {
		let recent: number[] = [];
		let lastRead = 0;
		let lastHeard = 0;
		let samples = new Float32Array(0);
		const loop = (now: number) => {
			frameRef.current = requestAnimationFrame(loop);
			if (now - lastRead < READ_EVERY_MS) return;
			lastRead = now;
			const current = settings.current;
			const range = pitchRange(current.tuning, current.a4);
			// Low bass notes need a longer look: about seven periods of a 41 Hz string.
			const size = range.minHz < 45 ? 8192 : 4096;
			if (samples.length !== size) {
				analyser.fftSize = size;
				samples = new Float32Array(size);
			}
			analyser.getFloatTimeDomainData(samples);
			const pitch = detectPitch(samples, context.sampleRate, range);
			if (!pitch) {
				if (now - lastHeard > KEEP_MS) {
					recent = [];
					setReading((shown) => (shown?.live ? { ...shown, live: false } : shown));
				}
				return;
			}
			lastHeard = now;
			// A jump of more than half a semitone is a new note, so the average starts again.
			if (recent.length && Math.abs(1200 * Math.log2(pitch.hz / median(recent))) > 50) recent = [];
			recent = [...recent, pitch.hz].slice(-5);
			const hz = median(recent);
			setReading({ hz, match: matchNote(hz, current.tuning, current.a4, current.onlyString), live: true });
		};
		frameRef.current = requestAnimationFrame(loop);
	};

	/** A soft plucked note through the speaker, for tuning by ear. */
	const playTone = async (hz: number) => {
		setToneError("");
		try {
			void toneRef.current?.close();
			const context = new AudioContext();
			toneRef.current = context;
			await context.resume();
			const out = context.createGain();
			const at = context.currentTime + 0.02;
			out.gain.setValueAtTime(0, at);
			out.gain.linearRampToValueAtTime(0.25, at + 0.01);
			out.gain.exponentialRampToValueAtTime(0.001, at + 3);
			out.connect(context.destination);
			for (const [harmonic, strength] of [[1, 1], [2, 0.5], [3, 0.3], [4, 0.15]]) {
				const voice = context.createOscillator();
				const gain = context.createGain();
				voice.frequency.value = hz * harmonic;
				gain.gain.value = strength / 2;
				voice.connect(gain).connect(out);
				voice.start(at);
				voice.stop(at + 3);
			}
		} catch {
			setToneError("This browser could not play a tone.");
		}
	};

	const listening = status === "listening";
	const shown = listening ? reading : null;
	const cents = shown ? Math.round(shown.match.cents) : 0;
	const advice = shown ? tuningAdvice(shown.match.cents) : null;
	const needle = 50 + Math.max(-50, Math.min(50, shown?.match.cents ?? 0));

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<ToolSectionTitle title="Tuner" />
							{listening ? (
								<Button type="button" variant="outline" onClick={stop}>
									<MicOff aria-hidden="true" className="h-4 w-4" />
									Stop tuner
								</Button>
							) : (
								<Button type="button" onClick={() => void start()} disabled={status === "asking"}>
									<Mic aria-hidden="true" className="h-4 w-4" />
									{status === "asking" ? "Waiting for permission" : problem ? "Try again" : "Start tuner"}
								</Button>
							)}
						</div>

						{problem && (
							<div role="alert" className="space-y-2 rounded-(--radius-container) border border-(--color-border-error) p-4 text-sm">
								<p className="font-semibold text-(--color-text-error)">{problem.title}</p>
								<p className="text-(--color-text-primary)">{problem.cause}</p>
								<ul className="list-disc space-y-1 pl-5 text-(--color-text-primary)">
									{problem.steps.map((step) => (
										<li key={step}>{step.replace("Start mic test", "Start tuner")}</li>
									))}
								</ul>
							</div>
						)}

						<div className={cn("text-center", shown && !shown.live && "opacity-60")}>
							<p data-testid="note" className="text-7xl font-bold leading-tight text-(--color-text-primary) sm:text-8xl">
								{shown ? noteName(shown.match.midi, tuning.flats) : "–"}
							</p>
							<p data-testid="reading" className="font-mono text-xs sm:text-sm text-(--color-text-secondary)">
								{shown
									? `${shown.hz.toFixed(1)} Hz, target ${shown.match.target.toFixed(1)} Hz, ${signed(cents)} cents`
									: listening
										? "Pluck one string"
										: "Press Start tuner, then pluck one string"}
							</p>
						</div>

						<div aria-hidden="true">
							<div className="relative h-10 rounded-(--radius-element) border border-(--color-border) bg-(--color-background-muted)">
								<div className="absolute inset-y-0 left-[45%] w-[10%] bg-(--color-background-green)" />
								<div className="absolute inset-y-0 left-1/2 w-px bg-(--color-text-primary)" />
								{shown && (
									<div
										className={cn(
											"absolute inset-y-1 w-1.5 -translate-x-1/2 rounded-(--radius-full) motion-safe:transition-[left] motion-safe:duration-75",
											advice?.state === "in-tune" ? "bg-(--color-text-success)" : "bg-(--color-text-error)",
										)}
										style={{ left: `${Math.max(1, Math.min(99, needle))}%` }}
									/>
								)}
							</div>
							<div className="mt-1 flex justify-between font-mono text-xs text-(--color-text-secondary)">
								<span>-50 low</span>
								<span>0</span>
								<span>high +50</span>
							</div>
						</div>

						<p
							data-testid="advice"
							aria-live="polite"
							className={cn(
								"min-h-7 text-center text-lg font-semibold",
								advice?.state === "in-tune" ? "text-(--color-text-success)" : "text-(--color-text-primary)",
							)}
						>
							{shown && advice ? (shown.match.string >= 0 ? `${noteName(shown.match.midi, tuning.flats)}: ${advice.text}` : advice.text) : ""}
						</p>
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Strings" />
						<ToolField label="Tuning" htmlFor="tuning">
							<Select
								value={tuningId}
								onValueChange={(id) => {
									setTuningId(id);
									setOnlyString(-1);
									setReading(null);
								}}
							>
								<SelectTrigger id="tuning" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{TUNINGS.map((item) => (
										<SelectItem key={item.id} value={item.id}>
											{item.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>

						{tuning.strings.length > 0 && (
							<>
								<ToolField label="String to tune" htmlFor="string">
									<Select value={String(onlyString)} onValueChange={(value) => setOnlyString(Number(value))}>
										<SelectTrigger id="string" className="w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="-1">Automatic: nearest string</SelectItem>
											{tuning.strings.map((midi, index) => (
												<SelectItem key={midi} value={String(index)}>
													{noteName(midi, tuning.flats)}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</ToolField>
								<ul className="space-y-1.5">
									{tuning.strings.map((midi, index) => {
										const active = shown?.match.string === index;
										const name = noteName(midi, tuning.flats);
										return (
											<li
												key={midi}
												className={cn(
													"flex items-center justify-between gap-2 border px-3 py-1",
													DS.radius.lg,
													active ? "border-(--color-accent) font-semibold" : "border-(--color-border)",
												)}
											>
												<span className="text-(--color-text-primary)">{name}</span>
												<span className="font-mono text-xs text-(--color-text-secondary)">{noteHz(midi, reference).toFixed(2)} Hz</span>
												<Button type="button" variant="ghost" size="sm" aria-label={`Play ${name}`} onClick={() => void playTone(noteHz(midi, reference))}>
													<Volume2 aria-hidden="true" className="h-4 w-4" />
													Play
												</Button>
											</li>
										);
									})}
								</ul>
							</>
						)}
						{toneError && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{toneError}
							</p>
						)}
						<ToolField
							label="Reference A4 (Hz)"
							htmlFor="a4"
							type="number"
							inputMode="decimal"
							min={A4_MIN}
							max={A4_MAX}
							step={1}
							value={a4Text}
							onChange={(event) => setA4Text(event.target.value)}
							error={a4 === null ? `Enter a value from ${A4_MIN} to ${A4_MAX} Hz. 440 is used until then.` : undefined}
						/>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}
