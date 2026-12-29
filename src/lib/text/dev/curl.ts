/** Reads a copied curl command and writes the same request for another tool. The command is never run. */

export interface CurlRequest {
	url: string;
	method: string;
	headers: [string, string][];
	body: string;
	form: { name: string; value: string; file: boolean }[];
	user: string;
	insecure: boolean;
	redirects: boolean;
	notes: string[];
}

const ANSI: Record<string, string> = { n: "\n", t: "\t", r: "\r", "0": "\0", a: "\x07", b: "\b", e: "\x1b", f: "\f", v: "\v" };

/** Splits like a POSIX shell, with the $'…' form that browsers put into "Copy as cURL". */
export function shellWords(source: string): string[] {
	// "Copy as cURL (cmd)" on Windows puts a caret in front of every quote.
	const plain = /(?:^|\s)\^"/.test(source) ? source.replace(/\^\r?\n/g, " ").replace(/\^(.)/g, "$1") : source;
	const text = plain.replace(/(?:\\|\^|`)[ \t]*\r?\n/g, " ");
	const words: string[] = [];
	let word = "";
	let open = false;
	for (let i = 0; i < text.length; i++) {
		const char = text[i];
		if (char === "$" && text[i + 1] === "'") {
			open = true;
			for (i += 2; i < text.length && text[i] !== "'"; i++) {
				if (text[i] !== "\\") {
					word += text[i];
					continue;
				}
				const code = /^(?:x([0-9a-f]{1,2})|u([0-9a-f]{1,4})|U([0-9a-f]{1,8}))/i.exec(text.slice(i + 1));
				if (code) {
					word += String.fromCodePoint(parseInt(code[1] ?? code[2] ?? code[3], 16));
					i += code[0].length;
				} else {
					i++;
					word += ANSI[text[i]] ?? text[i] ?? "";
				}
			}
			if (i >= text.length) throw new Error("A quote in this command is not closed.");
		} else if (char === "'") {
			const end = text.indexOf("'", i + 1);
			if (end < 0) throw new Error("A quote in this command is not closed.");
			word += text.slice(i + 1, end);
			open = true;
			i = end;
		} else if (char === '"') {
			open = true;
			for (i++; i < text.length && text[i] !== '"'; i++) {
				// Inside double quotes a backslash only escapes these four characters.
				if (text[i] === "\\" && /["\\$`]/.test(text[i + 1] ?? "")) i++;
				word += text[i];
			}
			if (i >= text.length) throw new Error("A quote in this command is not closed.");
		} else if (char === "\\" && i + 1 < text.length) {
			word += text[++i];
			open = true;
		} else if (/\s/.test(char)) {
			if (open) words.push(word);
			word = "";
			open = false;
		} else if (/[|;&]/.test(char) && !open) {
			break;
		} else {
			word += char;
			open = true;
		}
	}
	if (open) words.push(word);
	return words;
}

const LONG: Record<string, string> = {
	request: "X", header: "H", data: "d", "data-raw": "raw", "data-ascii": "d", "data-binary": "d", "data-urlencode": "enc", json: "json", form: "F", "form-string": "string", user: "u", cookie: "b", "user-agent": "A",
	referer: "e", url: "url", head: "I", get: "G", insecure: "k", location: "L", silent: "s", "show-error": "S", compressed: "z", include: "i", verbose: "v", fail: "f", "no-buffer": "N", "globoff": "g",
	"http1.1": "0", http2: "0", "http1.0": "0", output: "o", "max-time": "m", "connect-timeout": "ct", retry: "retry", proxy: "x", "cookie-jar": "c", "write-out": "w", cacert: "ca", cert: "E", key: "key", "oauth2-bearer": "bearer",
};
const TAKES = new Set(["X", "H", "d", "raw", "enc", "json", "F", "string", "u", "b", "A", "e", "url", "o", "m", "ct", "retry", "x", "c", "w", "ca", "E", "key", "bearer"]);
const LEFT_OUT = new Set(["o", "m", "ct", "retry", "x", "c", "w", "ca", "E", "key"]);

export function readCurl(source: string): CurlRequest {
	const [command, ...args] = shellWords(source.trim().replace(/^\$\s+/, ""));
	if (!/^curl(?:\.exe)?$/i.test(command ?? "")) throw new Error("The command has to start with curl.");
	const request: CurlRequest = { url: "", method: "", headers: [], body: "", form: [], user: "", insecure: false, redirects: false, notes: [] };
	const data: string[] = [];
	let get = false;
	let head = false;
	let json = false;
	const has = (name: string) => request.headers.some(([key]) => key.toLowerCase() === name);
	const add = (name: string, value: string) => request.headers.push([name, value]);
	const fileNote = (value: string) => {
		if (value.startsWith("@")) request.notes.push(`The command reads its body from the file ${value.slice(1)}. A page cannot see that file, so its name is written in place of the content.`);
	};
	const use = (flag: string, value: string, shown: string) => {
		if (flag === "X") request.method = value.toUpperCase();
		else if (flag === "H") {
			const at = value.search(/[:;]/);
			if (at < 1) throw new Error(`"${value}" is not a header. Headers are written as Name: value.`);
			if (value.slice(at + 1).trim() || value[at] === ";") add(value.slice(0, at).trim(), value.slice(at + 1).trim());
		} else if (flag === "d" || flag === "raw" || flag === "json") {
			if (flag !== "raw") fileNote(value);
			json ||= flag === "json";
			data.push(value);
		} else if (flag === "enc") {
			const at = value.indexOf("=");
			data.push(at < 0 ? encodeURIComponent(value) : `${value.slice(0, at)}${at ? "=" : ""}${encodeURIComponent(value.slice(at + 1))}`);
		} else if (flag === "F" || flag === "string") {
			const at = value.indexOf("=");
			if (at < 1) throw new Error(`"${value}" is not a form field. Fields are written as name=value.`);
			const file = flag === "F" && /^[@<]/.test(value.slice(at + 1));
			request.form.push({ name: value.slice(0, at), value: file ? value.slice(at + 2).split(";")[0] : value.slice(at + 1), file });
		} else if (flag === "u") request.user = value;
		else if (flag === "bearer") add("Authorization", `Bearer ${value}`);
		else if (flag === "b") {
			if (value.includes("=")) add("Cookie", value);
			else request.notes.push(`The cookies are in the file ${value} and are not part of the result.`);
		} else if (flag === "A") add("User-Agent", value);
		else if (flag === "e") add("Referer", value);
		else if (flag === "url") request.url = value;
		else if (flag === "I") head = true;
		else if (flag === "G") get = true;
		else if (flag === "k") request.insecure = true;
		else if (flag === "L") request.redirects = true;
		else if (LEFT_OUT.has(flag)) request.notes.push(`${shown} is left out: it is a setting of curl, not a part of the request.`);
		else if (!/^[sSvizfNg0#]$/.test(flag)) throw new Error(`${shown} is an option this converter does not know.`);
	};
	for (let i = 0; i < args.length; i++) {
		const arg = args[i];
		const next = (shown: string) => {
			if (i + 1 >= args.length) throw new Error(`${shown} needs a value after it.`);
			return args[++i];
		};
		if (arg.startsWith("--") && arg.length > 2) {
			const flag = LONG[arg.slice(2)];
			if (!flag) throw new Error(`${arg} is an option this converter does not know.`);
			use(flag, TAKES.has(flag) ? next(arg) : "", arg);
		} else if (/^-[^-]/.test(arg)) {
			// -sSLXPOST means -s -S -L -X POST.
			for (let k = 1; k < arg.length; k++) {
				const flag = arg[k];
				if (!TAKES.has(flag)) {
					use(flag, "", `-${flag}`);
					continue;
				}
				use(flag, k + 1 < arg.length ? arg.slice(k + 1) : next(`-${flag}`), `-${flag}`);
				break;
			}
		} else if (!request.url) request.url = arg;
		else throw new Error(`There is a second address in the command: ${arg}. Check the quotes around the first one.`);
	}
	if (!request.url) throw new Error("There is no address in this command.");
	if (!/^[a-z][a-z\d+.-]*:\/\//i.test(request.url)) request.url = `http://${request.url}`;
	if (!/^https?:\/\//i.test(request.url)) throw new Error("Only http and https addresses can be converted.");
	const joined = data.join(json ? "" : "&");
	if (get && joined) {
		const [address, hash] = request.url.split(/#(.*)/s);
		request.url = `${address}${address.includes("?") ? "&" : "?"}${joined}${hash ? `#${hash}` : ""}`;
	} else request.body = joined;
	if (request.body) {
		if (json) {
			if (!has("content-type")) add("Content-Type", "application/json");
			if (!has("accept")) add("Accept", "application/json");
		} else if (!has("content-type")) add("Content-Type", "application/x-www-form-urlencoded");
	}
	request.method ||= head ? "HEAD" : !get && (request.body || request.form.length) ? "POST" : "GET";
	return request;
}

const shell = (value: string) => (/^[\w@%+=:,./-]+$/.test(value) ? value : `'${value.replace(/'/g, "'\\''")}'`);
const js = (value: unknown, pad = "") => JSON.stringify(value, null, 2).replace(/\n/g, `\n${pad}`);
const python = (value: string) => JSON.stringify(value);

/** Literal of the parsed JSON body, when writing it again gives the same data. */
function jsonBody(request: CurlRequest): unknown {
	const type = request.headers.find(([name]) => name.toLowerCase() === "content-type")?.[1] ?? "";
	if (!/\bjson\b/i.test(type) || /\d{16,}/.test(request.body)) return undefined;
	try {
		const value = JSON.parse(request.body);
		return value !== null && typeof value === "object" ? value : undefined;
	} catch {
		return undefined;
	}
}

function pythonValue(value: unknown, pad: string): string {
	const deeper = `${pad}    `;
	if (value === null) return "None";
	if (typeof value === "boolean") return value ? "True" : "False";
	if (typeof value === "string") return python(value);
	if (Array.isArray(value)) return value.length ? `[\n${value.map((item) => deeper + pythonValue(item, deeper)).join(",\n")},\n${pad}]` : "[]";
	if (typeof value === "object") {
		const entries = Object.entries(value as object);
		return entries.length ? `{\n${entries.map(([key, item]) => `${deeper}${python(key)}: ${pythonValue(item, deeper)}`).join(",\n")},\n${pad}}` : "{}";
	}
	return String(value);
}

const basic = (user: string) => btoa(String.fromCharCode(...new TextEncoder().encode(user)));

/** Fields with the same name, such as two Cookie headers, become one line. */
function headerObject(headers: [string, string][]): Record<string, string> {
	const result: Record<string, string> = {};
	for (const [name, value] of headers) {
		const known = Object.keys(result).find((key) => key.toLowerCase() === name.toLowerCase());
		if (known) result[known] += `${/^cookie$/i.test(name) ? "; " : ", "}${value}`;
		else result[name] = value;
	}
	return result;
}

export function writeRequest(request: CurlRequest, target: string): string {
	const { url, method, body, form, user } = request;
	const notes = [...request.notes];
	const headers = [...request.headers];
	const browser = target === "fetch" || target === "axios";
	if (browser && user) headers.push(["Authorization", `Basic ${basic(user)}`]);
	if (browser && headers.some(([name]) => /^(?:cookie|user-agent|referer|host|origin|accept-encoding|connection|content-length)$/i.test(name))) notes.push("Web pages may not set the Cookie, User-Agent, Referer, Host or Origin header. The code works in Node.js.");
	if (request.insecure && target !== "curl" && target !== "Python requests" && target !== "httpie") notes.push("The command skips the certificate check (-k). JavaScript has no such option for a single request.");
	const comment = (mark: string) => notes.map((note) => `${mark} ${note}\n`).join("");
	const object = headerObject(headers);
	const parsed = jsonBody(request);
	if (target === "curl") {
		const flat = ["curl", ...(method === (body || form.length ? "POST" : "GET") ? [] : method === "HEAD" ? ["--head"] : [`--request ${method}`]), shell(url), ...headers.map(([name, value]) => `--header ${shell(`${name}: ${value}`)}`), ...(user ? [`--user ${shell(user)}`] : []), ...(request.redirects ? ["--location"] : []), ...(request.insecure ? ["--insecure"] : []), ...(body ? [`--data-raw ${shell(body)}`] : []), ...form.map((field) => `--form ${shell(`${field.name}=${field.file ? "@" : ""}${field.value}`)}`)];
		return comment("#") + `${flat[0]} ${flat.slice(1).join(" \\\n  ")}`;
	}
	if (target === "httpie") {
		const parts = [`http${form.length ? " --form" : ""} ${method} ${shell(url)}`, ...headers.map(([name, value]) => shell(value ? `${name}:${value}` : `${name};`)), ...(user ? [`--auth ${shell(user)}`] : []), ...(request.redirects ? ["--follow"] : []), ...(request.insecure ? ["--verify=no"] : []), ...(body ? [`--raw ${shell(body)}`] : []), ...form.map((field) => shell(`${field.name}${field.file ? "@" : "="}${field.value}`))];
		return comment("#") + parts.join(" \\\n  ");
	}
	if (target === "Python requests") {
		const lines = [`    ${python(url)},`];
		if (headers.length) lines.push(`    headers=${pythonValue(object, "    ")},`);
		if (user) {
			const at = user.indexOf(":");
			lines.push(`    auth=(${python(at < 0 ? user : user.slice(0, at))}, ${python(at < 0 ? "" : user.slice(at + 1))}),`);
		}
		if (parsed !== undefined) lines.push(`    json=${pythonValue(parsed, "    ")},`);
		else if (body) lines.push(`    data=${python(body)}${/[^\u0000-\u00ff]/.test(body) ? '.encode("utf-8")' : ""},`);
		if (form.length) lines.push(`    files=[\n${form.map((field) => `        (${python(field.name)}, ${field.file ? `open(${python(field.value)}, "rb")` : `(None, ${python(field.value)})`}),`).join("\n")}\n    ],`);
		if (request.insecure) lines.push("    verify=False,");
		lines.push("    timeout=30,");
		const known = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"].includes(method);
		return `${comment("#")}import requests\n\nresponse = requests.${known ? method.toLowerCase() : "request"}(\n${known ? "" : `    ${python(method)},\n`}${lines.join("\n")}\n)\nprint(response.status_code)\nprint(response.text)`;
	}
	const lines: string[] = [];
	if (form.length) {
		lines.push("const form = new FormData();");
		for (const field of form) lines.push(`form.append(${js(field.name)}, ${field.file ? `file /* the file ${field.value} */` : js(field.value)});`);
		lines.push("");
	}
	const fields = [`method: ${js(method)}`, ...(headers.length ? [`headers: ${js(object, "  ")}`] : [])];
	if (target === "axios") {
		fields.unshift(`url: ${js(url)}`);
		if (form.length) fields.push("data: form");
		else if (body) fields.push(`data: ${parsed !== undefined ? js(parsed, "  ") : js(body)}`);
		lines.push(`const response = await axios({\n  ${fields.join(",\n  ")}\n});`, "console.log(response.data);");
	} else {
		if (form.length) fields.push("body: form");
		else if (body) fields.push(`body: ${parsed !== undefined ? `JSON.stringify(${js(parsed, "  ")})` : js(body)}`);
		lines.push(`const response = await fetch(${js(url)}, {\n  ${fields.join(",\n  ")}\n});`, "console.log(response.status, await response.text());");
	}
	return comment("//") + lines.join("\n");
}

export const convertCurl = (source: string, { format }: { format: string }) => writeRequest(readCurl(source), format);

/** The command from form fields, used by the cURL and HTTPie generators. */
export function fromFields({ url, method, headers, body }: { url: string; method: string; headers: string; body: string }, target: string): string {
	const address = url.trim();
	let parsed: URL;
	try {
		parsed = new URL(address);
	} catch {
		throw new Error("Enter a full address that starts with https:// or http://.");
	}
	if (!/^https?:$/.test(parsed.protocol)) throw new Error("Enter an address that starts with https:// or http://.");
	const list = headers.split(/\r?\n/).filter((line) => line.trim()).map((line): [string, string] => {
		const at = line.indexOf(":");
		if (at < 1) throw new Error(`"${line.trim()}" is not a header. Write one Name: value on each line.`);
		return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
	});
	const sends = body !== "" && method !== "GET" && method !== "HEAD";
	const notes = body !== "" && !sends ? [`A ${method} request has no body, so the body is left out.`] : [];
	if (sends && !list.some(([name]) => name.toLowerCase() === "content-type")) {
		let type = "application/x-www-form-urlencoded";
		try {
			JSON.parse(body);
			type = "application/json";
		} catch {
			if (!/^[^\s=&]+=[^\s]*$/.test(body.trim())) type = "text/plain";
		}
		list.push(["Content-Type", type]);
	}
	return writeRequest({ url: address, method, headers: list, body: sends ? body : "", form: [], user: "", insecure: false, redirects: false, notes }, target);
}
