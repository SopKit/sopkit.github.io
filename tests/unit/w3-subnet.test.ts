import { describe, expect, test } from "bun:test";
import { readSubnet, subnetOf } from "@/lib/text/dev/ip";

const of = (text: string, prefix = 24) => {
	const read = readSubnet(text);
	return subnetOf(read.address, read.prefix ?? prefix);
};

describe("subnet calculator", () => {
	test("ordinary networks", () => {
		expect(of("192.168.1.100")).toMatchObject({ network: "192.168.1.0", broadcast: "192.168.1.255", mask: "255.255.255.0", wildcard: "0.0.0.255", first: "192.168.1.1", last: "192.168.1.254", hosts: 254, addresses: 256 });
		expect(of("172.16.35.123/20")).toMatchObject({ network: "172.16.32.0", broadcast: "172.16.47.255", mask: "255.255.240.0", hosts: 4094 });
		expect(of("203.0.113.77/27")).toMatchObject({ network: "203.0.113.64", first: "203.0.113.65", last: "203.0.113.94", broadcast: "203.0.113.95" });
	});
	test("both ends of the scale", () => {
		expect(of("255.255.255.255/0")).toMatchObject({ network: "0.0.0.0", mask: "0.0.0.0", wildcard: "255.255.255.255", addresses: 2 ** 32, hosts: 2 ** 32 - 2 });
		expect(of("10.0.0.7/31")).toMatchObject({ network: "10.0.0.6", first: "10.0.0.6", last: "10.0.0.7", hosts: 2, broadcast: "None" });
		expect(of("10.0.0.7/32")).toMatchObject({ network: "10.0.0.7", first: "10.0.0.7", last: "10.0.0.7", hosts: 1 });
	});
	test("a mask in place of a prefix", () => {
		expect(readSubnet("10.0.0.5 255.255.255.192").prefix).toBe(26);
		expect(readSubnet("10.0.0.5/0.0.0.0").prefix).toBe(0);
		expect(() => readSubnet("10.0.0.5 255.0.255.0")).toThrow("not a subnet mask");
	});
	test("only public addresses are called public", () => {
		const kinds = Object.fromEntries(["8.8.8.8", "10.1.1.1", "172.31.0.1", "172.32.0.1", "169.254.3.4", "100.64.0.1", "224.0.0.251", "240.0.0.1", "127.0.0.1", "192.0.2.4", "255.255.255.255", "0.0.0.0"].map((ip) => [ip, of(ip).kind]));
		console.log(kinds);
		for (const [ip, kind] of Object.entries(kinds)) expect(/^public/i.test(kind)).toBe(ip === "8.8.8.8" || ip === "172.32.0.1");
	});
	test("faulty input is named", () => {
		for (const text of ["", "10.0.0", "10.0.0.256", "10.0.0.5/33", "10.0.0.05", "10.0.0.5/24/3", "fe80::1"]) expect(() => readSubnet(text)).toThrow();
	});
	test("network and broadcast addresses are pointed out", () => {
		expect(of("10.0.0.0/24").notes[0]).toContain("network itself");
		expect(of("10.0.0.255/24").notes[0]).toContain("broadcast");
		expect(of("10.0.0.9/24").notes).toEqual([]);
	});
});
