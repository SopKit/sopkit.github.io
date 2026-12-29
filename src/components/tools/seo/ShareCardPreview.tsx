function hostOf(address: string): string {
	try {
		return new URL(address.trim()).hostname.replace(/^www\./, "");
	} catch {
		return "example.com";
	}
}

/**
 * The parts of a shared link, laid out like a card. The picture is only an
 * outline: loading it would send a request to the site that hosts it.
 */
export function ShareCardPreview({ title, description, address, image, ratio, small = false }: { title: string; description: string; address: string; image: string; ratio: number; small?: boolean }) {
	const file = image.trim().split(/[?#]/)[0].split("/").pop() || "";
	return (
		<div className={`overflow-hidden rounded-(--radius-container) border border-(--color-border) ${small ? "flex" : ""}`}>
			<div
				className={`flex items-center justify-center bg-(--color-background-muted) p-2 text-center text-xs break-all text-(--color-text-secondary) ${small ? "w-28 shrink-0" : "w-full"}`}
				style={{ aspectRatio: String(ratio) }}
			>
				{file ? `Your image: ${file}` : "No image"}
			</div>
			<div className="min-w-0 space-y-1 p-3">
				<p className="truncate text-xs text-(--color-text-secondary)">{hostOf(address)}</p>
				<p className="line-clamp-2 text-sm font-semibold break-words">{title.trim() || "Title"}</p>
				<p className="line-clamp-2 text-sm break-words text-(--color-text-secondary)">{description.trim() || "Description"}</p>
			</div>
		</div>
	);
}
