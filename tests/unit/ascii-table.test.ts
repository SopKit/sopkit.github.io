import { describe, expect, it } from "bun:test";
import { ASCII_ROWS, searchAscii } from "@/lib/dev/ascii";

const codes = (query: string) => searchAscii(query).map((row) => row.code);

describe("ASCII table", () => {
	it("has 128 rows, 33 control codes and 95 printable characters", () => {
		expect(ASCII_ROWS).toHaveLength(128);
		expect(ASCII_ROWS.filter((row) => row.group === "control")).toHaveLength(33);
	});
	it("matches RFC 20 for known codes", () => {
		expect(ASCII_ROWS[65]).toMatchObject({ symbol: "A", hex: "41", octal: "101", binary: "01000001", html: "&#65;" });
		expect(ASCII_ROWS[97]).toMatchObject({ symbol: "a", hex: "61", octal: "141", binary: "01100001" });
		expect(ASCII_ROWS[27]).toMatchObject({ symbol: "ESC", ctrl: "^[", hex: "1B" });
		expect(ASCII_ROWS[127]).toMatchObject({ symbol: "DEL", ctrl: "^?" });
		expect(ASCII_ROWS[3].ctrl).toBe("^C");
		expect(ASCII_ROWS[38].html).toBe("&amp;");
	});
	it("finds a character, code, escape or name", () => {
		expect(codes("A")).toEqual([65]);
		expect(codes("0x41")).toEqual([65]);
		expect(codes("65")).toEqual([65]);
		expect(codes("01000001")).toEqual([65]);
		expect(codes("\\101")).toEqual([65]);
		expect(codes("\\n")).toEqual([10]);
		expect(codes("^C")).toEqual([3]);
		expect(codes("esc")[0]).toBe(27);
		expect(codes("bracket")).toEqual([91, 93, 123, 125]);
		expect(codes(" ")).toEqual([32]);
		expect(codes("5")).toEqual([5, 53]);
	});
});
