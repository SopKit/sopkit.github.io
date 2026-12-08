"use client";

import type { SearchIndexPayload } from "@/features/search/matcher";

let cachedPromise: Promise<SearchIndexPayload> | null = null;
let cachedValue: SearchIndexPayload | null = null;

export function getCachedSearchIndex(): SearchIndexPayload | null {
	return cachedValue;
}

export async function loadClientSearchIndex(): Promise<SearchIndexPayload> {
	if (cachedValue) return cachedValue;
	if (!cachedPromise) {
		cachedPromise = fetch("/search-index.json")
			.then(async (res) => {
				if (!res.ok) throw new Error(`HTTP ${res.status}`);
				const data = (await res.json()) as SearchIndexPayload;
				cachedValue = data;
				return data;
			})
			.catch((err) => {
				cachedPromise = null;
				throw err;
			});
	}
	return cachedPromise;
}
