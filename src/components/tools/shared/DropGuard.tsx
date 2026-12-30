"use client";

import { useEffect } from "react";
import { countDropzones } from "./design-system/dropzones";

/**
 * Browsers open a file that is dropped on a page, and the page with all work
 * in it is gone. This refuses files that no part of the tool takes.
 */
export function DropGuard() {
	useEffect(() => {
		const refuse = (event: DragEvent) => {
			if (event.defaultPrevented || countDropzones() === 1 || !event.dataTransfer?.types.includes("Files")) return;
			event.preventDefault();
			event.dataTransfer.dropEffect = "none";
		};
		window.addEventListener("dragover", refuse);
		window.addEventListener("drop", refuse);
		return () => {
			window.removeEventListener("dragover", refuse);
			window.removeEventListener("drop", refuse);
		};
	}, []);
	return null;
}
