"use client";

import { useCallback, useRef, useState } from "react";

const LIMIT = 50;
/** Changes of the same kind that follow each other this quickly are one step, so a drag is undone at once. */
const JOIN_MS = 800;

interface History<T> {
	past: T[];
	now: T;
	future: T[];
}

export function useHistory<T>(initial: T) {
	const [history, setHistory] = useState<History<T>>({ past: [], now: initial, future: [] });
	const last = useRef({ kind: "", at: 0 });

	/** `kind` names what changed, for example "brightness" or the id of a dragged text. */
	const change = useCallback((next: (current: T) => T, kind: string) => {
		const at = Date.now();
		const isJoined = last.current.kind === kind && at - last.current.at < JOIN_MS;
		last.current = { kind, at };
		setHistory(({ past, now }) => ({ past: isJoined ? past : [...past, now].slice(-LIMIT), now: next(now), future: [] }));
	}, []);
	const restart = useCallback((value: T) => {
		last.current = { kind: "", at: 0 };
		setHistory({ past: [], now: value, future: [] });
	}, []);
	const undo = useCallback(() => {
		last.current = { kind: "", at: 0 };
		setHistory((h) => (h.past.length === 0 ? h : { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], future: [h.now, ...h.future] }));
	}, []);
	const redo = useCallback(() => {
		last.current = { kind: "", at: 0 };
		setHistory((h) => (h.future.length === 0 ? h : { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) }));
	}, []);

	return { value: history.now, canUndo: history.past.length > 0, canRedo: history.future.length > 0, change, restart, undo, redo };
}
