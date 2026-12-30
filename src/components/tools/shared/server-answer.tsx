"use client";

/** What a visitor sees and hears while our server works, and when it cannot do what was asked. */
import { useEffect, useState, type ReactNode } from "react";
import { type ServerProblem, waitWords } from "@/lib/server-api/problem";
import { ErrorText } from "./small-tool-kit";

/** Seconds since `isRunning` became true. */
export function useSeconds(isRunning: boolean): number {
	const [seconds, setSeconds] = useState(0);
	useEffect(() => {
		if (!isRunning) return;
		const start = Date.now();
		const timer = setInterval(() => setSeconds(Math.round((Date.now() - start) / 1000)), 1000);
		return () => {
			clearInterval(timer);
			setSeconds(0);
		};
	}, [isRunning]);
	return seconds;
}

interface WaitNoteProps {
	isWaiting: boolean;
	/** What is going on from which second. */
	steps: readonly (readonly [from: number, text: string])[];
	/** Read out once the wait is over. */
	done?: string;
}

/** The status line of a slow request. Screen readers hear the few steps, not the running seconds. */
export function WaitNote({ isWaiting, steps, done = "" }: WaitNoteProps) {
	const seconds = useSeconds(isWaiting);
	const step = steps.filter(([from]) => seconds >= from).pop()?.[1];
	// Two lines on a phone from the first moment, so a longer text later does not move the page.
	return (
		<p className={isWaiting ? "min-h-10 text-sm sm:min-h-5" : "text-sm"}>
			<span role="status">{isWaiting ? step : done}</span>
			{isWaiting && seconds >= 3 && (
				<span aria-hidden="true" className="ml-2 tabular-nums text-(--color-text-secondary)">
					{waitWords(seconds)}
				</span>
			)}
		</p>
	);
}

/** An error in plain words, with the time until another try can work. Goes away before the next try. */
export function ProblemNote({ problem, children }: { problem: ServerProblem; children?: ReactNode }) {
	const [left, setLeft] = useState(() => secondsUntil(problem.retryAt));
	useEffect(() => {
		if (problem.retryAt === null) return;
		const timer = setInterval(() => {
			const seconds = secondsUntil(problem.retryAt);
			setLeft(seconds);
			if (seconds === 0) clearInterval(timer);
		}, 1000);
		return () => clearInterval(timer);
	}, [problem]);
	const [firstWait] = useState(left);
	return (
		<div className="space-y-1">
			<ErrorText>
				{problem.message}
				{children && <> {children}</>}
				{firstWait > 0 && <span className="sr-only"> You can try again in {waitWords(firstWait)}.</span>}
			</ErrorText>
			{problem.retryAt !== null && (
				<p className="text-sm tabular-nums">
					{left > 0 && <span aria-hidden="true">You can try again in {waitWords(left)}.</span>}
					<span role="status">{left > 0 ? "" : "You can try again now."}</span>
				</p>
			)}
		</div>
	);
}

function secondsUntil(time: number | null): number {
	return time === null ? 0 : Math.max(0, Math.ceil((time - Date.now()) / 1000));
}
