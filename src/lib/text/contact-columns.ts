/** Finds contact and event columns under the names that Google, Outlook and hand-made tables give them. */

type Row = Record<string, string>;

const plain = (name: string) => name.toLowerCase().replace(/[_\-./:()]+/g, " ").replace(/\s+/g, " ").trim();
const names = (list: string) => new Set(list.split("|"));

const CONTACT: [string, (name: string) => boolean][] = [
	["full_name", (name) => names("full name|name|display name|contact name|contact|fn|person").has(name)],
	["given_name", (name) => names("given name|first name|firstname|first|forename").has(name)],
	["middle_name", (name) => names("middle name|middle|additional name").has(name)],
	["family_name", (name) => names("family name|last name|lastname|last|surname").has(name)],
	["email", (name) => /^(?:(?:work|home|personal|business|primary|secondary) )?e ?mail(?: ?id)?(?: ?\d+)?(?: address| value)?$/.test(name) || /^email address \d+$/.test(name)],
	["phone", (name) => /^(?:(?:work|home|business|main|primary|other|company|car|personal) )?(?:phone|mobile|cell|telephone|tel|whatsapp)(?: phone| number| no)?(?: ?\d+)?(?: value| number)?$/.test(name) || names("contact number|contact no|number|phonenumber|mobilephone").has(name)],
	["organization", (name) => /^(?:organi[sz]ation|company|employer|firm)(?: \d+)?(?: name)?$/.test(name)],
	["title", (name) => names("job title|organization title|organization 1 title|position|designation|role").has(name)],
	["note", (name) => names("note|notes|comment|comments|remark|remarks").has(name)],
];
const EVENT: [string, (name: string) => boolean][] = [
	["summary", (name) => names("summary|subject|title|event|event name|event title|name").has(name)],
	["start", (name) => names("start|starts|begin|start date time|start datetime").has(name)],
	["end", (name) => names("end|ends|finish|end date time|end datetime").has(name)],
	["start_date", (name) => names("start date|date|begin date|day").has(name)],
	["start_time", (name) => names("start time|time|begin time").has(name)],
	["end_date", (name) => names("end date|finish date").has(name)],
	["end_time", (name) => names("end time|finish time").has(name)],
	["all_day", (name) => names("all day event|all day|allday").has(name)],
	["description", (name) => names("description|details|note|notes").has(name)],
	["location", (name) => names("location|place|where|venue").has(name)],
	["rrule", (name) => names("rrule|recurrence|repeat rule").has(name)],
	["uid", (name) => name === "uid"],
	["duration", (name) => name === "duration"],
	["recurrence_id", (name) => name === "recurrence id"],
	["start_tzid", (name) => name === "start tzid"],
	["end_tzid", (name) => name === "end tzid"],
];

/** Which column of the table feeds which field. A field may get several columns, such as two phone numbers. */
function assign(header: string[], rules: [string, (name: string) => boolean][]) {
	const fields: Record<string, string[]> = {};
	const unused: string[] = [];
	for (const column of header) {
		const field = rules.find(([, fits]) => fits(plain(column)))?.[0];
		if (field) (fields[field] ??= []).push(column);
		else if (column.trim()) unused.push(column);
	}
	return { fields, unused };
}
const all = (row: Row, columns: string[] = []) => columns.map((column) => (row[column] ?? "").trim()).filter(Boolean);
const one = (row: Row, columns?: string[]) => all(row, columns)[0] ?? "";

export interface Contact {
	full_name: string;
	given_name: string;
	middle_name: string;
	family_name: string;
	email: string;
	phone: string;
	organization: string;
	title: string;
	note: string;
}

export function readContacts(rows: Row[]): { contacts: Contact[]; unused: string[]; skipped: number } {
	const header = Object.keys(rows[0] ?? {});
	const { fields, unused } = assign(header, CONTACT);
	if (!["full_name", "given_name", "family_name", "email", "phone", "organization"].some((field) => fields[field])) {
		throw new Error(`No column for a name or a number was found. The table has: ${header.join(", ")}. Name them full_name, email and phone, for example.`);
	}
	// Google puts several values into one cell, with three colons between them.
	const list = (row: Row, field: string) => all(row, fields[field]).flatMap((cell) => cell.split(/\s*(?::::|;)\s*/)).filter(Boolean).join("; ");
	const contacts: Contact[] = [];
	rows.forEach((row, index) => {
		const phone = list(row, "phone");
		if (/\d[.,]?\d*E\+\d+/i.test(phone)) throw new Error(`Row ${index + 2}: ${phone} was shortened by a spreadsheet. Format the phone column as text there and export it again.`);
		const contact: Contact = {
			full_name: one(row, fields.full_name),
			given_name: one(row, fields.given_name),
			middle_name: one(row, fields.middle_name),
			family_name: one(row, fields.family_name),
			email: list(row, "email"),
			phone,
			organization: one(row, fields.organization),
			title: one(row, fields.title),
			note: all(row, fields.note).join("\n"),
		};
		if (!contact.given_name && !contact.family_name && contact.full_name) {
			// Phones sort by the parts of the name. The last word is the best guess for the surname.
			const words = contact.full_name.split(/\s+/);
			contact.family_name = words.length > 1 ? (words.pop() as string) : "";
			contact.given_name = words.join(" ");
		}
		contact.full_name ||= [contact.given_name, contact.middle_name, contact.family_name].filter(Boolean).join(" ") || contact.organization || contact.email.split("; ")[0] || contact.phone.split("; ")[0];
		if (contact.full_name) contacts.push(contact);
	});
	return { contacts, unused, skipped: rows.length - contacts.length };
}

const two = (value: number | string) => String(value).padStart(2, "0");
/** 2026-01-05, 5/1/2026 or 1/5/2026 as YYYY-MM-DD, or null. */
function isoDay(value: string, dayFirst: boolean): string | null {
	const iso = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(value);
	const local = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(value);
	if (!iso && !local) return null;
	let [year, month, day] = iso ? [iso[1], iso[2], iso[3]] : dayFirst ? [local?.[3], local?.[2], local?.[1]] : [local?.[3], local?.[1], local?.[2]];
	// 30/12 can only be read in one way.
	if (!iso && Number(month) > 12) [month, day] = [day, month];
	return Number(month) <= 12 && Number(day) <= 31 ? `${year}-${two(month as string)}-${two(day as string)}` : null;
}
function clock(value: string): string | null {
	const match = /^(\d{1,2})(?:[:.](\d{2}))?(?::(\d{2}))?\s*([ap])?\.?(?:m\.?)?$/i.exec(value);
	if (!match || (!match[2] && !match[4])) return null;
	let hour = Number(match[1]);
	if (match[4]) hour = (hour % 12) + (/p/i.test(match[4]) ? 12 : 0);
	return hour < 24 && Number(match[2] ?? 0) < 60 ? `${two(hour)}:${match[2] ?? "00"}:${match[3] ?? "00"}` : null;
}
const nextDay = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/** A moment in the form the calendar maker reads: a day, or a day with a time. */
function moment(value: string, dayFirst: boolean, row: number): string {
	const text = value.trim();
	if (!text || /T\d/.test(text)) return text;
	const [, date, time] = /^(\S+)(?:\s+(.+))?$/.exec(text) as RegExpExecArray;
	const day = isoDay(date, dayFirst);
	const at = time ? clock(time) : "";
	if (!day || at === null) throw new Error(`Row ${row}: "${value}" could not be read as a date. Use 2026-12-30 14:30, for example.`);
	return at ? `${day}T${at}` : day;
}

export function readEvents(rows: Row[], dayFirst: boolean): { events: Row[]; unused: string[] } {
	const header = Object.keys(rows[0] ?? {});
	const { fields, unused } = assign(header, EVENT);
	if (!fields.summary || !(fields.start || fields.start_date)) throw new Error(`The table needs a column for the title and one for the start. It has: ${header.join(", ")}. Name them summary and start.`);
	const events = rows.map((source, index) => {
		const row = Object.fromEntries(EVENT.map(([field]) => [field, one(source, fields[field])]));
		const line = index + 2;
		const { start_date, start_time, end_date, end_time, all_day, ...event } = row;
		if (!event.start && start_date) {
			const whole = /^(?:true|yes|1|x)$/i.test(all_day) || !start_time;
			event.start = moment(whole ? start_date : `${start_date} ${start_time}`, dayFirst, line);
			if (whole) {
				// The last day counts in such tables. In a calendar file, the end is the day after it.
				const last = moment(end_date || start_date, dayFirst, line).slice(0, 10);
				event.end = nextDay(last);
			} else if (end_time || end_date) event.end = moment(`${end_date || start_date} ${end_time || start_time}`, dayFirst, line);
			if (event.end === event.start) event.end = "";
		} else {
			event.start = moment(event.start, dayFirst, line);
			event.end = moment(event.end, dayFirst, line);
		}
		if (event.duration) event.end = "";
		return event;
	});
	return { events, unused };
}
