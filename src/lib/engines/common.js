export const text = (name = "input", label = "Input", value = "") => ({
	name,
	label,
	type: "text",
	default: value,
});
export const area = (name = "input", label = "Input", value = "") => ({
	...text(name, label, value),
	type: "textarea",
});
export const number = (name, label, value, min, max, step = "any") => ({
	name,
	label,
	type: "number",
	default: value,
	min,
	max,
	step,
});
export const pick = (name, label, options, value = options[0]) => ({
	name,
	label,
	type: "select",
	options,
	default: value,
});
export const flag = (name, label, value = false) => ({
	name,
	label,
	type: "checkbox",
	default: value,
});
export const files = (name = "files", label = "Choose files", accept = "", multiple = false, required = true) => ({
	name,
	label,
	type: "file",
	accept,
	multiple,
	required,
});
export const output = (name, textValue, type = "text/plain") => [
	{ name, text: textValue, blob: new Blob([textValue], { type }) },
];
export const pretty = (value) => JSON.stringify(value, null, 2);
export const bytes = (size) =>
	size < 1024 ? `${size} B` : size < 1048576 ? `${(size / 1024).toFixed(1)} KB` : `${(size / 1048576).toFixed(1)} MB`;
export const utf = (value) => new TextEncoder().encode(value);
export const fromUtf = (value) => new TextDecoder().decode(value);
const view = (value) =>
	ArrayBuffer.isView(value)
		? new Uint8Array(value.buffer, value.byteOffset, value.byteLength)
		: new Uint8Array(value);
export const hex = (value) => Array.from(view(value), (byte) => byte.toString(16).padStart(2, "0")).join("");
export const b64 = (value) => {
	const array = view(value);
	let result = "";
	for (let offset = 0; offset < array.length; offset += 16384) {
		result += String.fromCharCode(...array.subarray(offset, offset + 16384));
	}
	return btoa(result);
};
export const fromB64 = (value) =>
	Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
export const lines = (value) => value.split(/\r?\n/);
export const transform = (run, example = "SopKit processes files locally in your browser.", extras = []) => ({
	fields: [area("input", "Input", example), ...extras],
	run: (values) => run(values.input, values),
});
export const escapeHtml = (value) =>
	value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
export function secureRandom(length, alphabet) {
	const characters = Array.from(new Set(alphabet));
	if (characters.length < 2) throw new Error("Use an alphabet with at least two characters.");
	if (length < 1 || length > 10000 || !Number.isInteger(length)) {
		throw new Error("Enter a length from 1 to 10,000.");
	}
	const limit = Math.floor(0x100000000 / characters.length) * characters.length;
	const entropy = new Uint32Array(128);
	let result = "";
	for (let i = 0; i < length; ) {
		crypto.getRandomValues(entropy);
		for (const value of entropy) {
			if (value >= limit) continue;
			result += characters[value % characters.length];
			if (++i === length) break;
		}
	}
	return result;
}
