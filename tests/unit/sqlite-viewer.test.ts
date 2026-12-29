import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import initSqlJs from "sql.js";
import { openSession, SAMPLE_SQL } from "@/lib/engines/sqlite-session.js";

const SQL = await initSqlJs();

/** A file written by another SQLite build (the one in Bun), not by sql.js. */
function library(): Uint8Array {
	const db = new Database(":memory:");
	db.run("CREATE TABLE authors(id INTEGER PRIMARY KEY, name TEXT NOT NULL, born INTEGER)");
	db.run("CREATE TABLE books(id INTEGER PRIMARY KEY, title TEXT, price REAL, cover BLOB)");
	db.run("CREATE TABLE codes(code TEXT PRIMARY KEY, n INTEGER) WITHOUT ROWID");
	db.run("CREATE VIEW cheap AS SELECT title FROM books WHERE price < 6");
	db.run('CREATE TABLE "odd ""name"(rowid TEXT, "a b" TEXT)');
	db.run("INSERT INTO authors VALUES (1,'Austen',1775),(2,'Premchand',1880)");
	db.run("INSERT INTO codes VALUES ('00501', 9007199254740993)");
	db.run(`INSERT INTO "odd ""name" VALUES ('x','y')`);
	for (let i = 1; i <= 250; i++) db.run("INSERT INTO books VALUES (?,?,?,?)", [i, i === 7 ? null : `Book ${i}`, i / 4, i === 1 ? new Uint8Array([137, 80, 78, 71]) : null]);
	return db.serialize();
}

const reopen = (bytes: Uint8Array) => Database.deserialize(bytes);
// biome-ignore lint/suspicious/noExplicitAny: the engine is plain JavaScript
const open = (bytes?: Uint8Array) => openSession(SQL, bytes) as any;

describe("SQLite viewer", () => {
	test("lists tables, views, columns and row counts", () => {
		const schema = open(library()).schema();
		const books = schema.find((item: { name: string }) => item.name === "books");
		expect(books.count).toBe(250);
		expect(books.columns.map((column: { name: string }) => column.name)).toEqual(["id", "title", "price", "cover"]);
		expect(schema.find((item: { name: string }) => item.name === "codes").editable).toBe(false);
		expect(schema.find((item: { name: string }) => item.name === "cheap").type).toBe("view");
	});

	test("pages, sorts and searches; big numbers, NULL and BLOB stay what they are", () => {
		const db = open(library());
		const page = db.rows({ table: "books", offset: 200, limit: 100 });
		expect(page.total).toBe(250);
		expect(page.rows).toHaveLength(50);
		expect(db.rows({ table: "books", sort: "price", descending: true, limit: 1 }).rows[0][0]).toBe(250);
		expect(db.rows({ table: "books", search: "book 25", limit: 100 }).total).toBe(2);
		const first = db.rows({ table: "books", limit: 7 }).rows;
		expect(first[0][3]).toEqual({ blob: 4, start: "89504e47" });
		expect(first[6][1]).toBeNull();
		expect(db.rows({ table: "codes" }).rows).toEqual([["00501", "9007199254740993"]]);
	});

	test("an edited file opens in another SQLite with the new values", () => {
		const db = open(library());
		db.setCell({ table: "authors", id: 2, column: "born", value: "1881" });
		db.setCell({ table: "authors", id: 1, column: "name", value: "O'Brien; DROP TABLE authors" });
		db.setCell({ table: 'odd "name', id: 1, column: "a b", value: "z" });
		db.deleteRow({ table: "books", id: 250 });
		db.query({ sql: "INSERT INTO authors VALUES (3, 'Shelley', 1797); UPDATE books SET price = 1 WHERE id = 1" });
		const after = reopen(db.file());
		expect(after.query("SELECT name, born, typeof(born) AS kind FROM authors ORDER BY id").values()).toEqual([
			["O'Brien; DROP TABLE authors", 1775, "integer"],
			["Premchand", 1881, "integer"],
			["Shelley", 1797, "integer"],
		]);
		expect(after.query("SELECT count(*), sum(price) FROM books").values()).toEqual([[249, 7781.25 - 0.25 + 1]]);
		expect(after.query('SELECT "a b" FROM "odd ""name"').values()).toEqual([["z"]]);
		expect(after.query("PRAGMA integrity_check").values()).toEqual([["ok"]]);
	});

	test("rules of the table still count", () => {
		const db = open(library());
		expect(() => db.setCell({ table: "authors", id: 1, column: "name", value: null })).toThrow(/NOT NULL/);
		expect(() => db.setCell({ table: "codes", id: 1, column: "n", value: "1" })).toThrow(/no row numbers/);
	});

	test("reports each result, the number of changes and the failing statement", () => {
		const db = open();
		db.query({ sql: SAMPLE_SQL });
		const run = db.query({ sql: "SELECT count(*) FROM books; SELECT author FROM book_list WHERE title = 'Emma'; UPDATE books SET year = year + 1" });
		expect(run.resultSets.map((set: { rows: unknown[] }) => set.rows)).toEqual([[[6]], [["Jane Austen"]]]);
		expect(run.changes).toBe(6);
		expect(() => db.query({ sql: "SELECT 1; SELECT * FROM missing" })).toThrow("Statement 2: no such table: missing");
	});

	test("a CSV becomes a table with number columns, and codes stay text", () => {
		const db = open();
		const { table, rows } = db.importCsv({ name: "my sales (2).csv", text: "\ufeffsku,qty,price,sku\n007,3,1.5,a\n012,,2,\"b, c\"\n" });
		expect([table, rows]).toEqual(["my_sales_2", 2]);
		expect(db.query({ sql: "SELECT sku, sum(qty), sum(price), sku_2, typeof(qty) FROM my_sales_2 GROUP BY sku" }).resultSets[0].rows).toEqual([
			["007", 3, 1.5, "a", "integer"],
			["012", null, 2, "b, c", "null"],
		]);
		expect(db.tableCsv({ table })).toBe('sku,qty,price,sku_2\r\n007,3,1.5,a\r\n012,,2,"b, c"');
		expect(() => db.importCsv({ name: "x.csv", text: "a\n1,2" })).toThrow(/more cells/);
		expect(db.schema()).toHaveLength(1);
	});

	test("an open transaction can be taken back in a later run", () => {
		const db = open();
		db.query({ sql: SAMPLE_SQL });
		db.query({ sql: "BEGIN; DELETE FROM books" });
		expect(() => db.file()).toThrow(/transaction is still open/);
		db.query({ sql: "ROLLBACK" });
		expect(db.query({ sql: "SELECT count(*) FROM books" }).resultSets[0].rows).toEqual([[6]]);
		expect(db.file()).toBeInstanceOf(Uint8Array);
	});

	test("something that is not a database is refused in plain words", () => {
		expect(() => open(new TextEncoder().encode("just some text ".repeat(100)))).toThrow(/not a SQLite 3 database/);
	});
});
