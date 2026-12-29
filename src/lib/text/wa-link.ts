import { encodeUrl } from "./url-codec";

/** Turns a phone number as people write it into the digits that a wa.me link needs. */

export interface WaNumber {
	/** Country code and number, digits only. Empty when it cannot be used. */
	digits: string;
	/** The number with + and spaces, to compare with the original. */
	shown: string;
	notes: string[];
	problem: string;
}

const fail = (problem: string): WaNumber => ({ digits: "", shown: "", notes: [], problem });

export async function readWaNumber(countryCode: string, typed: string): Promise<WaNumber> {
	const text = typed.trim();
	if (!text) return fail("");
	const code = countryCode.replace(/\D/g, "").replace(/^0+/, "");
	// 00 is how most countries dial a foreign number, so 0091 means +91.
	const international = /^\s*(?:\+|00)/.test(text) ? `+${text.replace(/\D/g, "").replace(/^0+/, "")}` : "";
	const digits = text.replace(/\D/g, "");
	if (/[a-z]/i.test(text)) return fail("A phone number has digits only.");
	if (!international && !code) return fail("Enter the country code, or start the number with + and the country code.");
	const { parsePhoneNumberWithError } = await import("libphonenumber-js/min");
	let number = "";
	let shown = "";
	let isValid = false;
	try {
		const phone = parsePhoneNumberWithError(international || digits, { defaultCallingCode: international ? undefined : code, extract: false });
		number = phone.number.slice(1);
		shown = phone.formatInternational();
		isValid = phone.isValid();
	} catch (error) {
		const reason = error instanceof Error ? error.message : "";
		return fail(reason === "TOO_SHORT" ? "The number has too few digits." : reason === "TOO_LONG" ? "The number has too many digits." : reason === "INVALID_COUNTRY" ? `+${code || digits.slice(0, 3)} is not a country code.` : "This is not a phone number.");
	}
	const notes: string[] = [];
	if (!international && digits.startsWith("0") && number === code + digits.replace(/^0+/, "")) notes.push("The 0 in front is only for calls inside the country, so it was left out.");
	if (!international && digits.startsWith(code) && number === digits) notes.push(`The number already had the country code ${code}, so it was not added again.`);
	// WhatsApp's help page on international numbers names these two exceptions.
	if (/^54[^9]/.test(number) && number.length === 12) {
		number = `549${number.slice(2)}`;
		shown = `+54 9 ${number.slice(3)}`;
		notes.push("WhatsApp wants a 9 after the country code 54 of Argentina, so it was added.");
	} else if (/^52/.test(number) && number.length === 12) {
		number = `521${number.slice(2)}`;
		shown = `+52 1 ${number.slice(3)}`;
		notes.push("WhatsApp wants a 1 after the country code 52 of Mexico, so it was added.");
		isValid = true;
	} else if (/^521\d{10}$/.test(number)) {
		shown = `+52 1 ${number.slice(3)}`;
		isValid = true;
	}
	if (!isValid) return fail(`${shown} is not a possible number for this country code. Check the number of digits.`);
	return { digits: number, shown, notes, problem: "" };
}

/** Without a number, WhatsApp opens the message and lets the reader choose a chat. */
export function waLink(digits: string, message: string): string {
	if (!digits && !message.trim()) return "";
	return `https://wa.me/${digits}${message.trim() ? `?text=${encodeUrl(message, "value")}` : ""}`;
}
