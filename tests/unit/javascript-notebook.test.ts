import { describe, expect, test } from "bun:test";
import { fromHash, prepareCell, readNotebook, RUNTIME, sessionPage, toHash } from "@/lib/dev/notebook";

/** Runs cells one after the other in a real worker, as the page does. */
async function runCells(...cells: string[]): Promise<string[]> {
	const worker = new Worker(URL.createObjectURL(new Blob([RUNTIME], { type: "text/javascript" })));
	const lines: string[] = [];
	try {
		for (const [index, code] of cells.entries()) {
			const label = `notebook-cell-${index + 1}`;
			const source = await prepareCell(code, label);
			await new Promise<void>((resolve) => {
				worker.onmessage = ({ data }) => {
					if (data.kind === "done") resolve();
					else lines.push(`${data.kind}: ${data.kind === "table" ? JSON.stringify([data.columns, ...data.rows]) : data.text}`);
				};
				worker.postMessage({ cell: String(index), label, source });
			});
		}
	} finally {
		worker.terminate();
	}
	return lines;
}

describe("notebook cells", () => {
	test("show the value of the last expression", async () => {
		expect(await runCells("42 * 2 + 100")).toEqual(["result: 184"]);
		expect(await runCells("const a = [3, 1, 2];\na.toSorted(); // sorted")).toEqual(["result: [1, 2, 3]"]);
		expect(await runCells("const a = 1;")).toEqual([]);
		expect(await runCells("'text'")).toEqual(['result: "text"']);
	});

	test("share variables, functions and classes, with later changes", async () => {
		expect(await runCells("let n = 0; const { a, b: [c = 5, ...rest] } = { a: 1, b: [undefined, 7, 8] };\nfunction add() { n += 1 }\nclass Dog { name = 'Rex' }", "add(); add(); n = n * 10", "console.log(n, a, c, rest, new Dog())")).toEqual(["result: 20", 'log: 20 1 5 [7, 8] Dog { name: "Rex" }']);
	});

	test("keep a const constant in later cells", async () => {
		expect((await runCells("const limit = 3", "limit = 4"))[0]).toStartWith("error: TypeError");
	});

	test("let a cell run again", async () => {
		expect(await runCells("const x = 1; x", "const x = 2; x")).toEqual(["result: 1", "result: 2"]);
	});

	test("wait for promises", async () => {
		expect(await runCells("const wait = ms => new Promise(done => setTimeout(done, ms));\nawait wait(5);\n(await Promise.all([1, 2])).length")).toEqual(["result: 2"]);
	});

	test("print tables and nested data", async () => {
		expect(await runCells("console.table([{ a: 1, b: 'x' }, { a: 2, c: true }])")).toEqual(['table: [["","a","b","c"],["0","1","x",""],["1","2","","true"]]']);
		expect(await runCells("const o = { list: new Set([1n]), map: new Map([['k', null]]) }; o.self = o; o")).toEqual(['result: { list: Set(1) { 1n }, map: Map(1) { "k" => null }, self: [circular] }']);
	});

	test("report errors with the message", async () => {
		expect((await runCells("\nnull.x"))[0]).toStartWith("error: TypeError");
		expect(prepareCell("let a = ;", "c")).rejects.toThrow("(line 1)");
		expect(prepareCell('import x from "y"', "c")).rejects.toThrow("await import");
	});

	test("stop printing after 1,000 lines", async () => {
		expect(await runCells("for (let i = 0; i < 5000; i++) console.log(i)")).toHaveLength(1001);
	});
});

describe("notebook files and links", () => {
	test("keep every script and emoji in a link", () => {
		const cells = ["'नमस्ते ✨'", "// two\nx < 1 && y"];
		expect(fromHash(`#${toHash(cells)}`)).toEqual(cells);
		expect(toHash(cells)).toMatch(/^nb=[\w-]+$/);
	});

	test("still open links of the earlier format", () => {
		expect(fromHash(`#${btoa('{"cells":[{"code":"1 + 1"}]}')}`)).toEqual(["1 + 1"]);
		expect(fromHash("#faq")).toBeNull();
	});

	test("read Jupyter files", () => {
		expect(readNotebook(JSON.stringify({ nbformat: 4, cells: [{ cell_type: "markdown", source: ["# Title\n", "text"] }, { cell_type: "code", source: ["let a = 1\n", "a"] }] }))).toEqual(["// # Title\n// text", "let a = 1\na"]);
		expect(() => readNotebook("{}")).toThrow("no cells");
	});

	test("the frame blocks the network by default", () => {
		expect(sessionPage(false)).toContain("connect-src data: blob:\"");
		expect(sessionPage(true)).toContain("connect-src data: blob: https: http:");
		expect(sessionPage(false).match(/<\/script>/g)).toHaveLength(1);
	});
});
