import { fitWidth, type Measure } from "@/lib/seo-tools/text-width";

/** "https://example.com/bread/sourdough" as "example.com > bread > sourdough", the way result pages write it. */
export function addressTrail(address: string): string {
	try {
		const url = new URL(/^https?:\/\//i.test(address.trim()) ? address.trim() : `https://${address.trim()}`);
		const parts = url.pathname
			.split("/")
			.filter(Boolean)
			.map((part) => {
				try {
					return decodeURIComponent(part);
				} catch {
					return part;
				}
			});
		return [url.host, ...parts].join(" › ");
	} catch {
		return address.trim() || "example.com";
	}
}

interface Props {
	title: string;
	address: string;
	description: string;
	titleLimit: number;
	descriptionLimit: number;
	measure: { title: Measure; description: Measure };
	phone?: boolean;
}

/** An approximation of a plain Google text result. Not Google's own markup. */
export function SearchResultPreview({ title, address, description, titleLimit, descriptionLimit, measure, phone = false }: Props) {
	// Phones wrap a title onto a second line instead of cutting it at one.
	const shownTitle = phone ? title.trim() : fitWidth(title, titleLimit, measure.title).text;
	const shownDescription = phone ? description.trim() : fitWidth(description, descriptionLimit, measure.description).text;
	return (
		<div
			className={`rounded-(--radius-container) border border-(--color-border) bg-white p-4 text-left dark:bg-[#1f1f1f] ${phone ? "mx-auto max-w-[360px]" : "max-w-[652px]"}`}
			style={{ fontFamily: "Arial, sans-serif" }}
		>
			<p className="truncate text-[12px] leading-[18px] text-[#4d5156] dark:text-[#bdc1c6]">{addressTrail(address)}</p>
			<p className={`mt-1 text-[20px] leading-[26px] text-[#1a0dab] dark:text-[#99c3ff] ${phone ? "line-clamp-2" : ""}`} style={{ overflowWrap: "anywhere" }}>
				{shownTitle || "Your title appears here"}
			</p>
			<p className={`mt-1 text-[14px] leading-[22px] text-[#4d5156] dark:text-[#bfbfbf] ${phone ? "line-clamp-3" : ""}`} style={{ overflowWrap: "anywhere" }}>
				{shownDescription || "Your meta description appears here, unless Google picks other text from the page."}
			</p>
		</div>
	);
}

/** Width against the limit, in words as well as colour. */
export function WidthMeter({ label, text, limit, measure }: { label: string; text: string; limit: number; measure: Measure }) {
	const clean = text.replace(/\s+/g, " ").trim();
	const width = Math.round(measure(clean));
	const over = width > limit;
	return (
		<div className="space-y-1">
			<div className="flex flex-wrap justify-between gap-x-3 text-xs text-(--color-text-secondary)">
				<span>
					{label}: {[...clean].length} characters, {width} px
				</span>
				<span className={over ? "font-semibold text-(--color-text-error)" : ""}>{over ? `${width - limit} px too wide` : clean ? `${limit - width} px to spare` : "empty"}</span>
			</div>
			<div aria-hidden="true" className="h-1.5 overflow-hidden rounded-(--radius-full) bg-(--color-background-muted)">
				<div className={`h-full ${over ? "bg-rose-600" : "bg-emerald-600"}`} style={{ width: `${Math.min(100, limit > 0 ? (width / limit) * 100 : 0)}%` }} />
			</div>
		</div>
	);
}
