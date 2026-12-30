import { describe, expect, test } from "bun:test";
import { formatSql, type SqlOptions } from "@/lib/text/sql-format";

const sql = async (source: string, options: Partial<SqlOptions> = {}) => formatSql(source, { dialect: "auto", indent: 2, keywords: "upper", logic: "before", ...options });

describe("SQL formatter", () => {
	test("keeps comments and strings", async () => {
		const { text } = await sql("select a -- the key\nfrom t /* all */ where s = 'it''s  -- no comment'");
		expect(text).toBe("SELECT\n  a -- the key\nFROM\n  t /* all */\nWHERE\n  s = 'it''s  -- no comment'");
	});
	test("detects the database", async () => {
		expect((await sql("SELECT TOP 5 [Order ID] FROM [dbo].[My Table] WITH (NOLOCK)")).read).toBe("SQL Server (T-SQL)");
		expect((await sql("select data->>'x'::text from t where name ilike '%a%'")).read).toBe("PostgreSQL");
		expect((await sql("insert into t values (1) on duplicate key update n = 2")).read).toBe("MySQL");
	});
	test("PRIMARY KEY has one case in every dialect", async () => {
		const source = "create table t (id int primary key, b int references u(id), foreign key (b) references u(id), note text default 'primary key')";
		for (const dialect of ["sql", "postgresql", "plsql", "bigquery", "snowflake", "trino"] as const) {
			const { text } = await sql(source, { dialect });
			expect(text.replace(/\s+/g, " ")).toMatch(/PRIMARY KEY, b INT REFERENCES u \(id\), FOREIGN KEY \(b\) REFERENCES u \(id\), .*'primary key'/);
		}
	});
	test("DELIMITER marks of a mysql script survive", async () => {
		const { text, read } = await sql("DELIMITER //\ncreate procedure p() begin select 1; end //\ndelimiter ;\ncall p();");
		expect(read).toBe("MySQL");
		expect(text).toMatch(/^DELIMITER \/\/\n\nCREATE PROCEDURE p \(\) begin[\s\S]*END \/\/\n\nDELIMITER ;\n\nCALL p \(\);$/i);
	});
	test("explains a fault", async () => {
		expect(sql("select a from b where (c = 1")).rejects.toThrow("An opening bracket is never closed");
		expect(sql("select 'unterminated from t")).rejects.toThrow("Line 1, column 8");
		expect(sql("select {{ ref('orders') }}.id from t where (b = 1")).rejects.toThrow("An opening bracket is never closed");
	});
});
