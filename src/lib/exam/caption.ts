/**
 * @file src/lib/exam/caption.ts
 * @description Text for the name and date strip on a photo. No DOM access:
 * text widths come from a `measure` function.
 */

export type DateStyle = "dd-mm-yyyy" | "dd/mm/yyyy" | "dd mon yyyy";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats the value of a date input. Works on the text, so no time zone can shift the day. */
export function formatDate(value: string, style: DateStyle): string {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
	if (!match) return "";
	const [, year, month, day] = match;
	if (style === "dd mon yyyy") return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
	return [day, month, year].join(style === "dd/mm/yyyy" ? "/" : "-");
}

export interface CaptionInput {
	name: string;
	/** Already formatted. */
	date: string;
	/** Printed before the date, such as "DOP:". Blank for none. */
	dateLabel: string;
	capitals: boolean;
}

export function captionLines({ name, date, dateLabel, capitals }: CaptionInput): string[] {
	const tidy = name.trim().replace(/\s+/g, " ");
	const second = date && [dateLabel.trim(), date].filter(Boolean).join(" ");
	return [capitals ? tidy.toUpperCase() : tidy, second].filter(Boolean);
}

export interface CaptionLayout {
	/** Font size in pixels, the same for every line. */
	font: number;
	/** Height of the strip in pixels. */
	strip: number;
	/** Baseline-centre of each line, measured from the top of the strip. */
	centres: number[];
	/** False when a line is wider than the photo even at the smallest font. */
	fits: boolean;
}

export const SMALLEST_FONT = 9;

/**
 * Sizes the strip. `measure(text)` returns the width at a 100 px font. The
 * font shrinks until the longest line fits between two small side margins.
 */
export function layoutCaption(lines: string[], width: number, preferredFont: number, measure: (text: string) => number): CaptionLayout {
	if (lines.length === 0) return { font: 0, strip: 0, centres: [], fits: true };
	const room = width * 0.94;
	const widest = Math.max(...lines.map(measure));
	const largest = widest > 0 ? (room / widest) * 100 : preferredFont;
	const font = Math.max(SMALLEST_FONT, Math.min(preferredFont, Math.floor(largest)));
	const line = font * 1.25;
	const pad = font * 0.3;
	return {
		font,
		strip: Math.round(line * lines.length + pad * 2),
		centres: lines.map((_, i) => pad + line * (i + 0.5)),
		fits: (widest * font) / 100 <= width,
	};
}
