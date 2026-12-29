/**
 * Asks Cloudflare's malware-blocking resolver (the 1.1.1.2 service) about a name. It answers 0.0.0.0 for names
 * that Cloudflare lists as malware or phishing: developers.cloudflare.com/1.1.1.1/setup/#1111-for-families
 */
export type FilterVerdict = "listed" | "not-listed" | "no-such-name" | "unclear";

export function readFilterAnswer(json: { Status?: number; Answer?: { type: number; data: string }[] }): FilterVerdict {
	const addresses = (json.Answer ?? []).filter((r) => r.type === 1).map((r) => r.data);
	if (addresses.length > 0 && addresses.every((a) => a === "0.0.0.0")) return "listed";
	if (json.Status === 3) return "no-such-name";
	return json.Status === 0 ? "not-listed" : "unclear";
}

export async function askMalwareFilter(host: string, signal: AbortSignal): Promise<FilterVerdict> {
	const response = await fetch(`https://security.cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=A`, { signal, headers: { accept: "application/dns-json" } });
	if (!response.ok) throw new Error(`Cloudflare answered with HTTP ${response.status}. Try again in a minute.`);
	return readFilterAnswer(await response.json());
}
