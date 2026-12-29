"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
	window.addEventListener("sopkit-consent-updated", onChange);
	window.addEventListener("storage", onChange);
	return () => {
		window.removeEventListener("sopkit-consent-updated", onChange);
		window.removeEventListener("storage", onChange);
	};
}

function read(): boolean {
	try {
		return localStorage.getItem("sopkit_consent_analytics") === "granted";
	} catch {
		return false;
	}
}

/** True only after the visitor allows analytics. False in the static HTML. */
export function useAnalyticsConsent(): boolean {
	return useSyncExternalStore(subscribe, read, () => false);
}
