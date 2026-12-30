"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ContinueWith } from "@/components/tools/shared/design-system";
import { nextToolsFor } from "@/lib/next-tools";

/** Keeping a copy of a very large video in memory would slow the page down. */
const MOST_BYTES = 200 * 1024 * 1024;

/**
 * Offers the next steps for a file the visitor has just saved, under any tool.
 * Tools save through a link with a `download` attribute, so one listener here
 * covers them all. Tools that already list next steps beside their own result
 * are left alone.
 */
export function AfterDownload() {
	const pathname = usePathname() ?? "";
	const [saved, setSaved] = useState<{ blob: Blob; name: string; path: string } | null>(null);

	useEffect(() => {
		let latest = 0;
		const note = async (event: MouseEvent) => {
			const link = event.target instanceof Element ? event.target.closest("a[download]") : null;
			if (!(link instanceof HTMLAnchorElement) || !/^(blob|data):/.test(link.href)) return;
			const name = link.download;
			if (!nextToolsFor(name, "", pathname).length || document.querySelector("[data-next-tools=result]")) return;
			const id = ++latest;
			try {
				// Asked for at once, because many tools release the address right after the click.
				const answer = await fetch(link.href);
				if (Number(answer.headers.get("content-length")) > MOST_BYTES) return void answer.body?.cancel();
				const blob = await answer.blob();
				if (id === latest && blob.size) setSaved({ blob, name, path: pathname });
			} catch {
				// The download itself is not affected; there is only nothing to offer.
			}
		};
		// While the event goes down: a tool can stop it on its way up.
		document.addEventListener("click", note, true);
		return () => {
			latest = -1;
			document.removeEventListener("click", note, true);
		};
	}, [pathname]);

	if (!saved || saved.path !== pathname) return null;
	return (
		<div className="mt-3 rounded-2xl border border-border/70 bg-card/60 p-3 sm:p-5">
			<ContinueWith files={[saved]} title={`Continue with ${saved.name}`} place="page" />
		</div>
	);
}
