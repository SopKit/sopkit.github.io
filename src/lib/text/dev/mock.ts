/** Invented rows for tests. Addresses use names that RFC 2606 reserves, so no message reaches a person. */
import { randomInt, randomUnit } from "./mock-random";
import { COLUMN_KINDS } from "./options";

const GIVEN = "Aarav Aditi Alice Amara Ana Arjun Asha Ben Carlos Chen Clara Daniel Diya Elena Emma Fatima Felix Grace Hana Ibrahim Ines Isha Ivan Jack Jamal Julia Kabir Kavya Leo Lina Lucas Maria Maya Mei Mia Mohan Nadia Nikhil Nina Noah Olga Omar Paula Priya Rahul Rosa Sam Sara Sofia Tara Tomas Vikram Wei Yara Yusuf Zoe".split(" ");
const FAMILY = "Adams Ahmed Banerjee Becker Brown Carter Chopra Costa Diaz Evans Fernandes Fischer Garcia Gupta Haddad Hughes Iyer Jensen Jones Kapoor Khan Kim Kumar Lee Lopez Martin Mehta Mendes Moreau Nair Nguyen Novak Okafor Patel Perez Rao Reddy Rossi Santos Schmidt Sharma Silva Singh Smith Tanaka Taylor Verma Walker Wang Weber Wilson Yadav Young Zhang".split(" ");
const PLACES = "Austin,United States|Bengaluru,India|Berlin,Germany|Bogota,Colombia|Cairo,Egypt|Cape Town,South Africa|Chennai,India|Delhi,India|Dubai,United Arab Emirates|Dublin,Ireland|Hanoi,Vietnam|Istanbul,Turkey|Jakarta,Indonesia|Kolkata,India|Lagos,Nigeria|Lima,Peru|Lisbon,Portugal|London,United Kingdom|Madrid,Spain|Manila,Philippines|Mexico City,Mexico|Mumbai,India|Nairobi,Kenya|Oslo,Norway|Paris,France|Pune,India|Ranchi,India|Rome,Italy|Seoul,South Korea|Singapore,Singapore|Sydney,Australia|Tokyo,Japan|Toronto,Canada|Warsaw,Poland".split("|").map((place) => place.split(","));
const FIRMS = "Amber Atlas Beacon Birch Cobalt Copper Delta Ember Falcon Granite Harbor Indigo Juniper Lantern Maple Meridian Northwind Orbit Pine Quartz River Saffron Summit Tamarind Willow".split(" ");
const FORMS = "Foods Labs Logistics Media Motors Software Studio Supplies Systems Traders".split(" ");
const WORDS = "amber basket bridge candle canvas cloud copper corner fabric garden handle island kettle ladder lemon letter market mirror needle orange paper pencil pepper pocket ribbon river silver stone sugar table thread ticket timber tunnel velvet window winter".split(" ");

type Row = { given: string; family: string; place: string[] };
type Maker = (row: Row, index: number, random: () => number) => string | number | boolean;

function maker(kind: string, line: string): Maker {
	const text = kind.trim();
	const key = text.toLowerCase();
	const range = /^(integer|decimal|date|time)\b\s*(?:(\S+)\s+to\s+(\S+))?$/i.exec(key);
	if (range) {
		const [, type, from, to] = range;
		if (type === "date" || type === "time") {
			const start = Date.parse(from ?? "2025-01-01");
			const end = Date.parse(to ?? "2026-12-31");
			if (!(start <= end)) throw new Error(`"${line}" needs two dates such as 2025-01-01 to 2025-12-31.`);
			return (_, __, random) => {
				const day = start + randomInt(random, Math.floor((end - start) / 86_400_000) + 1) * 86_400_000;
				return type === "date" ? new Date(day).toISOString().slice(0, 10) : new Date(day + randomInt(random, 86_400) * 1000).toISOString().replace(".000", "");
			};
		}
		const low = Number(from ?? (type === "integer" ? 1 : 0));
		const high = Number(to ?? (type === "integer" ? 100 : 10));
		if (!(low <= high)) throw new Error(`"${line}" needs two numbers, the smaller one first.`);
		return type === "integer" ? (_, __, random) => Math.ceil(low) + randomInt(random, Math.floor(high) - Math.ceil(low) + 1) : (_, __, random) => Number((low + random() * (high - low)).toFixed(2));
	}
	const list = /^one of\s+(.+)$/i.exec(text)?.[1].split("|").map((item) => item.trim()).filter(Boolean);
	if (list?.length) return (_, __, random) => list[randomInt(random, list.length)];
	const from = (items: string[]): Maker => (_, __, random) => items[randomInt(random, items.length)];
	const plain = (name: string) => name.toLowerCase();
	const makers: Record<string, Maker> = {
		number: (_, index) => index + 1,
		uuid: (_, __, random) => {
			const hex = Array.from({ length: 32 }, () => randomInt(random, 16));
			hex[12] = 4;
			hex[16] = 8 + (hex[16] % 4);
			return hex.map((digit) => digit.toString(16)).join("").replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
		},
		"first name": (row) => row.given,
		"last name": (row) => row.family,
		"full name": (row) => `${row.given} ${row.family}`,
		name: (row) => `${row.given} ${row.family}`,
		email: (row, index) => `${plain(row.given)}.${plain(row.family)}${index + 1}@example.com`,
		// 555-0100 to 555-0199 are set aside for invented numbers in North America.
		phone: (_, __, random) => `+1 ${200 + randomInt(random, 700)} 555 01${String(randomInt(random, 100)).padStart(2, "0")}`,
		company: (_, __, random) => `${FIRMS[randomInt(random, FIRMS.length)]} ${FORMS[randomInt(random, FORMS.length)]}`,
		city: (row) => row.place[0],
		country: (row) => row.place[1],
		"yes or no": (_, __, random) => random() < 0.5,
		boolean: (_, __, random) => random() < 0.5,
		word: from(WORDS),
		sentence: (_, __, random) => {
			const words = Array.from({ length: 5 + randomInt(random, 6) }, () => WORDS[randomInt(random, WORDS.length)]);
			return `${words[0][0].toUpperCase()}${words.join(" ").slice(1)}.`;
		},
	};
	if (!makers[key]) throw new Error(`"${text}" is not a kind of column. Use ${COLUMN_KINDS}.`);
	return makers[key];
}

export function mockRows(count: number, columns: string, seed: string): Record<string, string | number | boolean>[] {
	if (!Number.isInteger(count) || count < 1 || count > 10_000) throw new Error("Choose 1 to 10,000 rows.");
	const lines = columns.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
	if (!lines.length) throw new Error("Write one column on each line, such as name: full name.");
	const list = lines.map((line): [string, Maker] => {
		const at = line.indexOf(":");
		const name = (at < 0 ? line : line.slice(0, at)).trim();
		return [name, maker(at < 0 ? line : line.slice(at + 1), line)];
	});
	if (new Set(list.map(([name]) => name)).size < list.length) throw new Error("Two columns have the same name.");
	const random = randomUnit(seed);
	return Array.from({ length: count }, (_, index) => {
		const row: Row = { given: GIVEN[randomInt(random, GIVEN.length)], family: FAMILY[randomInt(random, FAMILY.length)], place: PLACES[randomInt(random, PLACES.length)] };
		return Object.fromEntries(list.map(([name, make]) => [name, make(row, index, random)]));
	});
}
