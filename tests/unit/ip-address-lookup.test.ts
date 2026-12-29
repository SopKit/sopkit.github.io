import { describe, expect, it } from "bun:test";
import { checkAddress, locate, parseIPv4, parseIPv6, readDetails, specialUse } from "@/lib/network/ip";

describe("reading an address", () => {
	it("accepts valid IPv4 only", () => {
		expect(parseIPv4("8.8.8.8")).toEqual([8, 8, 8, 8]);
		for (const bad of ["256.1.1.1", "1.2.3", "01.2.3.4", "1.2.3.4.5", "a.b.c.d", ""]) expect(parseIPv4(bad)).toBeNull();
	});
	it("expands IPv6", () => {
		expect(parseIPv6("2001:4860:4860::8888")).toEqual([0x2001, 0x4860, 0x4860, 0, 0, 0, 0, 0x8888]);
		expect(parseIPv6("::")).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
		expect(parseIPv6("::ffff:192.0.2.1")).toEqual([0, 0, 0, 0, 0, 0xffff, 0xc000, 0x0201]);
		for (const bad of ["1::2::3", "2001:db8", "12345::", "1:2:3:4:5:6:7:8:9", "g::1"]) expect(parseIPv6(bad)).toBeNull();
	});
	it("spots special ranges at their edges", () => {
		for (const ip of ["10.0.0.1", "172.16.0.1", "172.31.255.255", "192.168.1.1", "127.0.0.1", "169.254.1.1", "100.64.0.1", "192.0.2.5", "224.0.0.1", "255.255.255.255", "::1", "fd00::1", "fe80::1", "2001:db8::1", "ff02::1"]) expect(specialUse(ip)).toBeString();
		for (const ip of ["9.255.255.255", "172.15.0.1", "172.32.0.1", "192.169.0.1", "100.63.0.1", "100.128.0.1", "1.1.1.1", "2606:4700:4700::1111"]) expect(specialUse(ip)).toBeNull();
	});
	it("explains what to do", () => {
		expect(checkAddress(" 1.1.1.1 ")).toEqual({ ip: "1.1.1.1", version: 4 });
		expect(checkAddress("example.com")).toEqual({ error: expect.stringContaining("domain name") });
		expect(checkAddress("999.1.1.1")).toEqual({ error: expect.stringContaining("not an IP address") });
		expect(checkAddress("")).toHaveProperty("error");
	});
});

describe("the location service", () => {
	const answer = async (body: unknown, status = 200) => {
		const real = globalThis.fetch;
		globalThis.fetch = (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
		try {
			return await locate("8.8.8.8", new AbortController().signal);
		} finally {
			globalThis.fetch = real;
		}
	};
	it("turns its error answers into messages", async () => {
		await expect(answer({ error: true, reason: "RateLimited" }, 429)).rejects.toThrow("free limit");
		await expect(answer({ error: true, reason: "Reserved IP Address", ip: "127.0.0.1" })).rejects.toThrow("Reserved IP Address");
	});
	it("copes with missing fields", () => {
		expect(readDetails({ ip: "1.1.1.1", latitude: 0, longitude: 0, utc_offset: "+0530", city: null })).toMatchObject({ city: "", latitude: 0, utcOffset: "+05:30", postal: "" });
	});
});
