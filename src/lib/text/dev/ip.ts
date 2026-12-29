import { parseIPv4, parseIPv6 } from "@/lib/network/address";
import { findIps, shortIPv6 } from "../extract";

const v6Number = (groups: number[]) => groups.reduce((value, group) => (value << 16n) | BigInt(group), 0n);
const v6Groups = (value: bigint) => Array.from({ length: 8 }, (_, i) => Number((value >> BigInt((7 - i) * 16)) & 0xffffn));
const long = (groups: number[]) => groups.map((group) => group.toString(16).padStart(4, "0")).join(":");
const about = (text: string) => findIps(text)[0]?.detail.replace(/^IPv[46], /, "") ?? "";

export function ipv6Report(input: string): string {
	const [address, prefix] = input.trim().split("/");
	const groups = parseIPv6(address);
	if (!groups) throw new Error(`"${address}" is not an IPv6 address. It needs eight groups of up to four digits 0 to 9 and a to f, or one "::" for a run of zeros.`);
	const value = v6Number(groups);
	const lines = [`Short form: ${shortIPv6(groups)}`, `Full form: ${long(groups)}`, `Kind: ${about(shortIPv6(groups)) || "unspecified"}`, `Number: ${value}`, `Reverse DNS name: ${long(groups).replace(/:/g, "").split("").reverse().join(".")}.ip6.arpa`];
	if (prefix === undefined) return lines.join("\n");
	if (!/^\d{1,3}$/.test(prefix) || Number(prefix) > 128) throw new Error("The prefix after the slash must be 0 to 128.");
	const host = 128n - BigInt(prefix);
	const network = (value >> host) << host;
	const count = 1n << host;
	return [
		...lines,
		"",
		`Network: ${shortIPv6(v6Groups(network))}/${prefix}`,
		`First address: ${long(v6Groups(network))}`,
		`Last address: ${long(v6Groups(network + count - 1n))}`,
		`Addresses: ${count.toLocaleString("en-US")} (2^${host})`,
		...(Number(prefix) < 64 ? [`Networks of size /64 inside: ${(1n << (64n - BigInt(prefix))).toLocaleString("en-US")}`] : []),
	].join("\n");
}

/** Reads an IPv4 address as 192.0.2.1, 3221225985, 0xC0000201 or 32 binary digits. */
export function ipv4Forms(input: string): string {
	const text = input.trim().replace(/^::ffff:(?=\d+\.)/i, "");
	const compact = text.replace(/[\s_]/g, "");
	let value: number;
	const parts = parseIPv4(text);
	if (parts) value = parts.reduce((sum, part) => sum * 256 + part, 0);
	else if (/^(?:0b)?[01]{32}$/.test(compact) || /^[01]{8}(?:\.[01]{8}){3}$/.test(compact)) value = Number.parseInt(compact.replace(/^0b|\./g, ""), 2);
	else if (/^0x[0-9a-f]{1,8}$/i.test(compact)) value = Number.parseInt(compact.slice(2), 16);
	else if (/^\d{1,10}$/.test(compact) && Number(compact) < 2 ** 32) value = Number(compact);
	else if (/^[0-9a-f]{8}$/i.test(compact) && /[a-f]/i.test(compact)) value = Number.parseInt(compact, 16);
	else if (/^\d+$/.test(compact)) throw new Error("An IPv4 number is at most 4294967295.");
	else throw new Error("Enter an IPv4 address such as 192.0.2.1, a number such as 3221225985, 0xC0000201 or 32 binary digits.");
	const bytes = [24, 16, 8, 0].map((shift) => Math.floor(value / 2 ** shift) % 256);
	const dotted = bytes.join(".");
	const group = (high: number, low: number) => ((high << 8) | low).toString(16);
	return [
		`Address: ${dotted}`,
		`Number: ${value}`,
		`Hexadecimal: 0x${value.toString(16).toUpperCase().padStart(8, "0")}`,
		`Binary: ${bytes.map((byte) => byte.toString(2).padStart(8, "0")).join(".")}`,
		`Octal: ${bytes.map((byte) => `0${byte.toString(8)}`).join(".")}`,
		`IPv4-mapped IPv6: ::ffff:${dotted} (::ffff:${group(bytes[0], bytes[1])}:${group(bytes[2], bytes[3])})`,
		`Reverse DNS name: ${[...bytes].reverse().join(".")}.in-addr.arpa`,
		`Kind: ${about(dotted)}`,
	].join("\n");
}

export interface Subnet {
	prefix: number;
	network: string;
	broadcast: string;
	mask: string;
	wildcard: string;
	first: string;
	last: string;
	hosts: number;
	addresses: number;
	kind: string;
	binary: { address: string; mask: string };
	notes: string[];
}

const dots = (value: number) => [24, 16, 8, 0].map((shift) => Math.floor(value / 2 ** shift) % 256).join(".");
const bits = (value: number) => value.toString(2).padStart(32, "0").replace(/(\d{8})(?=\d)/g, "$1.");
const whole = (parts: number[]) => parts.reduce((sum, part) => sum * 256 + part, 0);

/** Reads "192.0.2.1", "192.0.2.1/26" or "192.0.2.1 255.255.255.192"; the prefix is undefined when none is written. */
export function readSubnet(input: string): { address: number; prefix?: number } {
	const [address, size, more] = input.trim().split(/\s*\/\s*|\s+/);
	const parts = parseIPv4(address);
	if (!parts || more) {
		if (/^\d+(?:\.\d+){3}$/.test(address) && !more) throw new Error(`"${address}" is not an IPv4 address. Each part goes from 0 to 255 and has no zero in front.`);
		throw new Error("Enter an IPv4 address such as 192.168.1.100, or with its size as 192.168.1.100/24.");
	}
	if (size === undefined || size === "") return { address: whole(parts) };
	if (/^\d{1,2}$/.test(size) && Number(size) <= 32) return { address: whole(parts), prefix: Number(size) };
	const mask = parseIPv4(size);
	const ones = mask ? /^(1*)0*$/.exec(whole(mask).toString(2).padStart(32, "0")) : null;
	if (!ones) throw new Error(mask ? `${size} is not a subnet mask: its binary form must be ones followed by zeros.` : "The size after the slash must be 0 to 32.");
	return { address: whole(parts), prefix: ones[1].length };
}

export function subnetOf(address: number, prefix: number): Subnet {
	const addresses = 2 ** (32 - prefix);
	const network = address - (address % addresses);
	const broadcast = network + addresses - 1;
	const small = prefix >= 31;
	const mask = 2 ** 32 - addresses;
	return {
		prefix,
		network: dots(network),
		broadcast: small ? "None" : dots(broadcast),
		mask: dots(mask),
		wildcard: dots(addresses - 1),
		first: dots(small ? network : network + 1),
		last: dots(small ? broadcast : broadcast - 1),
		hosts: small ? addresses : addresses - 2,
		addresses,
		kind: about(dots(address)),
		binary: { address: bits(address), mask: bits(mask) },
		notes: [
			...(prefix === 31 ? ["A /31 is a link between two devices (RFC 3021): both addresses are usable and there is no broadcast address."] : []),
			...(prefix === 32 ? ["A /32 is one single address."] : []),
			...(!small && address === network ? [`${dots(address)} is the address of the network itself. A device cannot use it.`] : []),
			...(!small && address === broadcast ? [`${dots(address)} is the broadcast address of this network. A device cannot use it.`] : []),
		],
	};
}
