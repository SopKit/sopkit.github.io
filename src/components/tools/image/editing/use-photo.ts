"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { baseName, decodePhoto, looksLikeImage } from "@/lib/image/print-render";
import { drawableSize, errorMessage, releaseDrawable } from "@/lib/image/resize-canvas";
import { checkSize, type Photo } from "./photo-io";

/** Decodes a file upright (the browser applies the EXIF rotation) and checks that it can be edited. */
export async function readPhoto(file: File): Promise<Photo> {
	if (!looksLikeImage(file)) throw new Error(`${file.name} is not a picture. Choose a JPG, PNG, WebP or HEIC file.`);
	const image = await decodePhoto(file);
	const size = drawableSize(image);
	try {
		checkSize(size);
	} catch (reason) {
		releaseDrawable(image);
		throw reason;
	}
	return { image, file, name: baseName(file.name), ...size };
}

/** One opened photo, released when it is replaced or the page is left. */
export function usePhoto(onOpen?: (photo: Photo) => void) {
	const [photo, setPhoto] = useState<Photo | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState("");
	const current = useRef<Photo | null>(null);
	const loadId = useRef(0);
	const opened = useRef(onOpen);
	useEffect(() => {
		opened.current = onOpen;
	});

	const replace = useCallback((next: Photo | null) => {
		const previous = current.current;
		current.current = next;
		setPhoto(next);
		// Released after the next paint, when nothing draws the old picture any more.
		if (previous) setTimeout(() => releaseDrawable(previous.image), 200);
	}, []);

	useEffect(
		() => () => {
			loadId.current++;
			if (current.current) releaseDrawable(current.current.image);
			current.current = null;
		},
		[],
	);

	const open = useCallback(
		async (files: File[]) => {
			const file = files[0];
			if (!file) return;
			const id = ++loadId.current;
			setError("");
			setIsLoading(true);
			try {
				const next = await readPhoto(file);
				if (id !== loadId.current) {
					releaseDrawable(next.image);
					return;
				}
				opened.current?.(next);
				replace(next);
			} catch (reason) {
				if (id === loadId.current) setError(errorMessage(reason));
			} finally {
				if (id === loadId.current) setIsLoading(false);
			}
		},
		[replace],
	);

	const remove = useCallback(() => {
		loadId.current++;
		setError("");
		setIsLoading(false);
		replace(null);
	}, [replace]);

	return { photo, isLoading, error, setError, open, remove };
}
