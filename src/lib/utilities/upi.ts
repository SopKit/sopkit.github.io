// UPI ID format and upi://pay links. Parameter names follow NPCI's UPI linking specification.
// Only the shape is checked: whether an ID exists is known to the UPI network alone.

export interface UpiCheck {
	label: string;
	ok: boolean;
}

export interface UpiResult {
	id: string;
	handle: string;
	suffix: string;
	checks: UpiCheck[];
	valid: boolean;
	/** Said in place of the general message when the mistake is recognisable. */
	hint: string | null;
}

export function checkUpiId(raw: string): UpiResult {
	const id = raw.trim().toLowerCase();
	const parts = id.split("@");
	const handle = parts[0] ?? "";
	const suffix = parts.slice(1).join("@");
	const checks: UpiCheck[] = [
		{ label: "One @ sign", ok: parts.length === 2 },
		{ label: "No spaces", ok: !/\s/.test(id) },
		{ label: "Before the @: letters, digits, dot, hyphen or underscore", ok: /^[a-z0-9._-]{2,}$/.test(handle) },
		{ label: "After the @: a bank or app suffix of letters and digits", ok: /^[a-z][a-z0-9]+$/.test(suffix) },
	];
	const valid = checks.every((c) => c.ok);
	let hint: string | null = null;
	if (!valid && parts.length === 2 && /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(suffix)) hint = "This looks like an e-mail address. A UPI ID ends in a short suffix without a dot, such as @oksbi.";
	else if (!valid && parts.length === 1 && /^(\+?91)?[6-9]\d{9}$/.test(id.replace(/[\s-]/g, ""))) hint = "This looks like a phone number. UPI apps can look up a number, but the UPI ID itself has an @ and a suffix.";
	return { id, handle, suffix, checks, valid, hint };
}

export interface PayLink {
	id: string;
	name: string;
	/** Rupees with up to two decimals, or null to let the payer type it. */
	amount: number | null;
	note: string;
}

/** The @ stays readable, as in the examples of the specification. */
export function upiLink({ id, name, amount, note }: PayLink): string {
	const parts = [`pa=${encodeURIComponent(id).replace(/%40/g, "@")}`];
	if (name.trim()) parts.push(`pn=${encodeURIComponent(name.trim())}`);
	if (amount !== null) parts.push(`am=${amount.toFixed(2)}`);
	parts.push("cu=INR");
	if (note.trim()) parts.push(`tn=${encodeURIComponent(note.trim())}`);
	return `upi://pay?${parts.join("&")}`;
}

/** Blank means no fixed amount. */
export function readUpiAmount(text: string): { value: number | null; error: string | null } {
	const raw = text.trim().replace(/^₹\s*/, "").replace(/,/g, "");
	if (raw === "") return { value: null, error: null };
	if (!/^\d+(\.\d{1,2})?$/.test(raw) || Number(raw) <= 0) return { value: null, error: "Enter an amount above 0 with at most two decimals, or clear the field." };
	if (Number(raw) > 1e7) return { value: null, error: "That is far above any UPI limit." };
	return { value: Number(raw), error: null };
}
