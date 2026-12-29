"use client";

import { useEffect, useRef } from "react";

/** Shows a text in the browser tab while it is set, and puts the page's own title back when it is null or the tool goes away. */
export function useTabTitle(text: string | null): void {
	const own = useRef<string | null>(null);
	const shown = useRef<string | null>(null);

	useEffect(() => {
		const restore = () => {
			// Another page may have set its title already; only our own text is replaced.
			if (own.current !== null && document.title === shown.current) document.title = own.current;
			own.current = null;
			shown.current = null;
		};
		if (text === null) restore();
		else {
			own.current ??= document.title;
			document.title = text;
			shown.current = text;
		}
	}, [text]);

	useEffect(
		() => () => {
			// eslint-disable-next-line react-hooks/exhaustive-deps -- the last title set is wanted here
			if (own.current !== null && document.title === shown.current) document.title = own.current;
		},
		[],
	);
}
