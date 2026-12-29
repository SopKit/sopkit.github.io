/** Generating fetch() and Axios code for one HTTP request. */
import { parseJson, stringifyJson } from "./jsonpath";

export const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];
export const BODY_TYPES = ["JSON", "Form fields (one name=value per line)", "Plain text"];
export const RESPONSE_TYPES = ["JSON", "Text", "File (Blob)"];
export const AXIOS_IMPORTS = ["import (ES modules)", "require (CommonJS)", "None, axios is global"];

export interface RequestValues {
	url: string;
	method: string;
	headers: string;
	body: string;
	bodyType: string;
	responseType: string;
	timeout: number | string;
}

/** Header names a browser refuses to let a page set (Fetch standard, forbidden request-header). */
const FORBIDDEN = /^(?:accept-(?:charset|encoding)|access-control-request-(?:headers|method|private-network)|connection|content-length|cookie2?|date|dnt|expect|host|keep-alive|origin|referer|set-cookie|te|trailer|transfer-encoding|upgrade|via|proxy-.*|sec-.*)$/i;

type Body = { kind: "json"; code: string } | { kind: "form"; pairs: [string, string][] } | { kind: "text"; text: string };
interface ReadRequest {
	url: URL;
	method: string;
	headers: [string, string][];
	body: Body | null;
	timeout: number;
	blocked: string[];
}

function readPairs(source: string): [string, string][] {
	return source.split(/\r?\n|&(?=[^=&\s]+=)/).filter((line) => line.trim()).map((line) => {
		const at = line.indexOf("=");
		if (at < 1) throw new Error(`Write form fields as name=value. “${line.trim().slice(0, 30)}” has no name or no equals sign.`);
		return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
	});
}

function readRequest(values: RequestValues): ReadRequest {
	let url: URL;
	try {
		url = new URL(values.url.trim());
	} catch {
		throw new Error("Enter a full address that starts with http:// or https://.");
	}
	if (!/^https?:$/.test(url.protocol)) throw new Error("Enter an address that starts with http:// or https://.");
	if (url.username || url.password) throw new Error("fetch rejects an address with a user name or password in it. Remove them and send an Authorization header instead.");

	const merged = new Map<string, [string, string]>();
	for (const line of values.headers.split(/\r?\n/).filter((item) => item.trim())) {
		const at = line.indexOf(":");
		const name = line.slice(0, at).trim();
		const value = line.slice(at + 1).trim();
		if (at < 1) throw new Error(`Write headers as Name: value. “${line.trim().slice(0, 30)}” has no colon.`);
		if (!/^[!#$%&'*+.^_`|~\w-]+$/.test(name)) throw new Error(`“${name}” is not a valid header name. Names cannot contain spaces.`);
		if (/[^\t\x20-\xff]/.test(value)) throw new Error(`The value of ${name} contains a character that HTTP headers cannot carry.`);
		const same = merged.get(name.toLowerCase());
		// Sending a header twice means the same as one header with a comma between the values.
		if (same) same[1] += `, ${value}`;
		else merged.set(name.toLowerCase(), [name, value]);
	}

	let body: Body | null = null;
	if (values.body.trim()) {
		if (values.method === "GET" || values.method === "HEAD") {
			throw new Error(`A ${values.method} request cannot carry a body: fetch throws a TypeError and browsers drop it in Axios. Choose POST, PUT, PATCH or DELETE, or clear the body.`);
		}
		if (values.bodyType === BODY_TYPES[0]) {
			let code: string;
			try {
				const { data } = parseJson(values.body);
				code = stringifyJson(data, 2);
				// A JavaScript number literal would round long IDs, so those bodies stay text.
				if (/\d{17}/.test(values.body) && stringifyJson(JSON.parse(values.body)) !== stringifyJson(data)) code = "";
			} catch (error) {
				throw new Error(`The body is not valid JSON (${(error as Error).message}). Fix it, or choose Plain text.`);
			}
			body = code ? { kind: "json", code } : { kind: "text", text: values.body.trim() };
			if (!merged.has("content-type")) merged.set("content-type", ["Content-Type", "application/json"]);
		} else if (values.bodyType === BODY_TYPES[1]) body = { kind: "form", pairs: readPairs(values.body) };
		else body = { kind: "text", text: values.body };
	}
	const timeout = Number(values.timeout) || 0;
	if (timeout < 0 || timeout > 3600) throw new Error("Enter a timeout from 0 to 3,600 seconds. 0 means no timeout.");
	const headers = [...merged.values()];
	return { url, method: values.method, headers, body, timeout: Math.round(timeout * 1000), blocked: headers.map(([name]) => name).filter((name) => FORBIDDEN.test(name)) };
}

const quote = (value: string) => JSON.stringify(value);
const key = (name: string) => (/^[A-Za-z_$][\w$]*$/.test(name) && name !== "__proto__" ? name : quote(name));
const indent = (code: string, by = "  ") => code.replace(/\n/g, `\n${by}`);

function objectCode(pairs: [string, string][]): string {
	return pairs.length ? `{\n${pairs.map(([name, value]) => `  ${key(name)}: ${quote(value)},`).join("\n")}\n}` : "{}";
}

function formCode(pairs: [string, string][]): string {
	const repeated = new Set(pairs.map(([name]) => name)).size < pairs.length;
	if (!repeated) return `new URLSearchParams(${objectCode(pairs)})`;
	return `new URLSearchParams([\n${pairs.map(([name, value]) => `  [${quote(name)}, ${quote(value)}],`).join("\n")}\n])`;
}

function property(name: string, code: string): string {
	return `  ${name}: ${indent(code)},`;
}

const blockedComment = (blocked: string[]) => (blocked.length ? `// Browsers do not let a page set ${blocked.join(", ")}. This header is only sent from Node.js or another server runtime.\n` : "");

function wrapFunction(code: string, imports: string): string {
	return `${imports}async function sendRequest() {\n  ${indent(code.trimEnd())}\n}\n\nsendRequest().catch(console.error);\n`.replace(/^ +$/gm, "");
}

export interface FetchValues extends RequestValues {
	checkStatus: boolean;
	wrap: boolean;
}

export function fetchCode(values: FetchValues): string {
	const request = readRequest(values);
	const options: string[] = [];
	if (request.method !== "GET") options.push(property("method", quote(request.method)));
	if (request.headers.length) options.push(property("headers", objectCode(request.headers)));
	if (request.body) {
		options.push(property("body", request.body.kind === "json" ? `JSON.stringify(${request.body.code})` : request.body.kind === "form" ? formCode(request.body.pairs) : quote(request.body.text)));
	}
	if (request.timeout) options.push(property("signal", `AbortSignal.timeout(${request.timeout})`));
	let code = `${blockedComment(request.blocked)}const response = await fetch(${quote(request.url.href)}${options.length ? `, {\n${options.join("\n")}\n}` : ""});\n`;
	if (values.checkStatus) code += "\n// fetch does not reject on 404 or 500, so check the status yourself.\nif (!response.ok) {\n  throw new Error(`Request failed: ${response.status} ${response.statusText}`);\n}\n";
	if (request.method === "HEAD") code += "\nconsole.log(response.status, Object.fromEntries(response.headers));\n";
	else {
		const read = values.responseType === RESPONSE_TYPES[1] ? "text" : values.responseType === RESPONSE_TYPES[2] ? "blob" : "json";
		code += `\nconst data = await response.${read}();\nconsole.log(data);\n`;
	}
	return values.wrap ? wrapFunction(code, "") : code;
}

export interface AxiosValues extends RequestValues {
	importStyle: string;
	splitQuery: boolean;
	handleErrors: boolean;
}

export function axiosCode(values: AxiosValues): string {
	const request = readRequest(values);
	const { url } = request;
	const query = [...url.searchParams];
	// Axios writes repeated names from an object as ids[]=1, so those stay in the address.
	const split = values.splitQuery && query.length > 0 && new Set(query.map(([name]) => name)).size === query.length;
	const address = split ? url.origin + url.pathname : url.href;
	const options = [property("method", quote(request.method.toLowerCase())), property("url", quote(address))];
	if (split) options.push(property("params", objectCode(query)));
	if (request.headers.length) options.push(property("headers", objectCode(request.headers)));
	if (request.body) options.push(property("data", request.body.kind === "json" ? request.body.code : request.body.kind === "form" ? formCode(request.body.pairs) : quote(request.body.text)));
	if (values.responseType === RESPONSE_TYPES[1]) options.push(property("responseType", quote("text")));
	if (values.responseType === RESPONSE_TYPES[2]) options.push("  responseType: \"blob\", // use \"arraybuffer\" in Node.js");
	if (request.timeout) options.push(property("timeout", `${request.timeout}, // milliseconds`).replace(/,$/, ""));
	const show = request.method === "HEAD" ? "console.log(response.status, response.headers);" : "console.log(response.data);";
	let code = `${blockedComment(request.blocked)}const response = await axios({\n${options.join("\n")}\n});\n${show}\n`;
	if (values.handleErrors) {
		code = `try {\n  ${indent(code.trimEnd())}\n} catch (error) {\n  if (axios.isAxiosError(error) && error.response) {\n    // The server answered with a status outside 200-299.\n    console.error(error.response.status, error.response.data);\n  } else {\n    // No answer: network failure, timeout or a blocked cross-origin request.\n    console.error(error.message);\n  }\n}\n`;
	}
	if (values.importStyle === AXIOS_IMPORTS[1]) return wrapFunction(code, "const axios = require(\"axios\");\n\n");
	return `${values.importStyle === AXIOS_IMPORTS[0] ? "import axios from \"axios\";\n\n" : ""}${code}`;
}

export const codeFile = (name: string, code: string) => [{ name, text: code, blob: new Blob([code], { type: "text/javascript" }) }];
