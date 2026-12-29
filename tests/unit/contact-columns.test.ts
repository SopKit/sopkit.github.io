import { describe, expect, test } from "bun:test";
import { data } from "@/lib/engines/data.js";

type Item = { name: string; text: string };
const tools = data as unknown as Record<string, { fields: { name: string; default?: unknown }[]; run: (values: Record<string, unknown>) => Promise<Item[]> }>;
const run = (id: string, input: string, more: Record<string, unknown> = {}) => tools[id].run({ ...Object.fromEntries(tools[id].fields.map((field) => [field.name, field.default ?? ""])), files: [], input, ...more });
const lines = (item: Item) => item.text.trim().split("\r\n");

describe("contacts from a table", () => {
	test("plain headings", async () => {
		const [file, note] = await run("csv-to-vcard", "Name,Mobile Number,E-mail,City\nPriya Anand Rao,+91 98765 43210,priya@example.com,Pune\n,,,");
		expect(lines(file)).toEqual(["BEGIN:VCARD", "VERSION:3.0", "FN:Priya Anand Rao", "N:Rao;Priya Anand;;;", "EMAIL:priya@example.com", "TEL:+91 98765 43210", "END:VCARD"]);
		expect(note.text).toBe("1 contact written\n1 row without a name or number left out\nColumns that were not used: city");
	});
	test("Google and Outlook exports", async () => {
		const [google] = await run("csv-to-vcard", "First Name,Middle Name,Last Name,Organization Name,Organization Title,Notes,E-mail 1 - Label,E-mail 1 - Value,Phone 1 - Label,Phone 1 - Value,Phone 2 - Value\nAda,King,Lovelace,Workshop,Engineer,\"a, b\",* Work,a@example.com ::: b@example.com,Mobile,+44 1,+44 2");
		expect(lines(google)).toEqual(["BEGIN:VCARD", "VERSION:3.0", "FN:Ada King Lovelace", "N:Lovelace;Ada;King;;", "EMAIL:a@example.com", "EMAIL:b@example.com", "TEL:+44 1", "TEL:+44 2", "ORG:Workshop", "TITLE:Engineer", "NOTE:a\\, b", "END:VCARD"]);
		const [outlook] = await run("csv-to-vcard", "First Name,Last Name,Company,Business Fax,Business Phone,Mobile Phone,E-mail Address\nLin,Chen,Atelier,99,1,2,lin@example.com");
		expect(lines(outlook).filter((line) => /^(?:TEL|ORG|EMAIL)/.test(line))).toEqual(["EMAIL:lin@example.com", "TEL:1", "TEL:2", "ORG:Atelier"]);
	});
	test("only a number, a damaged number, and no fitting column", async () => {
		expect(lines((await run("csv-to-vcard", "phone\n12345"))[0])[2]).toBe("FN:12345");
		await expect(run("csv-to-vcard", "name,phone\nA,9.19877E+11")).rejects.toThrow("Row 2: 9.19877E+11 was shortened by a spreadsheet");
		await expect(run("csv-to-vcard", "x,y\n1,2")).rejects.toThrow("The table has: x, y");
	});
	test("there and back", async () => {
		const table = "full_name,given_name,family_name,email,phone,organization,note\r\nAda Lovelace,Ada,Lovelace,a@example.com; b@example.com,1; 2,Workshop,Hi";
		const [card] = await run("csv-to-vcard", table);
		expect((await run("vcard-to-csv", card.text))[0].text).toBe(table);
	});
});

describe("events from a table", () => {
	const dates = async (input: string, more = {}) => lines((await run("csv-to-ics", input, more))[0]).filter((line) => /^(?:DTSTART|DTEND|SUMMARY)/.test(line));
	test("Google Calendar columns", async () => {
		const table = "Subject,Start Date,Start Time,End Date,End Time,All Day Event\nExam,05/01/2027,10:00 AM,05/01/2027,1:30 PM,False\nTrip,30/01/2027,,31/01/2027,,True";
		expect(await dates(table)).toEqual(["SUMMARY:Exam", "DTSTART:20270105T100000", "DTEND:20270105T133000", "SUMMARY:Trip", "DTSTART;VALUE=DATE:20270130", "DTEND;VALUE=DATE:20270201"]);
		expect((await dates(table, { dates: "Month first: 12/31/2026" }))[1]).toBe("DTSTART:20270501T100000");
	});
	test("own columns and simple times", async () => {
		expect(await dates("summary,start,end\nA,2027-01-08T10:00:00Z,2027-01-08T11:00:00Z\nB,2027-01-08 09:30,\nC,2027-01-08,2027-01-10")).toEqual(["SUMMARY:A", "DTSTART:20270108T100000Z", "DTEND:20270108T110000Z", "SUMMARY:B", "DTSTART:20270108T093000", "SUMMARY:C", "DTSTART;VALUE=DATE:20270108", "DTEND;VALUE=DATE:20270110"]);
		await expect(dates("title,date\nA,soon")).rejects.toThrow('Row 2: "soon" could not be read as a date');
		await expect(dates("a,b\n1,2")).rejects.toThrow("needs a column for the title");
	});
});
