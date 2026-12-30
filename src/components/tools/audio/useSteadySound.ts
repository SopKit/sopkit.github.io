"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const FADE = 0.08;
/** The sleep timer ends with a longer fade. */
const TIMER_FADE = 10;

interface Session {
	context: AudioContext;
	gain: GainNode;
	sources: AudioScheduledSourceNode[];
	/** Audio-clock time at which the sleep timer ends, or null. */
	endsAt: number | null;
}

/**
 * Plays a sound that goes on until it is stopped: noise or steady tones. The
 * timer runs on the audio clock, so it also ends on time in a hidden tab.
 */
export function useSteadySound(gain: number, minutes: number) {
	const session = useRef<Session | null>(null);
	const [playing, setPlaying] = useState(false);
	const [error, setError] = useState("");
	const [remaining, setRemaining] = useState<number | null>(null);
	const target = useRef(gain);
	target.current = gain;

	const drop = useCallback(() => {
		const current = session.current;
		session.current = null;
		setPlaying(false);
		setRemaining(null);
		return current;
	}, []);

	const stop = useCallback(() => {
		const current = drop();
		if (!current) return;
		const { context, gain: node } = current;
		const now = context.currentTime;
		node.gain.cancelScheduledValues(now);
		node.gain.setTargetAtTime(0, now, FADE / 4);
		setTimeout(() => void context.close(), FADE * 1000 + 60);
	}, [drop]);

	const arm = useCallback((current: Session, length: number) => {
		const { context, gain: node } = current;
		const now = context.currentTime;
		node.gain.cancelScheduledValues(now);
		node.gain.setTargetAtTime(target.current, now, FADE / 4);
		current.endsAt = length > 0 ? now + length * 60 : null;
		if (current.endsAt !== null) {
			node.gain.setTargetAtTime(0, current.endsAt - TIMER_FADE, TIMER_FADE / 5);
		}
		setRemaining(current.endsAt === null ? null : length * 60);
	}, []);

	const start = useCallback(
		async (build: (context: AudioContext, out: AudioNode) => AudioScheduledSourceNode[]) => {
			setError("");
			stop();
			try {
				const context = new AudioContext();
				await context.resume();
				const node = context.createGain();
				node.gain.value = 0;
				node.connect(context.destination);
				const sources = build(context, node);
				const current: Session = { context, gain: node, sources, endsAt: null };
				session.current = current;
				for (const source of sources) source.start();
				arm(current, minutes);
				setPlaying(true);
			} catch {
				drop();
				setError("The browser could not start the sound. Check that this tab is not muted, then press Play again.");
			}
		},
		[arm, drop, minutes, stop],
	);

	// A new timer setting counts from the moment it is chosen.
	useEffect(() => {
		if (session.current) arm(session.current, minutes);
	}, [minutes, arm]);

	useEffect(() => {
		const current = session.current;
		if (!current) return;
		const { context, gain: node, endsAt } = current;
		if (endsAt !== null && context.currentTime > endsAt - TIMER_FADE) return;
		node.gain.cancelScheduledValues(context.currentTime);
		node.gain.setTargetAtTime(gain, context.currentTime, 0.02);
		if (endsAt !== null) node.gain.setTargetAtTime(0, endsAt - TIMER_FADE, TIMER_FADE / 5);
	}, [gain]);

	useEffect(() => {
		if (!playing) return;
		const timer = setInterval(() => {
			const current = session.current;
			if (!current || current.endsAt === null) return;
			const left = current.endsAt - current.context.currentTime;
			if (left <= 0) stop();
			else setRemaining(left);
		}, 500);
		return () => clearInterval(timer);
	}, [playing, stop]);

	useEffect(() => stop, [stop]);

	return { playing, error, remaining, start, stop, session };
}

export const TIMER_CHOICES = [0, 15, 30, 45, 60, 90, 120];

export function formatRemaining(seconds: number): string {
	const whole = Math.ceil(seconds);
	const minutes = Math.floor(whole / 60);
	return `${minutes}:${String(whole % 60).padStart(2, "0")}`;
}

export function saveFile(blob: Blob, name: string): void {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
