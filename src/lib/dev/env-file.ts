/** Reads .env files and writes the same variables for Docker, Compose, Kubernetes and shells. */

export interface EnvEntry {
	name: string;
	value: string;
	line: number;
}

export interface EnvResult {
	entries: EnvEntry[];
	/** Lines that were left out. */
	problems: string[];
	/** Places where programs read the same file differently. */
	notes: string[];
}

const START = /^\s*(?:export\s+)?([A-Za-z_][\w.-]*)\s*=[^\S\n]*/;

function endOfQuote(text: string, quote: string): number {
	for (let i = 1; i < text.length; i++) {
		if (text[i] === "\\" && quote !== "`") i++;
		else if (text[i] === quote) return i;
	}
	return -1;
}

export function parseEnv(input: string): EnvResult {
	const text = input.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
	const lines = text.split("\n");
	const found = new Map<string, EnvEntry>();
	const problems: string[] = [];
	const notes: string[] = [];
	const repeated = new Set<string>();
	const references: string[] = [];
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		const number = i + 1;
		if (!line.trim() || /^\s*#/.test(line)) continue;
		const start = START.exec(line);
		if (!start) {
			const name = /^\s*(?:export\s+)?([^=]*?)\s*=/.exec(line)?.[1];
			problems.push(name !== undefined ? `Line ${number}: "${name.slice(0, 40)}" is not a possible name. Names start with a letter or _ and have no spaces.` : `Line ${number}: there is no = in it.`);
			continue;
		}
		const name = start[1];
		let rest = line.slice(start[0].length);
		let value = "";
		const quote = /^["'`]/.exec(rest)?.[0];
		let closed = -1;
		let last = i;
		if (quote) {
			// A quoted value may go on over several lines.
			for (; last < lines.length; last++) {
				if (last > i) rest += `\n${lines[last]}`;
				closed = endOfQuote(rest, quote);
				if (closed > 0) break;
			}
		}
		if (quote && closed > 0) {
			const after = rest.slice(closed + 1).trim();
			i = last;
			if (after && !after.startsWith("#")) {
				problems.push(`Line ${last + 1}: there is text after the closing quote of ${name}, so it was left out.`);
				continue;
			}
			value = rest.slice(1, closed);
			if (quote === '"') {
				if (/\\[t\\"$]/.test(value)) notes.push(`Line ${number}: \\t, \\\\ and \\" in double quotes were read as escapes, as Docker Compose does. The dotenv package for Node.js only changes \\n and \\r.`);
				value = value.replace(/\\([nrt\\"$])/g, (_, sign: string) => ({ n: "\n", r: "\r", t: "\t" })[sign] ?? sign);
			} else if (quote === "'") value = value.replace(/\\'/g, "'");
		} else {
			if (quote) {
				problems.push(`Line ${number}: the quote of ${name} is never closed, so the line was read as it is.`);
				rest = line.slice(start[0].length);
			}
			const comment = /\s#.*$/.exec(` ${rest}`);
			value = (comment ? ` ${rest}`.slice(0, comment.index) : rest).trim();
			if (value.includes("#")) notes.push(`Line ${number}: # without a space in front belongs to the value of ${name}, as in Docker Compose. The dotenv package for Node.js cuts the value there, so put it in quotes.`);
		}
		if (quote !== "'" && /\$(?:\{|[A-Za-z_])/.test(value)) references.push(name);
		if (found.has(name)) repeated.add(name);
		found.delete(name);
		found.set(name, { name, value, line: number });
	}
	for (const name of repeated) notes.push(`${name} is set more than once. The last value is used.`);
	if (references.length) notes.push(`${references.join(", ")}: a name after $ is kept as text and not replaced by another variable.`);
	return { entries: [...found.values()], problems, notes };
}

export type EnvFormat = "json" | "docker" | "envfile" | "compose" | "k8s" | "secret" | "shell" | "powershell";

export const ENV_FORMATS: { value: EnvFormat; label: string; file: string; hint: string }[] = [
	{ value: "json", label: "JSON", file: "env.json", hint: "One object with text values. Numbers and true or false stay text, as in a real environment." },
	{ value: "docker", label: "docker run -e", file: "docker-env.sh", hint: "Goes between docker run and the image name, in bash, zsh or another Unix shell." },
	{ value: "envfile", label: "docker run --env-file", file: "docker.env", hint: "docker run takes quotes in this file literally, so they are gone here. The format cannot hold a line break." },
	{ value: "compose", label: "Docker Compose", file: "compose-env.yaml", hint: "Belongs under a service. Each $ is written as $$, because Compose would look for a variable otherwise." },
	{ value: "k8s", label: "Kubernetes env", file: "k8s-env.yaml", hint: "Belongs under a container. $(NAME) is written as $$(NAME), so that Kubernetes does not replace it." },
	{ value: "secret", label: "Kubernetes Secret", file: "secret.yaml", hint: "stringData takes plain text. The cluster stores it as base64, which is not encryption, so do not commit this file." },
	{ value: "shell", label: "Shell export", file: "env.sh", hint: "For bash and zsh. Single quotes keep $ and other signs as they are." },
	{ value: "powershell", label: "PowerShell", file: "env.ps1", hint: "Sets the variables for the current PowerShell window only." },
];

const shellQuote = (value: string) => `'${value.replace(/'/g, "'\\''")}'`;
/** JSON text in double quotes is also valid YAML, apart from three line separators. */
const yaml = (value: string) => JSON.stringify(value).replace(/[\u0085\u2028\u2029]/g, (sign) => `\\u${sign.charCodeAt(0).toString(16).padStart(4, "0")}`);
/** Quoted so that names such as NO, ON or Y are not read as true or false. */
const yamlKey = (name: string) => (/^(?:y|n|yes|no|on|off|true|false|null)$/i.test(name) ? `"${name}"` : name);
const powershellName = (name: string) => (/[.-]/.test(name) ? "$" + `{env:${name}}` : `$env:${name}`);
const powershellQuote = (value: string) => (/[\r\n]/.test(value) ? `"${value.replace(/[`"$]/g, "`$&").replace(/\r/g, "`r").replace(/\n/g, "`n")}"` : `'${value.replace(/'/g, "''")}'`);

export function writeEnv(entries: EnvEntry[], format: EnvFormat): { text: string; notes: string[] } {
	const notes: string[] = [];
	if (!entries.length) return { text: "", notes };
	switch (format) {
		case "json":
			return { text: JSON.stringify(Object.fromEntries(entries.map(({ name, value }) => [name, value])), null, 2), notes };
		case "docker":
			return { text: entries.map(({ name, value }) => `-e ${name}=${shellQuote(value)}`).join(" \\\n"), notes };
		case "envfile": {
			const broken = entries.filter(({ value }) => /[\r\n]/.test(value));
			if (broken.length) notes.push(`Left out, because the format has no line breaks: ${broken.map(({ name }) => name).join(", ")}. Pass them with -e.`);
			return { text: entries.filter((entry) => !broken.includes(entry)).map(({ name, value }) => `${name}=${value}`).join("\n"), notes };
		}
		case "compose":
			return { text: `environment:\n${entries.map(({ name, value }) => `  ${yamlKey(name)}: ${yaml(value.replace(/\$/g, () => "$$"))}`).join("\n")}`, notes };
		case "k8s":
			return { text: `env:\n${entries.map(({ name, value }) => `  - name: ${yamlKey(name)}\n    value: ${yaml(value.replace(/\$\(/g, () => "$$("))}`).join("\n")}`, notes };
		case "secret":
			return { text: `apiVersion: v1\nkind: Secret\nmetadata:\n  name: app-env\ntype: Opaque\nstringData:\n${entries.map(({ name, value }) => `  ${yamlKey(name)}: ${yaml(value)}`).join("\n")}`, notes };
		case "shell": {
			const awkward = entries.filter(({ name }) => /[.-]/.test(name)).map(({ name }) => name);
			if (awkward.length) notes.push(`Shells do not accept a dot or hyphen in a name, so these lines will fail: ${awkward.join(", ")}.`);
			return { text: entries.map(({ name, value }) => `export ${name}=${shellQuote(value)}`).join("\n"), notes };
		}
		case "powershell":
			return { text: entries.map(({ name, value }) => `${powershellName(name)} = ${powershellQuote(value)}`).join("\n"), notes };
	}
}
