"use client";

import { useEffect } from "react";

/**
 * Rewrites legacy player embed URLs that now 404 on the static host:
 * /embed/:player/:videoId -> /embed/?player=:player&id=:videoId.
 * Renders nothing; the 404 content around it stays server-rendered.
 */
export function LegacyEmbedRedirect() {
	useEffect(() => {
		const match = window.location.pathname.match(/^\/embed\/([^/]+)\/([^/]+)\/?$/);
		if (match) {
			window.location.replace(`/embed/?player=${match[1]}&id=${match[2]}`);
		}
	}, []);
	return null;
}
