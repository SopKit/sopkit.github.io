import { describe, expect, it } from "bun:test";
import { BODY_TYPES, fetchCode, RESPONSE_TYPES, type FetchValues } from "@/lib/dev/request-code";

const base: FetchValues = { url: "https://example.com/api/items", method: "POST", headers: "", body: "", bodyType: BODY_TYPES[0], responseType: RESPONSE_TYPES[0], timeout: 0, checkStatus: true, wrap: false };

/** Runs generated code against a fake fetch, so nothing reaches the network. */
async function run(code: string, reply = new Response('{"ok":true}', { status: 200 })) {
	let request: Request | undefined;
	const logged: unknown[] = [];
	const fake = async (url: string, options?: RequestInit) => {
		request = new Request(url, options);
		return reply;
	};
	const console = { log: (value: unknown) => logged.push(value), error: (value: unknown) => logged.push(value) };
	const AsyncFunction = (async () => {}).constructor as new (...args: string[]) => (...args: unknown[]) => Promise<void>;
	await new AsyncFunction("fetch", "console", code)(fake, console);
	return { request: request as Request, logged };
}

describe("generated fetch code", () => {
	it("sends JSON with a content type and prints the parsed answer", async () => {
		const { request, logged } = await run(fetchCode({ ...base, headers: "Accept: application/json", body: '{"name":"A \\"b\\" ${x} `y`","n":[1,2]}' }));
		expect(request.method).toBe("POST");
		expect(request.url).toBe("https://example.com/api/items");
		expect(request.headers.get("content-type")).toBe("application/json");
		expect(await request.json()).toEqual({ name: 'A "b" ${x} `y`', n: [1, 2] });
		expect(logged).toEqual([{ ok: true }]);
	});
	it("sends form fields, repeated names included", async () => {
		const { request } = await run(fetchCode({ ...base, bodyType: BODY_TYPES[1], body: "a=1&2\ntag=x\ntag=y z" }));
		expect(request.headers.get("content-type")).toContain("application/x-www-form-urlencoded");
		expect(await request.text()).toBe("a=1%262&tag=x&tag=y+z");
	});
	it("leaves out options that are the default", () => {
		expect(fetchCode({ ...base, method: "GET", checkStatus: false })).toBe('const response = await fetch("https://example.com/api/items");\n\nconst data = await response.json();\nconsole.log(data);\n');
	});
	it("throws on a 404, which fetch itself does not", async () => {
		await expect(run(fetchCode(base), new Response("", { status: 404 }))).rejects.toThrow("Request failed: 404");
	});
	it("adds a timeout signal and works when wrapped in a function", async () => {
		const code = fetchCode({ ...base, timeout: 2.5, responseType: RESPONSE_TYPES[1], wrap: true });
		expect(code).toContain("AbortSignal.timeout(2500)");
		await run(code);
	});
	it("joins repeated headers and keeps long numbers exact", async () => {
		const { request } = await run(fetchCode({ ...base, headers: "X-Tag: a\nx-tag: b", body: '{"id":1234567890123456789}' }));
		expect(request.headers.get("x-tag")).toBe("a, b");
		expect(await request.text()).toBe('{"id":1234567890123456789}');
	});
	it("marks headers a browser refuses", () => {
		expect(fetchCode({ ...base, headers: "Cookie: a=1" })).toStartWith("// Browsers do not let a page set Cookie.");
	});
	it("refuses requests that fetch would reject", () => {
		expect(() => fetchCode({ ...base, method: "GET", body: "{}" })).toThrow("cannot carry a body");
		expect(() => fetchCode({ ...base, body: "{a:1}" })).toThrow("not valid JSON");
		expect(() => fetchCode({ ...base, url: "example.com" })).toThrow("full address");
		expect(() => fetchCode({ ...base, headers: "Bad Name: x" })).toThrow("not a valid header name");
		expect(() => fetchCode({ ...base, url: "https://me:pw@example.com/" })).toThrow("Authorization");
	});
});
