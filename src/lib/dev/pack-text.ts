import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate";

/** Text in the form used after the # of a link: compressed UTF-8 in URL-safe Base64. */
export function packText(text: string): string {
	let binary = "";
	for (const byte of deflateSync(strToU8(text), { level: 9 })) binary += String.fromCharCode(byte);
	return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Throws when the text was cut off or changed on its way. */
export function unpackText(packed: string): string {
	const binary = atob(packed.replace(/-/g, "+").replace(/_/g, "/"));
	return strFromU8(inflateSync(Uint8Array.from(binary, (character) => character.charCodeAt(0))));
}
