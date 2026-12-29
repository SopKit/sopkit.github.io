/**
 * A countdown kept in the page address after the # sign, which browsers do not
 * send to the server. The moment is stored in UTC, so everyone who opens the
 * link counts down to the same instant.
 */

export const MAX_NAME = 60;

export interface Countdown {
	name: string;
	target: Date;
}

export function toHash({ name, target }: Countdown): string {
	const params = new URLSearchParams({ to: target.toISOString().replace(/:\d{2}\.\d{3}Z$/, "Z") });
	if (name.trim()) params.set("name", name.trim().slice(0, MAX_NAME));
	return `#${params.toString()}`;
}

export function fromHash(hash: string): Countdown | null {
	const params = new URLSearchParams(hash.replace(/^#/, ""));
	const to = params.get("to") ?? "";
	if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$/.test(to)) return null;
	const target = new Date(to);
	return Number.isNaN(target.getTime()) ? null : { target, name: (params.get("name") ?? "").slice(0, MAX_NAME) };
}
