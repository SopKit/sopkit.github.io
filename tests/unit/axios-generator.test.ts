import { describe, expect, it } from "bun:test";
import { AXIOS_IMPORTS, axiosCode, BODY_TYPES, RESPONSE_TYPES, type AxiosValues } from "@/lib/dev/request-code";

const base: AxiosValues = { url: "https://example.com/api/items?page=2&sort=new", method: "POST", headers: "", body: "", bodyType: BODY_TYPES[0], responseType: RESPONSE_TYPES[0], timeout: 0, importStyle: AXIOS_IMPORTS[2], splitQuery: true, handleErrors: false };

/** Runs generated code against a stand-in for axios that records its config. */
async function run(code: string, fail?: unknown) {
	let config: Record<string, unknown> = {};
	const logged: unknown[][] = [];
	const axios = Object.assign(async (value: Record<string, unknown>) => {
		config = value;
		if (fail) throw fail;
		return { status: 200, headers: {}, data: "answer" };
	}, { isAxiosError: (error: { isAxiosError?: boolean }) => Boolean(error.isAxiosError) });
	const console = { log: (...args: unknown[]) => logged.push(args), error: (...args: unknown[]) => logged.push(args) };
	const AsyncFunction = (async () => {}).constructor as new (...args: string[]) => (...args: unknown[]) => Promise<void>;
	// CommonJS code declares axios itself, so there the outer name must differ.
	await new AsyncFunction(code.includes("require(") ? "unused" : "axios", "console", "require", code)(axios, console, () => axios);
	await new Promise((resolve) => setTimeout(resolve, 0));
	return { config, logged };
}

describe("generated Axios code", () => {
	it("splits the query into params and passes the body as an object", async () => {
		const { config, logged } = await run(axiosCode({ ...base, headers: "Accept: application/json", body: '{"name":"Notebook"}', timeout: 10 }));
		expect(config).toEqual({
			method: "post", url: "https://example.com/api/items", params: { page: "2", sort: "new" },
			headers: { Accept: "application/json", "Content-Type": "application/json" }, data: { name: "Notebook" }, timeout: 10000,
		});
		expect(logged).toEqual([["answer"]]);
	});
	it("keeps repeated query names in the address, where Axios would add []", async () => {
		const { config } = await run(axiosCode({ ...base, url: "https://example.com/?id=1&id=2" }));
		expect(config.url).toBe("https://example.com/?id=1&id=2");
		expect(config.params).toBeUndefined();
	});
	it("reports a status error and a network error differently", async () => {
		const code = axiosCode({ ...base, handleErrors: true });
		expect((await run(code, { isAxiosError: true, response: { status: 404, data: "none" } })).logged).toEqual([[404, "none"]]);
		expect((await run(code, new Error("timeout of 10000ms exceeded"))).logged).toEqual([["timeout of 10000ms exceeded"]]);
	});
	it("runs as CommonJS inside a function", async () => {
		const code = axiosCode({ ...base, importStyle: AXIOS_IMPORTS[1], handleErrors: true });
		expect(code).toStartWith('const axios = require("axios");');
		expect((await run(code)).logged).toEqual([["answer"]]);
	});
	it("starts ES module code with the import", () => {
		expect(axiosCode({ ...base, importStyle: AXIOS_IMPORTS[0] })).toStartWith('import axios from "axios";\n\nconst response = await axios({\n  method: "post",');
	});
	it("sends form fields as URLSearchParams and asks for a Blob", async () => {
		const { config } = await run(axiosCode({ ...base, bodyType: BODY_TYPES[1], body: "a=1\nb=2", responseType: RESPONSE_TYPES[2], timeout: 1 }));
		expect(String(config.data)).toBe("a=1&b=2");
		expect(config.responseType).toBe("blob");
		expect(config.timeout).toBe(1000);
	});
});
