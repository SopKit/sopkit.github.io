import { describe, expect, test } from "bun:test";
import { data } from "@/lib/engines/data.js";

type Item = { name: string; text?: string; html?: string; blob?: Blob };
const engine = data as Record<string, { fields: { name: string; type: string; default?: unknown; options?: string[] }[]; run: (values: Record<string, unknown>) => Promise<string | Item[]> }>;
/** Runs a tool with its own start values, as the page does. */
const run = async (id: string, values: Record<string, unknown> = {}) => {
	const start = Object.fromEntries(engine[id].fields.map((field) => [field.name, field.type === "file" ? [] : (field.default ?? "")]));
	const result = await engine[id].run({ ...start, ...values });
	return typeof result === "string" ? [{ name: "result", text: result }] : result;
};
const text = async (id: string, values?: Record<string, unknown>, name?: string) => {
	const items = await run(id, values);
	return (name ? items.find((item) => item.name === name) : items.find((item) => /\./.test(item.name) || item.name === "result") ?? items[0])?.text;
};
const file = (content: BlobPart, name = "data.csv") => new File([content], name);

describe("every tool runs with its own sample", () => {
	const skip = new Set(["csv-chart", "xlsx-to-csv", "xlsx-split-sheets", "vcard-merge"]);
	// These read or write XML with the browser's own parser.
	for (const id of ["xml-to-json", "json-to-xml", "kml-to-geojson", "xml-validator", "xpath-tester"]) skip.add(id);
	for (const [id, tool] of Object.entries(engine)) {
		if (!tool.run || skip.has(id) || id.startsWith("sqlite")) continue;
		test(id, async () => {
			if (tool.fields.some((field) => field.type === "file" && (field as { required?: boolean }).required)) return;
			const items = await run(id);
			expect(items.length).toBeGreaterThan(0);
			for (const item of items) expect(item.text ?? item.html ?? item.blob).toBeTruthy();
		});
	}
});

describe("CSV files keep their style and their values", () => {
	test("Windows-1252, semicolons and CRLF", async () => {
		const bytes = Uint8Array.from("name;city;code\r\nJos\xe9;K\xf6ln;007\r\n", (c) => c.charCodeAt(0));
		const [item] = await run("csv-formatter", { files: [file(bytes)] });
		expect(item.text).toBe("name;city;code\nJosé;Köln;007\n");
		expect(new Uint8Array(await item.blob!.arrayBuffer()).slice(0, 3)).toEqual(Uint8Array.of(0xef, 0xbb, 0xbf));
		expect(await text("csv-transpose", { files: [file(bytes)] })).toBe("name;José\r\ncity;Köln\r\ncode;007\r\n");
	});
	test("leading zeros and long numbers survive JSON, YAML, XML and Markdown", async () => {
		const input = "id,zip,price,ok\n12345678901234567890,00501,1.10,true\n2,10001,2,FALSE";
		expect(await text("csv-to-jsonl", { input })).toBe('{"id":"12345678901234567890","zip":"00501","price":1.10,"ok":true}\n{"id":"2","zip":"10001","price":2,"ok":false}\n');
		expect(await text("csv-to-yaml", { input })).toContain('id: "12345678901234567890"\n  zip: "00501"\n  price: "1.10"\n  ok: true');
		expect(await text("csv-to-xml", { input })).toContain("    <zip>00501</zip>");
		expect(await text("csv-to-markdown", { input })).toContain("| 12345678901234567890 | 00501 | 1.10 | true |");
	});
	test("a row that is too wide is named by its place in the file", async () => {
		expect(run("csv-to-yaml", { input: "a,b\n1,2\n\n3,4,5" })).rejects.toThrow("Row 4 has more cells");
		expect(await text("csv-to-jsonl", { input: "a,b\n1,2\n3" })).toBe('{"a":1,"b":2}\n{"a":3,"b":null}\n');
		expect(await text("csv-to-jsonl", { input: "a,b,\n1,2,\n" })).toBe('{"a":1,"b":2}\n');
	});
	test("tags for odd column names", async () => {
		const xml = await text("csv-to-xml", { input: "First name,2nd,First name!,xmlid\nA & B,<x>,c,d" });
		expect(xml).toContain("<First_name>A &amp; B</First_name>");
		expect(xml).toContain("<_2nd>&lt;x&gt;</_2nd>");
		expect(xml).toContain("<First_name_2>c</First_name_2>");
		expect(xml).toContain("<_xmlid>d</_xmlid>");
	});
	test("TSV and delimiters", async () => {
		expect(await text("tsv-to-csv", { input: 'a\tb\nx, y\t"q"' })).toBe('a,b\n"x, y",q\n');
		expect(run("tsv-to-csv", { input: "a b\n1 2" })).rejects.toThrow("no tab");
		expect(await text("csv-to-tsv", { input: "a;b\n1,5;2" })).toBe("a\tb\n1,5\t2\n");
		expect(await text("csv-delimiter-converter", { input: "a;b\n1,5;2", delimiter: "Comma" })).toBe('a,b\n"1,5",2\n');
	});
});

describe("CSV operations", () => {
	test("validator lists every problem with its row", async () => {
		const [result] = await run("csv-validator", { input: "id,name,Name,\n1,a,b,c\n2,a\n\n3,a,b,c,d" });
		expect(result.text).toBe('5 problems found\nColumns 2 and 3 are both called "Name".\nColumn 4 has no name.\nRow 3: 2 cells instead of 4.\nRow 5: 5 cells instead of 4.\n1 empty line inside the table.');
		expect((await run("csv-validator", { input: "a,b\n1,2" }))[0].text).toBe("No problems found. Every row has 2 cells.");
		expect(run("csv-validator", { input: 'a,b\n"1,2' })).rejects.toThrow("quotation mark");
	});
	test("split with a limit and a taken name", async () => {
		expect(await text("csv-split-column", { most: 2 })).toBe("id,name_1,name_2,city\n1,Ada,Lovelace,Oslo\n2,Lin,Chen,Paris\n3,Mary,Ann Smith,Rome\n");
		expect(await text("csv-split-column", { input: "a,a_1\nx-y,1", column: "a", separator: "Hyphen", keep: true })).toBe("a,a_1,a_2,a_1_2\nx-y,x,y,1\n");
	});
	test("merge skips empty cells", async () => {
		expect(await text("csv-merge-columns")).toBe("id,first,last,full name\n1,Ada,Lovelace,Ada Lovelace\n2,Lin,,Lin\n3,Mary,Smith,Mary Smith\n");
		expect(await text("csv-merge-columns", { remove: true })).toBe("id,full name\n1,Ada Lovelace\n2,Lin\n3,Mary Smith\n");
	});
	test("pivot adds without rounding noise and reads money", async () => {
		const input = "k,c,v\na,x,0.1\na,x,0.2\nb,y,\"$1,200\"\nb,x,";
		expect(await text("csv-pivot", { input, row: "k", column: "c", value: "v" })).toBe("k,x,y\na,0.3,0\nb,0,1200\n");
		expect(await text("csv-pivot", { input, row: "k", column: "c", value: "v", aggregate: "Average" })).toBe("k,x,y\na,0.15,\nb,,1200\n");
		expect(run("csv-pivot", { input: "k,c,v\na,x,1\na,x,2q", row: "k", column: "c", value: "v" })).rejects.toThrow('Row 3: "2q"');
	});
	test("join reports what did not match", async () => {
		const values = { input: "id,name\n1,Ada\n 2 ,Lin\n,None", rightInput: "id,name\n2,Design\n3,Ops\n,Nobody", leftKey: "id", rightKey: "id" };
		expect((await run("csv-join", values))[0].text).toContain("0 rows in the joined table");
		expect(await text("csv-join", { ...values, loose: true }, "joined.csv")).toBe("id,name,name_2\n\" 2 \",Lin,Design\n");
		expect(await text("csv-join", { ...values, loose: true, join: "Full outer" }, "joined.csv")).toBe("id,name,name_2\n1,Ada,\n\" 2 \",Lin,Design\n,None,\n3,,Ops\n,,Nobody\n");
	});
	test("cleaner", async () => {
		expect(await text("csv-cleaner", { names: "snake_case", dates: "Day first: 31/12/2026", numbers: true }, "cleaned.csv")).toBe("order_id,customer_name,order_date,total\n0017,Ada Lovelace,2026-01-05,1200.5\n0018,Lin Chen,2026-01-06,80\n");
	});
	test("analyzer keeps codes apart from numbers", async () => {
		const items = await run("csv-analyzer");
		expect(items.find((item) => item.name === "order")?.text).toContain("codes, not numbers");
		expect(items.find((item) => item.name === "amount")?.text).toContain("Mean: 598.9375");
		expect(items.find((item) => item.name === "date")?.text).toContain("From 2026-01-05 to 2026-01-09");
	});
	test("duplicates", async () => {
		const items = await run("csv-duplicates");
		expect(items[0].text).toBe("1 row repeats an earlier row. 2 rows remain.");
		expect(items.at(-1)?.text).toBe("row in the file,id,name,city\n4,1,Ada,Oslo\n");
	});
	test("YAML keeps the digits of the file", async () => {
		expect(await text("yaml-to-csv", { input: "- id: 007\n  big: 12345678901234567890\n  p: 1.10\n  t: [1, 2]\n  n: ~" })).toBe('id,big,p,t,n\n007,12345678901234567890,1.10,"[1,2]",\n');
	});
});

describe("JSON tools", () => {
	const input = '{"b":12345678901234567890,"a":{"d":1.0,"c":[]},"B":1}';
	test("sort", async () => {
		expect(await text("json-sort-keys", { input, indent: "One line" })).toBe('{"B":1,"a":{"c":[],"d":1.0},"b":12345678901234567890}');
		expect(await text("json-sort-keys", { input: '{"b":1,"A":2,"a10":3,"a2":4}', order: "Ignore capitals, 2 before 10", indent: "One line" })).toBe('{"A":2,"a2":4,"a10":3,"b":1}');
	});
	test("flatten and back", async () => {
		const flat = await text("json-flatten", { input });
		expect(JSON.parse(flat!)).toEqual({ b: 12345678901234567890, "a.d": 1, "a.c": [], B: 1 });
		expect(flat).toContain('"b": 12345678901234567890');
		expect((await text("json-unflatten", { input: flat }))!.replace(/\s/g, "")).toBe(input);
	});
	test("escape and unescape", async () => {
		expect(await text("json-escape", { input: 'a"b\\\né' })).toBe('"a\\"b\\\\\\né"');
		expect(await text("json-escape", { input: "é😀", ascii: true, quotes: false })).toBe("\\u00e9\\ud83d\\ude00");
		expect(await text("json-unescape", { input: 'say \\"hi\\"\\n\\u00e9 and "bare"' })).toBe('say "hi"\né and "bare"');
		expect(await text("json-unescape", { input: '"C:\\\\temp"' })).toBe("C:\\temp");
		expect(run("json-unescape", { input: "C:\\temp\\x" })).rejects.toThrow("not an escaped string");
	});
	test("errors name line and column", async () => {
		expect(run("json-flatten", { input: '{"a":1,\n}' })).rejects.toThrow("Line 2, column 1");
	});
	test("Markdown table", async () => {
		expect(await text("json-to-markdown-table", { input: '[{"a_b":1.50,"n":"x|y"},{"a_b":2,"z":[1]}]' })).toBe("| a\\_b | n | z |\n| ---: | --- | --- |\n| 1.50 | x\\|y |  |\n| 2 |  | \\[1\\] |\n");
	});
});

describe("numbers", () => {
	test("statistics against known values", async () => {
		const items = await run("statistics-calculator", { values: "2 4 4 4 5 5 7 9 100" });
		const all = items.map((item) => item.text).join("\n");
		expect(all).toContain("Mode: 4 (3 times)");
		expect(all).toContain("Median: 5");
		expect(all).toContain("First quartile: 4");
		expect(items.find((item) => item.name === "Outliers")?.text).toStartWith("100\n");
	});
	test("percentiles as in Excel", async () => {
		// PERCENTILE.INC({1,2,3,4},0.3) = 1.9 and PERCENTILE.EXC over 6,7,15,36,39,40,41,42,43,47,49 gives Q1 = 15.
		expect((await run("percentile-calculator", { values: "1 2 3 4", percentile: 30 }))[0].text).toBe("1.9");
		const quartiles = "6, 7, 15, 36, 39, 40, 41, 42, 43, 47, 49";
		expect((await run("percentile-calculator", { values: quartiles, percentile: 25, method: "Exclusive, as PERCENTILE.EXC" }))[0].text).toBe("15");
		expect((await run("percentile-calculator", { values: quartiles, percentile: 25 }))[0].text).toBe("25.5");
		expect((await run("percentile-calculator", { values: "15 20 35 40 50", percentile: 30, method: "Nearest rank" }))[0].text).toBe("20");
		expect((await run("percentile-calculator", { values: "1 2 3", percentile: 1, method: "Exclusive, as PERCENTILE.EXC" }))[0].text).toContain("not defined");
	});
});

describe("Excel to CSV", async () => {
	const { default: writeExcelFile } = await import("write-excel-file/node");
	const day = (iso: string) => new Date(iso);
	const book = await writeExcelFile([
		{
			sheet: "Orders",
			data: [
				["id", "zip", "day", "stamp", "time", "price", "share", "paid"],
				[1, "00501", { type: Date, value: day("2026-01-05T00:00:00Z"), format: "dd/mm/yyyy" }, { type: Date, value: day("2026-01-05T14:05:00Z"), format: "d mmm yyyy h:mm AM/PM" }, { type: Date, value: day("1899-12-30T14:05:00Z"), format: "h:mm" }, { type: Number, value: 0.1 + 0.2, format: "$#,##0.00" }, { type: Number, value: 0.256, format: "0%" }, true],
				[],
				[2, "x\"y", null, null, null, 1234.5, null, false],
			],
		},
		{ sheet: "Notes", data: [["a,b"], ["ünï"]] },
		{ sheet: "Empty", data: [[null]] },
	]).toBuffer();
	const files = [new File([new Uint8Array(book)], "book.xlsx")];
	test("stored values: ISO dates, full numbers, zeros kept, every sheet", async () => {
		const items = await run("xlsx-to-csv", { files });
		expect(items.map((item) => item.name)).toEqual(["Sheets", "Orders.csv", "Notes.csv"]);
		expect(items[1].text).toBe('id,zip,day,stamp,time,price,share,paid\r\n1,00501,2026-01-05,2026-01-05 14:05:00,14:05:00,0.3,0.256,TRUE\r\n,,,,,,,\r\n2,"x""y",,,,1234.5,,FALSE\r\n');
		expect(items[2].text).toBe('"a,b"\r\nünï\r\n');
		expect(items[0].text).toContain("Empty: no values");
	});
	test("as shown", async () => {
		const items = await run("xlsx-to-csv", { files, sheet: "Orders", cells: "As shown in Excel", delimiter: "Semicolon" });
		expect(items[1].text?.split("\r\n")[1]).toBe("1;00501;05/01/2026;5 Jan 2026 2:05 PM;14:05;$0.30;26%;TRUE");
		expect(run("xlsx-to-csv", { files, sheet: "Nope" })).rejects.toThrow("Available sheets: Orders, Notes, Empty");
	});
	test("CSV to Excel and back", async () => {
		const made = await run("csv-to-xlsx", { input: "code,n,ok\n007,1.5,true\n010,2,FALSE" });
		expect(made[0].text).toBe("2 rows and 3 columns\nNumber columns: n");
		const back = await run("xlsx-to-csv", { files: [new File([made[1].blob!], "t.xlsx")] });
		expect(back[1].text).toBe("code,n,ok\r\n007,1.5,TRUE\r\n010,2,FALSE\r\n");
	});
});

describe("charts", async () => {
	const { drawChart, histogramGroups, ticks } = await import("@/lib/csv/chart");
	const base = { labels: ["a", "b & c", "d"], values: [3, -1, 2.5], across: [1, 2, 3], labelName: "x", valueName: "y" };
	test("round steps", () => {
		expect(ticks(0, 97)).toEqual([0, 20, 40, 60, 80, 100]);
		expect(ticks(-0.3, 0.3)).toEqual([-0.4, -0.2, 0, 0.2, 0.4]);
		expect(ticks(5, 5).length).toBeGreaterThan(1);
	});
	test("every kind draws, without broken numbers", () => {
		for (const kind of ["Bar", "Line", "Scatter", "Histogram"] as const) {
			const svg = drawChart({ ...base, kind });
			expect(svg).toStartWith("<svg");
			expect(svg).not.toMatch(/NaN|Infinity|undefined/);
			expect(drawChart({ ...base, kind, values: [7], labels: ["only"], across: [2] })).not.toMatch(/NaN|Infinity|undefined/);
		}
		expect(drawChart({ ...base, kind: "Bar" })).toContain("b &amp; c");
		expect(drawChart({ ...base, kind: "Pie", values: [1, 1, 2] })).toContain("(50.0%)");
		expect(() => drawChart({ ...base, kind: "Pie" })).toThrow("negative");
	});
	test("histogram counts every value once", () => {
		const groups = histogramGroups([1, 2, 2, 3, 10, 10]);
		expect(groups.reduce((sum, group) => sum + group.count, 0)).toBe(6);
	});
});
