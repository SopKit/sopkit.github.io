import { describe, expect, it } from "bun:test";
import { describeSubnet, parseNetwork, splitNetwork } from "@/lib/dev/cidr-split";

describe("subnet splitting", () => {
	it("splits 192.0.2.0/24 into four /26 networks", () => {
		const { subnets } = splitNetwork("192.0.2.0/24", 26);
		expect(subnets.map((row) => row.cidr)).toEqual(["192.0.2.0/26", "192.0.2.64/26", "192.0.2.128/26", "192.0.2.192/26"]);
		expect(subnets[1]).toEqual({ cidr: "192.0.2.64/26", network: "192.0.2.64", broadcast: "192.0.2.127", first: "192.0.2.65", last: "192.0.2.126", hosts: 62 });
	});
	it("gives both addresses of a /31 to hosts (RFC 3021) and one to a /32", () => {
		const { subnets } = splitNetwork("198.51.100.0/30", 31);
		expect(subnets.map(({ first, last, hosts, broadcast }) => [first, last, hosts, broadcast])).toEqual([
			["198.51.100.0", "198.51.100.1", 2, ""], ["198.51.100.2", "198.51.100.3", 2, ""],
		]);
		expect(splitNetwork("198.51.100.0/30", 32).subnets.map((row) => row.first)).toEqual(["198.51.100.0", "198.51.100.1", "198.51.100.2", "198.51.100.3"]);
		expect(describeSubnet(0, 32).hosts).toBe(1);
	});
	it("moves a host address to its network and says so", () => {
		expect(parseNetwork("10.1.2.3/8")).toEqual({ network: 10 * 2 ** 24, prefix: 8, note: "10.1.2.3 is an address inside 10.0.0.0/8, so that network was split." });
	});
	it("handles the whole address space", () => {
		const { subnets } = splitNetwork("0.0.0.0/0", 1);
		expect(subnets.map((row) => row.cidr)).toEqual(["0.0.0.0/1", "128.0.0.0/1"]);
		expect(subnets[1].last).toBe("255.255.255.254");
	});
	it("refuses input it cannot split", () => {
		expect(() => splitNetwork("10.0.0.0/8", 24)).toThrow("65,536 subnets");
		expect(() => splitNetwork("10.0.0.0/24", 20)).toThrow("from 24 to 32");
		expect(() => splitNetwork("2001:db8::/32", 48)).toThrow("IPv4 networks only");
		expect(() => splitNetwork("10.0.0.256/24", 26)).toThrow("not an IPv4 address");
		expect(() => splitNetwork("010.0.0.0/24", 26)).toThrow("leading zeros");
		expect(() => splitNetwork("10.0.0.0", 26)).toThrow("CIDR form");
	});
});
