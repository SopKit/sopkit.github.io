import { describe, expect, test } from "bun:test";
import { chosenNames, columnsOf, columnsOfText, fitColumn, guessColumn, toggleName, type ColumnRequest } from "../../src/lib/csv/column-choice";
import { data } from "../../src/lib/engines/data.js";

const source = { file: "files", text: "input" };
const ask = (more: Partial<ColumnRequest>): ColumnRequest => ({ ...source, ...more });
const orders = columnsOfText('Order ID;City;Customer;Rep;Total\n1;Pune;"Rao; Asha";North;1,50\n2;Delhi;Lee Chen;North;2,25\n3;Agra;Mo Ali;South;9,00')!;

describe("column names of the visitor's table", () => {
	test("come from the file, also when it is larger than the part that is read", async () => {
		expect(orders.names).toEqual(["Order ID", "City", "Customer", "Rep", "Total"]);
		expect(orders.isNumber).toEqual([true, false, false, false, true]);
		const long = `नाम,Note,Amount\n${'गीता,"two\nlines, ""quoted""",12\n'.repeat(12000)}`;
		const file = new File([long], "big.csv");
		expect(file.size).toBeGreaterThan(300_000);
		expect((await columnsOf(file, ""))?.names).toEqual(["नाम", "Note", "Amount"]);
		expect((await columnsOf(undefined, long))?.isNumber).toEqual([false, false, true]);
	});

	test("leave out names that a tool could not find", () => {
		expect(columnsOfText("a,,A,b\n1,2,3,4")?.names).toEqual(["a", "b"]);
		expect(columnsOfText("  ")).toBeNull();
	});

	test("no table in an Excel file", async () => {
		expect(await columnsOf(new File([new Uint8Array([0x50, 0x4b, 3, 4, 0, 0])], "a.csv"), "x,y\n1,2")).toBeNull();
	});
});

describe("the column a field starts with", () => {
	test("fits what the field is for", () => {
		expect(guessColumn(orders, "text")).toBe("City");
		expect(guessColumn(orders, "parts")).toBe("Customer");
		expect(guessColumn(orders, "groups", ["City"])).toBe("Rep");
		expect(guessColumn(orders, "number")).toBe("Total");
		const places = columnsOfText("Belongs to,Flat no,Shop Latitude,Shop Longitude\na,1,2,3")!;
		expect(guessColumn(places, "latitude")).toBe("Shop Latitude");
		expect(guessColumn(places, "longitude")).toBe("Shop Longitude");
		expect(guessColumn(orders, "latitude")).toBe("");
	});

	test("a name that the table has stays, in the spelling of the table", () => {
		expect(fitColumn("customer", ask({ guess: "text" }), orders)).toBe("Customer");
		expect(fitColumn("name", ask({ guess: "text" }), orders)).toBe("City");
		expect(fitColumn("", ask({ optional: true }), orders)).toBe("");
		expect(fitColumn("height", ask({ optional: true }), orders)).toBe("");
	});

	test("two tables start with a key they share", () => {
		const people = columnsOfText("id,name,email\n1,Ada,a@x")!;
		const teams = columnsOfText("Email,team\na@x,Design")!;
		expect(fitColumn("id", ask({ guess: "shared" }), people, [], teams)).toBe("email");
		expect(fitColumn("person", ask({ guess: "shared" }), teams, [], people)).toBe("Email");
		const other = columnsOfText("person,team\n1,Design")!;
		expect(fitColumn("id", ask({ guess: "shared" }), people, [], other)).toBe("id");
	});

	test("a list keeps the names that fit", () => {
		expect(fitColumn("first\nlast", ask({ many: true }), orders)).toBe("");
		expect(fitColumn("city, Total", ask({ many: true }), orders)).toBe("city, Total");
		expect(fitColumn("city\nzip", ask({ many: true }), orders)).toBe("City");
		expect(fitColumn("team", ask({ many: true, guess: "text" }), orders)).toBe("City\nCustomer\nRep");
	});

	test("buttons add a name and take it out", () => {
		expect(toggleName("", "City", orders.names)).toBe("City");
		expect(toggleName("city, Total", "Rep", orders.names)).toBe("city\nTotal\nRep");
		expect(toggleName("city, Total", "City", orders.names)).toBe("Total");
		expect(chosenNames("last, first\nage", ["last, first", "age"])).toEqual(["last, first", "age"]);
	});
});

test("every field for a column fits the example of its tool", () => {
	const tools = data as Record<string, { fields?: { name: string; default?: unknown; columns?: ColumnRequest }[] }>;
	let count = 0;
	for (const [id, tool] of Object.entries(tools)) {
		for (const field of tool.fields ?? []) {
			if (!field.columns) continue;
			count++;
			const textOf = (name: string) => String(tool.fields!.find((other) => other.name === name)?.default ?? "");
			const { text, file, other } = field.columns;
			expect(tool.fields!.some(({ name }) => name === file), id).toBe(true);
			const table = columnsOfText(textOf(text))!;
			expect(fitColumn(String(field.default), field.columns, table, [], other ? columnsOfText(textOf(other.text)) : null), `${id} ${field.name}`).toBe(String(field.default));
		}
	}
	expect(count).toBe(15);
});
