/** Blank lines of a TOML file: one before each table, never two in a row. Texts over several lines stay as they are. */

/** Reads one line and says in which kind of multi-line text the next one starts: """, ''' or none. */
function after(line: string, open: string): string {
	let i = 0;
	let inside = open;
	while (i < line.length) {
		if (inside) {
			if (inside === '"""' && line[i] === "\\") i += 2;
			else if (line.startsWith(inside, i)) {
				i += 3;
				// Up to two more quotation marks may belong to the end of the text.
				while (line[i] === inside[0]) i++;
				inside = "";
			} else i++;
		} else if (line[i] === "#") return "";
		else if (line.startsWith('"""', i) || line.startsWith("'''", i)) {
			inside = line.slice(i, i + 3);
			i += 3;
		} else if (line[i] === '"' || line[i] === "'") {
			const quote = line[i++];
			while (i < line.length && line[i] !== quote) i += quote === '"' && line[i] === "\\" ? 2 : 1;
			i++;
		} else i++;
	}
	return inside;
}

export function spaceTables(toml: string): string {
	const result: string[] = [];
	let open = "";
	let depth = 0;
	for (const line of toml.replace(/\r\n/g, "\n").split("\n")) {
		if (open) {
			result.push(line);
			open = after(line, open);
			continue;
		}
		if (!line.trim()) {
			if (result.length && result[result.length - 1].trim()) result.push("");
			continue;
		}
		if (depth === 0 && /^\s*\[/.test(line)) {
			// Comments right above a table belong to it.
			let start = result.length;
			while (start > 0 && /^\s*#/.test(result[start - 1])) start--;
			if (start > 0 && result[start - 1].trim() && !/^\s*\[[^=]*\]\s*(?:#.*)?$/.test(result[start - 1])) result.splice(start, 0, "");
		}
		result.push(line);
		open = after(line, "");
		// A list over several lines may hold lines that start with a bracket.
		const plain = line.replace(/"(?:\\.|[^"\\])*"|'[^']*'/g, "").replace(/#.*$/, "");
		if (!open && !/^\s*\[\[?[^\][=]*\]\]?\s*$/.test(plain)) depth = Math.max(0, depth + (plain.match(/\[/g)?.length ?? 0) - (plain.match(/\]/g)?.length ?? 0));
	}
	return `${result.join("\n").trimEnd()}\n`;
}
