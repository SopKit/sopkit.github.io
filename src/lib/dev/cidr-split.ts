/** Splitting an IPv4 network into equal subnets. */

export interface Subnet {
	cidr: string;
	network: string;
	/** Empty for /31 and /32, which have no broadcast address (RFC 3021). */
	broadcast: string;
	first: string;
	last: string;
	hosts: number;
}

export const MAX_SUBNETS = 4096;

export const formatIpv4 = (value: number) => [24, 16, 8, 0].map((bits) => Math.floor(value / 2 ** bits) % 256).join(".");

export function parseIpv4(text: string): number {
	const parts = text.trim().split(".");
	if (parts.length !== 4 || parts.some((part) => !/^\d{1,3}$/.test(part) || Number(part) > 255)) {
		throw new Error(`“${text.trim()}” is not an IPv4 address. Use four numbers from 0 to 255, such as 192.0.2.0.`);
	}
	if (parts.some((part) => /^0\d/.test(part))) throw new Error("Remove the leading zeros. Some systems read 010 as octal 8.");
	return parts.reduce((total, part) => total * 256 + Number(part), 0);
}

export function parseNetwork(input: string): { network: number; prefix: number; note: string } {
	const value = input.trim();
	if (value.includes(":")) throw new Error("This splits IPv4 networks only. For IPv6, use the IPv6 calculator.");
	const [address, length, ...rest] = value.split("/");
	if (length === undefined || rest.length || !/^\d{1,2}$/.test(length) || Number(length) > 32) {
		throw new Error("Enter an IPv4 network in CIDR form, such as 192.0.2.0/24. The number after the slash goes from 0 to 32.");
	}
	const prefix = Number(length);
	const size = 2 ** (32 - prefix);
	const given = parseIpv4(address);
	const network = Math.floor(given / size) * size;
	return { network, prefix, note: network === given ? "" : `${address.trim()} is an address inside ${formatIpv4(network)}/${prefix}, so that network was split.` };
}

export function describeSubnet(network: number, prefix: number): Subnet {
	const size = 2 ** (32 - prefix);
	const end = network + size - 1;
	const pointToPoint = prefix >= 31;
	return {
		cidr: `${formatIpv4(network)}/${prefix}`,
		network: formatIpv4(network),
		broadcast: pointToPoint ? "" : formatIpv4(end),
		first: formatIpv4(pointToPoint ? network : network + 1),
		last: formatIpv4(pointToPoint ? end : end - 1),
		hosts: pointToPoint ? size : size - 2,
	};
}

export function splitNetwork(input: string, newPrefix: number): { subnets: Subnet[]; note: string; prefix: number } {
	const { network, prefix, note } = parseNetwork(input);
	if (!Number.isInteger(newPrefix) || newPrefix < prefix || newPrefix > 32) {
		throw new Error(`The new prefix must be a whole number from ${prefix} to 32. A larger number makes smaller subnets.`);
	}
	const count = 2 ** (newPrefix - prefix);
	if (count > MAX_SUBNETS) {
		throw new Error(`That makes ${count.toLocaleString("en-US")} subnets. The list stops at ${MAX_SUBNETS.toLocaleString("en-US")}, which is /${prefix + 12} for this network.`);
	}
	const size = 2 ** (32 - newPrefix);
	return { subnets: Array.from({ length: count }, (_, i) => describeSubnet(network + i * size, newPrefix)), note, prefix };
}

export const CIDR_VIEWS = ["Ranges and host counts", "CIDR only"];

export function runCidrSplit({ input, prefix, view }: { input: string; prefix: number | string; view: string }) {
	const { subnets, note } = splitNetwork(input, Number(prefix));
	const [{ hosts }] = subnets;
	const summary = `${subnets.length.toLocaleString("en-US")} subnet${subnets.length === 1 ? "" : "s"} of /${prefix}, ${hosts.toLocaleString("en-US")} usable address${hosts === 1 ? "" : "es"} each.`;
	const special = Number(prefix) === 31
		? "A /31 has no network or broadcast address; both addresses go to the two ends of a point-to-point link (RFC 3021)."
		: Number(prefix) === 32 ? "A /32 is a single address." : "";
	const csv = ["subnet,first_usable,last_usable,broadcast,usable_addresses", ...subnets.map((row) => [row.cidr, row.first, row.last, row.broadcast, row.hosts].join(","))].join("\r\n");
	const list = view === CIDR_VIEWS[1]
		? subnets.map((row) => row.cidr).join("\n")
		: subnets.map((row) => `${row.cidr.padEnd(18)}  ${row.first === row.last ? row.first : `${row.first}-${row.last}`}`).join("\n");
	return [
		{ name: "Summary", text: [summary, special, note].filter(Boolean).join("\n") },
		view === CIDR_VIEWS[1]
			? { name: "subnets.txt", text: list, blob: new Blob([`${list}\n`], { type: "text/plain" }) }
			: { name: "subnets.csv", text: list, blob: new Blob([`${csv}\r\n`], { type: "text/csv" }) },
	];
}
