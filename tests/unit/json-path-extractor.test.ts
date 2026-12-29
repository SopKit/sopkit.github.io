import { describe, expect, it } from "bun:test";
import { formatPath, listPaths, parseJson, queryJsonPath, stringifyJson } from "@/lib/dev/jsonpath";

// The bookstore document and expected results are from RFC 9535 section 1.5 and table 2.
const store = {
	store: {
		book: [
			{ category: "reference", author: "Nigel Rees", title: "Sayings of the Century", price: 8.95 },
			{ category: "fiction", author: "Evelyn Waugh", title: "Sword of Honour", price: 12.99 },
			{ category: "fiction", author: "Herman Melville", title: "Moby Dick", isbn: "0-553-21311-3", price: 8.99 },
			{ category: "fiction", author: "J. R. R. Tolkien", title: "The Lord of the Rings", isbn: "0-395-19395-8", price: 22.99 },
		],
		bicycle: { color: "red", price: 399 },
	},
};
const values = (query: string, data: unknown = store) => queryJsonPath(data, query).nodes.map((node) => node.value);
const paths = (query: string, data: unknown = store) => queryJsonPath(data, query).nodes.map((node) => formatPath(node.path));

describe("JSONPath, RFC 9535 bookstore examples", () => {
	it("selects authors with a wildcard and with descent", () => {
		const authors = ["Nigel Rees", "Evelyn Waugh", "Herman Melville", "J. R. R. Tolkien"];
		expect(values("$.store.book[*].author")).toEqual(authors);
		expect(values("$..author")).toEqual(authors);
	});
	it("selects the third, the last and the first two books", () => {
		expect(paths("$..book[2]")).toEqual(["$.store.book[2]"]);
		expect(paths("$..book[-1]")).toEqual(["$.store.book[3]"]);
		expect(paths("$..book[0,1]")).toEqual(["$.store.book[0]", "$.store.book[1]"]);
		expect(paths("$..book[:2]")).toEqual(["$.store.book[0]", "$.store.book[1]"]);
	});
	it("filters by existence and by price", () => {
		expect(paths("$..book[?@.isbn]")).toEqual(["$.store.book[2]", "$.store.book[3]"]);
		expect(paths("$..book[?@.price<10]")).toEqual(["$.store.book[0]", "$.store.book[2]"]);
		expect(values("$..book[?(@.price < 10 && @.category == 'fiction')].title")).toEqual(["Moby Dick"]);
	});
	it("finds every price and visits every member value and array element", () => {
		expect([...values("$.store..price")].sort()).toEqual([12.99, 22.99, 399, 8.95, 8.99]);
		expect(values("$..*")).toHaveLength(27);
	});
});

describe("JSONPath, RFC 9535 section 2 tables", () => {
	const letters = ["a", "b", "c", "d", "e", "f", "g"];
	it("slices like table 9", () => {
		expect(values("$[1:3]", letters)).toEqual(["b", "c"]);
		expect(values("$[5:]", letters)).toEqual(["f", "g"]);
		expect(values("$[1:5:2]", letters)).toEqual(["b", "d"]);
		expect(values("$[5:1:-2]", letters)).toEqual(["f", "d"]);
		expect(values("$[::-1]", letters)).toEqual(["g", "f", "e", "d", "c", "b", "a"]);
	});
	it("filters like table 12", () => {
		const data = { a: [3, 5, 1, 2, 4, 6, { b: "j" }, { b: "k" }, { b: {} }, { b: "kilo" }], o: { p: 1, q: 2, r: 3, s: 5, t: { u: 6 } }, e: "f" };
		expect(values("$.a[?@.b == 'kilo']", data)).toEqual([{ b: "kilo" }]);
		expect(values("$.a[?@>3.5]", data)).toEqual([5, 4, 6]);
		expect(values("$.a[?@<2 || @.b == \"k\"]", data)).toEqual([1, { b: "k" }]);
		expect(values("$.a[?match(@.b, \"[jk]\")]", data)).toEqual([{ b: "j" }, { b: "k" }]);
		expect(values("$.a[?search(@.b, \"[jk]\")]", data)).toEqual([{ b: "j" }, { b: "k" }, { b: "kilo" }]);
		expect(values("$.o[?@>1 && @<4]", data)).toEqual([2, 3]);
	});
	it("does not treat length or inherited names as properties", () => {
		expect(values("$.length", letters)).toEqual([]);
		expect(values("$.constructor", {})).toEqual([]);
		expect(values("$[?length(@) > 3]", ["abc", "abcd"])).toEqual(["abcd"]);
	});
});

describe("JSONPath errors and extras", () => {
	it("says what to write instead of common non-standard syntax", () => {
		expect(() => queryJsonPath({}, "store.book")).toThrow("starts with $");
		expect(() => queryJsonPath({}, "$.a[(@.length-1)]")).toThrow("use [-1]");
		expect(() => queryJsonPath({}, "$.a[?@.b =~ /x/]")).toThrow("match(");
		expect(() => queryJsonPath({}, "$.a[?@.b = 1]")).toThrow("Use ==");
		expect(() => queryJsonPath({}, "$.a[name]")).toThrow("in quotes");
	});
	it("accepts hyphens in names only when lenient, and says so", () => {
		expect(() => queryJsonPath({ "first-name": 1 }, "$.first-name")).toThrow();
		const result = queryJsonPath({ "first-name": 1 }, "$.first-name", { lenient: true });
		expect(result.nodes[0].value).toBe(1);
		expect(result.notes[0]).toContain("['first-name']");
	});
	it("writes normalized paths and JSON Pointers with their own escapes", () => {
		expect(formatPath(["a b", 0, "it's"], "normalized")).toBe("$['a b'][0]['it\\'s']");
		expect(formatPath(["a b", 0, "ok"], "dot")).toBe("$['a b'][0].ok");
		// RFC 6901 section 5: "a/b" is /a~1b and "m~n" is /m~0n.
		expect(formatPath(["a/b"], "pointer")).toBe("/a~1b");
		expect(formatPath(["m~n"], "pointer")).toBe("/m~0n");
		expect(formatPath([], "pointer")).toBe("");
	});
	it("lists every path, only leaves, or one line per shape", () => {
		const data = { users: [{ id: 1, tags: [] }, { id: "x" }] };
		expect(listPaths(data).rows.map((row) => row.path)).toEqual(["$", "$.users", "$.users[0]", "$.users[0].id", "$.users[0].tags", "$.users[1]", "$.users[1].id"]);
		expect(listPaths(data, { leavesOnly: true }).rows.map((row) => row.path)).toEqual(["$.users[0].id", "$.users[0].tags", "$.users[1].id"]);
		const shape = listPaths(data, { collapseIndexes: true, leavesOnly: true }).rows;
		expect(shape.map(({ path, type, count }) => [path, type, count])).toEqual([["$.users[*].id", "number or string", 2], ["$.users[*].tags", "array", 1]]);
	});
	it("keeps long whole numbers exact", () => {
		const { data } = parseJson('{"id": 1234567890123456789, "n": 1.5}');
		expect(stringifyJson(data)).toBe('{"id":1234567890123456789,"n":1.5}');
		expect(values("$[?@ == 1234567890123456789]", data)).toHaveLength(1);
	});
});
