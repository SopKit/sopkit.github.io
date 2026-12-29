"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface ResultFile {
	url: string;
	name: string;
	blob: Blob;
	/** One line about the file, such as its size and length. */
	text: string;
}

/** Holds one finished file and frees its address when it is replaced or the tool closes. */
export function useResultFile() {
	const [result, setResult] = useState<ResultFile | null>(null);
	const address = useRef("");
	const show = useCallback((next: Omit<ResultFile, "url"> | null) => {
		if (address.current) URL.revokeObjectURL(address.current);
		address.current = next ? URL.createObjectURL(next.blob) : "";
		setResult(next ? { ...next, url: address.current } : null);
	}, []);
	useEffect(() => () => URL.revokeObjectURL(address.current), []);
	return [result, show] as const;
}

export const baseName = (name: string, fallback: string) => name.replace(/\.[^.]+$/, "") || fallback;

export const problemText = (problem: unknown, fallback: string) => (problem instanceof Error && problem.message ? problem.message : fallback);
