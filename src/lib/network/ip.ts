/** Reads an IP address and spots the ones that have no public location. */

import { parseIPv4, parseIPv6 } from "./address";

export { parseIPv4, parseIPv6 };

/** Why an address cannot be placed on a map, from the IANA special-purpose registries. Null when it is public. */
export function specialUse(raw: string): string | null {
	const v4 = parseIPv4(raw);
	if (v4) {
		const [a, b, c] = v4;
		if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return "a private address, used inside home and office networks. Many networks use the same one, so it has no place on a map.";
		if (a === 127) return "a loopback address: it always means the device itself.";
		if (a === 169 && b === 254) return "a link-local address, which a device gives itself when no router answers.";
		if (a === 100 && b >= 64 && b <= 127) return "a carrier-grade NAT address, used between a provider and its customers.";
		if ((a === 192 && b === 0 && c === 2) || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113)) return "reserved for examples in documentation.";
		if (a >= 224 && a <= 239) return "a multicast address, which reaches a group of devices.";
		if (a === 0 || a >= 240) return "a reserved address that no device on the internet uses.";
		return null;
	}
	const v6 = parseIPv6(raw);
	if (!v6) return null;
	if (v6.slice(0, 7).every((g) => g === 0) && v6[7] <= 1) return v6[7] === 1 ? "a loopback address: it always means the device itself." : "the empty address, which no device uses.";
	if ((v6[0] & 0xfe00) === 0xfc00) return "a unique local address, the IPv6 form of a private address.";
	if ((v6[0] & 0xffc0) === 0xfe80) return "a link-local address, which works only on one network segment.";
	if (v6[0] === 0x2001 && v6[1] === 0x0db8) return "reserved for examples in documentation.";
	if ((v6[0] & 0xff00) === 0xff00) return "a multicast address, which reaches a group of devices.";
	return null;
}

export function checkAddress(raw: string): { ip: string; version: 4 | 6 } | { error: string } {
	const ip = raw.trim().replace(/^\[|\]$/g, "");
	if (!ip) return { error: "Enter an IP address, such as 8.8.8.8, or press Look up my IP." };
	const version = parseIPv4(ip) ? 4 : parseIPv6(ip) ? 6 : null;
	if (!version) {
		return { error: /[g-z]/i.test(ip) && ip.includes(".") ? "That looks like a domain name. Find its IP address with the DNS Records Checker, then paste it here." : `"${ip}" is not an IP address. An IPv4 address has four numbers from 0 to 255, such as 8.8.8.8.` };
	}
	const special = specialUse(ip);
	return special ? { error: `${ip} is ${special}` } : { ip, version };
}

export interface IpDetails {
	ip: string;
	version: string;
	city: string;
	region: string;
	country: string;
	countryCode: string;
	postal: string;
	latitude: number | null;
	longitude: number | null;
	timezone: string;
	utcOffset: string;
	network: string;
	asn: string;
}

const HOST = "ipapi.co";

export async function locate(ip: string | null, signal: AbortSignal): Promise<IpDetails> {
	let response: Response;
	try {
		response = await fetch(`https://${HOST}/${ip ? `${encodeURIComponent(ip)}/` : ""}json/`, { signal });
	} catch (error) {
		if (signal.aborted) throw error;
		throw new Error(`Could not reach ${HOST}. Check your connection, or allow that address if an ad blocker, firewall or VPN stops it.`);
	}
	if (response.status === 429) throw new Error(`${HOST} has reached its free limit for your network. Try again later.`);
	const data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
	if (!data) throw new Error(`${HOST} answered with HTTP ${response.status} and no data. Try again in a minute.`);
	if (data.error) {
		const reason = String(data.reason ?? "");
		throw new Error(/ratelimit|quota/i.test(reason) ? `${HOST} has reached its free limit for your network. Try again later.` : `${HOST} could not look that up: ${reason || "no reason given"}.`);
	}
	return readDetails(data);
}

export function readDetails(data: Record<string, unknown>): IpDetails {
	const text = (key: string) => (data[key] == null ? "" : String(data[key]));
	const number = (key: string) => (typeof data[key] === "number" ? (data[key] as number) : null);
	return {
		ip: text("ip"),
		version: text("version"),
		city: text("city"),
		region: text("region"),
		country: text("country_name"),
		countryCode: text("country_code"),
		postal: text("postal"),
		latitude: number("latitude"),
		longitude: number("longitude"),
		timezone: text("timezone"),
		utcOffset: text("utc_offset").replace(/^([+-]\d{2})(\d{2})$/, "$1:$2"),
		network: text("org"),
		asn: text("asn"),
	};
}
