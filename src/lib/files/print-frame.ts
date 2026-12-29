/**
 * Prints one document and nothing else on the page. The HTML goes into a
 * hidden frame with its own page size, so the site header, the text around the
 * tool and dark mode never reach the paper.
 */
export function escapeHtml(value: string): string {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function printFrame({ title, css, body }: { title: string; css: string; body: string }) {
	const frame = document.createElement("iframe");
	frame.title = "Print";
	frame.setAttribute("aria-hidden", "true");
	frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
	const pageTitle = document.title;
	const restore = () => {
		if (document.title === title) document.title = pageTitle;
	};
	frame.onload = () => {
		const view = frame.contentWindow;
		if (!view) return;
		view.addEventListener(
			"afterprint",
			() => {
				restore();
				// Safari reads the frame after the dialog opens, so give it time.
				setTimeout(() => frame.remove(), 1000);
			},
			{ once: true },
		);
		// Browsers suggest the title of the page as the PDF file name.
		document.title = title;
		view.focus();
		view.print();
		setTimeout(restore, 60_000);
	};
	frame.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>html,body{margin:0;background:#fff;color:#111}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}${css}</style></head><body>${body}</body></html>`;
	document.body.appendChild(frame);
}
