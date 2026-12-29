import { area, files, output, pick } from './common.js';
import { readContacts, readEvents } from '../text/contact-columns';

const csvContacts = 'full_name,given_name,family_name,email,phone,organization,note\nAda Lovelace,Ada,Lovelace,ada@example.com,+12025550123,Workshop,Example contact';
const csvEvents = 'summary,start,end,description,location,rrule\nWorkshop,2027-01-08T10:00:00Z,2027-01-08T11:00:00Z,Local event,Studio,';
const vcardSample = 'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Ada Lovelace\r\nN:Lovelace;Ada;;;\r\nEMAIL:ada@example.com\r\nEND:VCARD\r\n';
const icsSample = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//SopKit//Calendar//EN\r\nBEGIN:VEVENT\r\nUID:workshop@example.com\r\nDTSTAMP:20270107T120000Z\r\nDTSTART:20270108T100000Z\r\nDTEND:20270108T110000Z\r\nSUMMARY:Workshop\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n';

const csvFile = { accept: '.csv,text/csv', label: 'CSV file' };
const vcardFile = { accept: '.vcf,.vcard,text/vcard,text/x-vcard', label: 'vCard files' };
const icsFile = { accept: '.ics,.ical,text/calendar', label: 'iCalendar file' };
const ending = value => value.endsWith('\r\n') ? value : value + '\r\n';
const clean = input => input.replace(/^\ufeff/, '').trim();
const decoders = new Map();
let icalLibrary;

function getIcal() {
  icalLibrary ??= import('ical.js').then(({ default: ICAL }) => {
    ICAL.foldLength = 74;
    const textTypes = new Set([ICAL.design.vcard.value.text, ICAL.design.vcard3.value.text]);
    for (const type of textTypes) {
      const { fromICAL, toICAL } = type;
      type.fromICAL = (value, separator) => fromICAL(value, separator || ';');
      type.toICAL = (value, separator) => toICAL(value, separator || ';');
    }
    return ICAL;
  });
  return icalLibrary;
}

function legacyQuotedPrintable(raw, charset) {
  const decoder = decoders.get(charset) ?? new TextDecoder(charset, { fatal: true });
  decoders.set(charset, decoder);
  const bytes = [];
  for (let index = 0; index < raw.length; index++) {
    if (raw[index] === '=') {
      const hex = raw.slice(index + 1, index + 3);
      if (!/^[\da-f]{2}$/i.test(hex)) throw new Error('Invalid vCard quoted-printable data.');
      bytes.push(parseInt(hex, 16));
      index += 2;
    } else {
      const code = raw.charCodeAt(index);
      if (code > 255) throw new Error('Invalid bytes in vCard quoted-printable data.');
      bytes.push(code);
    }
  }
  return decoder.decode(Uint8Array.from(bytes));
}

function legacyCard(block) {
  if (!/^VERSION:2\.1\s*$/mi.test(block)) return block;
  const lines = block.replace(/\r\n?/g, '\n').split('\n');
  const normalized = [];
  for (let index = 0; index < lines.length; index++) {
    let line = lines[index];
    if (line.toUpperCase() === 'VERSION:2.1') { normalized.push('VERSION:3.0'); continue; }
    const start = line.match(/^((?:[^:"]|"[^"]*")*):(.*)$/);
    if (!start) { normalized.push(line); continue; }
    const parts = start[1].match(/(?:[^;"]|"[^"]*")+/g) ?? [];
    const name = parts.shift();
    const quotedPrintable = parts.some(part => /^ENCODING=QUOTED-PRINTABLE$/i.test(part));
    const base64 = parts.some(part => /^ENCODING=BASE64$/i.test(part));
    let value = start[2];
    while (quotedPrintable && value.endsWith('=') && index + 1 < lines.length) value = value.slice(0, -1) + lines[++index].replace(/^[ \t]/, '');
    while (index + 1 < lines.length && /^[ \t]/.test(lines[index + 1])) value += lines[++index].slice(1);
    if (base64) {
      while (index + 1 < lines.length && /^[A-Za-z0-9+/=]+$/.test(lines[index + 1])) value += lines[++index].trim();
    }
    const types = [], attributes = [];
    for (const part of parts) {
      if (!part.includes('=')) types.push(part);
      else if (/^TYPE=/i.test(part)) types.push(part.slice(5).replace(/^"|"$/g, ''));
      else if (!/^CHARSET=/i.test(part) && !/^ENCODING=(?:QUOTED-PRINTABLE|BASE64)$/i.test(part)) attributes.push(part);
    }
    if (types.length) attributes.push('TYPE=' + types.join(','));
    if (base64) attributes.push('ENCODING=b');
    if (quotedPrintable) {
      const charset = parts.find(part => /^CHARSET=/i.test(part))?.slice(8).replace(/^"|"$/g, '') ?? 'utf-8';
      value = legacyQuotedPrintable(value, charset).replace(/\r\n?|\n/g, '\\n');
    }
    line = [name, ...attributes].join(';') + ':' + value;
    normalized.push(line);
  }
  return normalized.join('\r\n');
}

function fromText(file, sample, run, extra = [], multiple = false) {
  return {
    fields: [files('files', file.label, file.accept, multiple, false), area('input', 'Or paste input', sample), ...extra],
    async run(values) {
      const inputs = values.files.length ? await Promise.all(values.files.map(file => file.text())) : [values.input];
      return run(inputs.map(clean), values);
    },
  };
}

async function parseCsv(input) {
  const { default: Papa } = await import('papaparse');
  const result = Papa.parse(input, { header: true, skipEmptyLines: true, transformHeader: name => name.trim().toLowerCase() });
  // A single column has no separator to find, and a short row only lacks its last cells.
  const fault = result.errors.find(error => error.type === 'Quotes' || error.code === 'TooManyFields');
  if (fault) throw new Error('Row ' + ((fault.row ?? 0) + 2) + ': ' + (fault.code === 'TooManyFields' ? 'more cells than column names. A cell with a comma needs quotation marks.' : fault.message + '.'));
  if (Object.keys(result.meta.renamedHeaders ?? {}).length) throw new Error('Use unique CSV column headers.');
  if (!result.data.length) throw new Error('Enter CSV with at least one data row.');
  return result.data;
}

async function toCsv(name, header, rows) {
  const { default: Papa } = await import('papaparse');
  return output(name + '.csv', Papa.unparse([header, ...rows]), 'text/csv');
}

function components(ICAL, texts, kind) {
  const result = [];
  for (const text of texts) {
    const source = kind === 'vcard' ? text.replace(/^BEGIN:VCARD[\s\S]*?^END:VCARD[ \t]*$/gim, legacyCard) : text;
    const parsed = ICAL.parse(source);
    const items = typeof parsed[0] === 'string' ? [parsed] : parsed;
    if (!items.length || items.some(item => item[0] !== kind)) throw new Error('Use a valid ' + (kind === 'vcard' ? 'vCard' : 'iCalendar') + ' document.');
    result.push(...items.map(item => new ICAL.Component(item)));
  }
  return result;
}

const values = (component, key) => component.getAllProperties(key).map(property => property.getFirstValue()).filter(item => item != null);
const first = (component, key) => component.getFirstPropertyValue(key) ?? '';
const contactColumns = ['full_name', 'given_name', 'family_name', 'email', 'phone', 'organization', 'note'];
const phones = entries => entries.map(phone => String(phone).replace(/^tel:/i, ''));
const contactList = value => (value ?? '').split(';').map(item => item.trim()).filter(Boolean);

function makeCard(ICAL, row) {
  const given = row.given_name ?? '', family = row.family_name ?? '';
  const name = row.full_name?.trim() || [given.trim(), family.trim()].filter(Boolean).join(' ');
  if (!name) throw new Error('Each contact row needs full_name or a given_name and family_name.');
  const card = new ICAL.Component('vcard');
  card.addPropertyWithValue('version', '3.0');
  card.addPropertyWithValue('fn', name);
  card.addPropertyWithValue('n', [family, given, row.middle_name ?? '', '', '']);
  for (const item of contactList(row.email)) card.addPropertyWithValue('email', item);
  for (const item of contactList(row.phone)) card.addPropertyWithValue('tel', item);
  if (row.organization) card.addPropertyWithValue('org', [row.organization]);
  if (row.title) card.addPropertyWithValue('title', row.title);
  if (row.note) card.addPropertyWithValue('note', row.note);
  return card;
}

const cardOutput = cards => output('contacts.vcf', cards.map(card => ending(card.toString())).join(''), 'text/vcard');
const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
const dateTime = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))?$/;
function eventDate(ICAL, input) {
  if (!dateOnly.test(input) && !dateTime.test(input)) throw new Error('Enter dates as YYYY-MM-DD or date-times as YYYY-MM-DDTHH:MM:SS with an optional UTC offset.');
  const day = input.slice(0, 10);
  const calendarDay = new Date(day);
  if (!Number.isFinite(calendarDay.valueOf()) || calendarDay.toISOString().slice(0, 10) !== day) throw new Error('Invalid date: ' + day);
  if (dateOnly.test(input)) return ICAL.Time.fromDateString(input);
  const absolute = input.length > 19;
  const date = absolute ? new Date(input) : null;
  if (absolute && !Number.isFinite(date.valueOf())) throw new Error('Invalid date-time: ' + input);
  return ICAL.Time.fromDateTimeString(absolute ? date.toISOString().replace(/\.\d{3}Z$/, 'Z') : input);
}
const recurDates = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/;
const frequencies = new Set(['SECONDLY', 'MINUTELY', 'HOURLY', 'DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']);
const weekDays = /^(?:(?:[+-]?(?:[1-9]|[1-4]\d|5[0-3])))?(?:MO|TU|WE|TH|FR|SA|SU)$/;
const recurrenceRanges = {
  BYSECOND: [0, 60], BYMINUTE: [0, 59], BYHOUR: [0, 23], BYMONTH: [1, 12], BYMONTHDAY: [-31, 31],
  BYYEARDAY: [-366, 366], BYWEEKNO: [-53, 53], BYSETPOS: [-366, 366],
};
function recurrenceRule(ICAL, raw, start) {
  const rule = raw.trim().replace(/^RRULE:/i, '').toUpperCase();
  const fields = new Map();
  for (const part of rule.split(';')) {
    const match = part.match(/^([A-Z]+)=(.+)$/);
    if (!match || fields.has(match[1])) throw new Error('Use unique RFC 5545 recurrence fields.');
    fields.set(match[1], match[2]);
  }
  if (!frequencies.has(fields.get('FREQ'))) throw new Error('A recurrence rule needs a valid FREQ.');
  if (fields.has('COUNT') && fields.has('UNTIL')) throw new Error('Use COUNT or UNTIL in the recurrence rule.');
  for (const [field, value] of fields) {
    if (field === 'FREQ') continue;
    if (field === 'COUNT' || field === 'INTERVAL') {
      if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 2147483647) throw new Error(field + ' must be a positive whole number.');
    } else if (field === 'UNTIL') {
      const date = value.match(recurDates);
      if (!date) throw new Error('Use an RFC 5545 basic date or date-time for UNTIL.');
      const [, year, month, day, hour, minute, seconds, utc] = date;
      const time = eventDate(ICAL, [year, month, day].join('-') + (hour ? 'T' + [hour, minute, seconds].join(':') + (utc ?? '') : ''));
      if (time.isDate !== start.isDate || time.zone !== start.zone || time.compare(start) < 0) throw new Error('UNTIL must be at or after start and use its date or time type.');
    } else if (field === 'BYDAY' || field === 'WKST') {
      if (field === 'WKST' ? !/^(?:MO|TU|WE|TH|FR|SA|SU)$/.test(value) : !value.split(',').every(day => weekDays.test(day))) {
        throw new Error('Invalid ' + field + ' weekday.');
      }
    } else if (Object.hasOwn(recurrenceRanges, field)) {
      const [min, max] = recurrenceRanges[field];
      if (!value.split(',').every(part => /^[+-]?\d+$/.test(part) && Number(part) >= min &&
        Number(part) <= max && (min >= 0 || Number(part) !== 0))) throw new Error('Invalid ' + field + ' value.');
    } else throw new Error('Unsupported recurrence field ' + field + '.');
  }
  return ICAL.Recur.fromString(rule);
}

function makeEvent(ICAL, row) {
  if (!row.summary?.trim() || !row.start?.trim()) throw new Error('Each event row needs summary and start.');
  const event = new ICAL.Component('vevent');
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  event.addPropertyWithValue('uid', row.uid?.trim() || crypto.randomUUID() + '@sopkit.local');
  event.addPropertyWithValue('dtstamp', ICAL.Time.fromDateTimeString(timestamp));
  event.addPropertyWithValue('summary', row.summary);
  if ([['start', 'start_tzid'], ['end', 'end_tzid']].some(([name, zone]) =>
    row[zone]?.trim() && row[name]?.trim().length === 19)) {
    throw new Error('Use an explicit UTC or numeric offset for imported calendar dates with a named timezone.');
  }
  const start = eventDate(ICAL, row.start.trim());
  event.addPropertyWithValue('dtstart', start);
  if (row.end?.trim()) {
    if (row.duration?.trim()) throw new Error('Supply an end time or a duration for each event.');
    const end = eventDate(ICAL, row.end.trim());
    if (end.isDate !== start.isDate || end.zone !== start.zone || end.compare(start) <= 0) {
      throw new Error('End must follow start and use the same date or time type.');
    }
    event.addPropertyWithValue('dtend', end);
  }
  if (row.duration?.trim()) {
    const raw = row.duration.trim();
    if (!/^\+?P(?:\d+W|(?=\d|T)(?:\d+D)?(?:T(?=\d)(?:\d+H)?(?:\d+M)?(?:\d+S)?)?)$/.test(raw)) throw new Error('Use an integer RFC 5545 duration such as P2D or PT90M.');
    const duration = ICAL.Duration.fromString(raw);
    if (duration.toSeconds() <= 0 || (start.isDate && (duration.hours || duration.minutes || duration.seconds))) throw new Error('Use a positive calendar duration matching the start type.');
    event.addPropertyWithValue('duration', duration);
  }
  if (row.recurrence_id?.trim()) {
    const recurrence = eventDate(ICAL, row.recurrence_id.trim());
    if (recurrence.isDate !== start.isDate || recurrence.zone !== start.zone) throw new Error('Use the same date or time type for start and recurrence_id.');
    event.addPropertyWithValue('recurrence-id', recurrence);
  }
  if (row.location) event.addPropertyWithValue('location', row.location);
  if (row.description) event.addPropertyWithValue('description', row.description);
  if (row.rrule?.trim()) event.addPropertyWithValue('rrule', recurrenceRule(ICAL, row.rrule, start));
  return event;
}

const summary = (total, word, unused, skipped) => ({ name: 'Summary', text: [total + ' ' + word + (total === 1 ? '' : 's') + ' written',
  ...(skipped ? [skipped + (skipped === 1 ? ' row' : ' rows') + ' without a name or number left out'] : []),
  ...(unused.length ? ['Columns that were not used: ' + unused.join(', ')] : [])].join('\n') });

export const contactCalendar = {
  'csv-to-vcard': fromText(csvFile, csvContacts, async ([input]) => {
    const [ICAL, rows] = await Promise.all([getIcal(), parseCsv(input)]);
    const { contacts, unused, skipped } = readContacts(rows);
    return [...cardOutput(contacts.map(row => makeCard(ICAL, row))), summary(contacts.length, 'contact', unused, skipped)];
  }),
  'vcard-to-csv': fromText(vcardFile, vcardSample, async inputs => {
    const ICAL = await getIcal();
    const records = components(ICAL, inputs, 'vcard').map(card => {
      const name = first(card, 'n');
      const organization = first(card, 'org');
      return [first(card, 'fn'), name[1] ?? '', name[0] ?? '', values(card, 'email').join('; '),
        phones(values(card, 'tel')).join('; '), Array.isArray(organization) ? organization.join('; ') : organization, first(card, 'note')];
    });
    return toCsv('contacts', contactColumns, records);
  }, [], true),
  'vcard-merge': fromText(vcardFile, vcardSample, async (inputs, { dedupe }) => {
    const ICAL = await getIcal();
    const cards = components(ICAL, inputs, 'vcard');
    const seen = new Set();
    return cardOutput(cards.filter(card => {
      if (dedupe === 'Keep all') return true;
      const keys = dedupe === 'Email'
        ? values(card, 'email').map(value => value.trim().toLowerCase()).filter(Boolean)
        : phones(values(card, 'tel')).map(value => value.replace(/[^\d+]/g, '')).filter(Boolean);
      if (keys.some(key => seen.has(key))) return false;
      keys.forEach(key => seen.add(key));
      return true;
    }));
  }, [pick('dedupe', 'Keep first contact for matching', ['Keep all', 'Email', 'Phone'])], true),
  'vcard-split': fromText(vcardFile, vcardSample, async inputs => {
    const ICAL = await getIcal();
    return components(ICAL, inputs, 'vcard').flatMap((card, index) => {
      const label = String(first(card, 'fn')).trim().replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'contact';
      return output((index + 1) + '-' + label + '.vcf', ending(card.toString()), 'text/vcard');
    });
  }, [], true),
  'csv-to-ics': fromText(csvFile, csvEvents, async ([input], { dates }) => {
    const [ICAL, rows] = await Promise.all([getIcal(), parseCsv(input)]);
    const calendar = new ICAL.Component('vcalendar');
    calendar.addPropertyWithValue('version', '2.0');
    calendar.addPropertyWithValue('prodid', '-//SopKit//Calendar//EN');
    const { events, unused } = readEvents(rows, dates !== 'Month first: 12/31/2026');
    events.forEach(row => calendar.addSubcomponent(makeEvent(ICAL, row)));
    return [...output('events.ics', ending(calendar.toString()), 'text/calendar'), summary(events.length, 'event', unused, 0)];
  }, [pick('dates', 'Dates with slashes', ['Day first: 31/12/2026', 'Month first: 12/31/2026'])]),
  'ics-to-csv': fromText(icsFile, icsSample, async inputs => {
    const ICAL = await getIcal();
    const events = components(ICAL, inputs, 'vcalendar').flatMap(calendar => calendar.getAllSubcomponents('vevent'));
    if (!events.length) throw new Error('No calendar events were found.');
    const records = events.map(event => {
      const start = event.getFirstProperty('dtstart');
      const end = event.getFirstProperty('dtend');
      return [first(event, 'summary'), start?.getFirstValue()?.toString() ?? '', end?.getFirstValue()?.toString() ?? '',
        first(event, 'description'), first(event, 'location'), first(event, 'rrule').toString(), first(event, 'uid'),
        start?.getParameter('tzid') ?? '', end?.getParameter('tzid') ?? '', first(event, 'duration').toString(),
        first(event, 'recurrence-id').toString()];
    });
    return toCsv('events', ['summary', 'start', 'end', 'description', 'location', 'rrule', 'uid', 'start_tzid',
      'end_tzid', 'duration', 'recurrence_id'], records);
  }),
};
