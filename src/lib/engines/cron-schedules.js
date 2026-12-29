import { number, output, pick, text } from './common.js';
import { describeCron, parseCron } from '../dev/cron';

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const fields = [
  { label: 'Minute', min: 0, max: 59 },
  { label: 'Hour', min: 0, max: 23 },
  { label: 'Day of month', min: 1, max: 31 },
  { label: 'Month', min: 1, max: 12, names: monthNames },
  { label: 'Day of week', min: 0, max: 7, names: weekdayNames },
];
const macros = new Map([
  ['@yearly', '0 0 1 1 *'], ['@annually', '0 0 1 1 *'], ['@monthly', '0 0 1 * *'],
  ['@weekly', '0 0 * * 0'], ['@daily', '0 0 * * *'], ['@midnight', '0 0 * * *'], ['@hourly', '0 * * * *'],
]);
const sample = '*/15 9-17 * * MON-FRI';
const minute = 60_000;
const day = 24 * 60 * minute;
const daylightRules = ['Linux cron (cronie, Debian cron)', 'Every matching clock time'];
const daylightNotes = {
  [daylightRules[0]]: 'Clock changes: a job at a fixed time that the clock skips runs right after the change, and one in a repeated hour runs once.',
  [daylightRules[1]]: 'Clock changes: skipped times do not run, and repeated times run twice.',
};

function fieldValue(token, { label, min, max, names }) {
  const index = names?.findIndex(name => name.toUpperCase() === token.toUpperCase()) ?? -1;
  const value = /^\d+$/.test(token) ? Number(token) : index < 0 ? NaN : min + index;
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(label + ' must use ' + min + '–' + max +
      (names ? ' or ' + names[0] + '–' + names.at(-1) : '') + '.');
  }
  return value;
}

function parseField(raw, range) {
  const { label, min, max } = range;
  const values = new Set();
  for (const fragment of raw.split(',')) {
    const match = /^(\*|([\da-z]+)(?:-([\da-z]+))?)(?:\/(\d+))?$/i.exec(fragment);
    if (!match) throw new Error('Invalid ' + label.toLowerCase() + ' syntax in “' + fragment + '”.');
    const [, base, start, end, rawStep] = match;
    const step = rawStep == null ? 1 : Number(rawStep);
    if (!Number.isSafeInteger(step) || step < 1) throw new Error(label + ' steps must be positive whole numbers.');
    if (start && !end && rawStep != null) throw new Error(label + ' steps require * or an explicit range.');
    const first = base === '*' ? min : fieldValue(start, range);
    const last = base === '*' ? max : end == null ? first : fieldValue(end, range);
    if (last < first) throw new Error(label + ' ranges must start at the lower value.');
    for (let value = first; value <= last; value += step) values.add(max === 7 && value === 7 ? 0 : value);
  }
  return { label, source: raw, values: [...values].sort((a, b) => a - b), startsWithStar: raw.startsWith('*') };
}

function parseSchedule(input) {
  const original = input.trim();
  if (!original || original.length > 512 || /[\r\n]/.test(original)) throw new Error('Enter one cron expression of at most 512 characters.');
  const macro = original.toLowerCase();
  if (macro === '@reboot') return { original, normalized: '@reboot', reboot: true };
  const raw = macros.get(macro) ?? original;
  const parts = raw.split(/[ \t]+/);
  if (parts.length !== 5) throw new Error('Enter five fields in order: minute, hour, day of month, month, day of week.');
  const breakdown = parts.map((part, index) => parseField(part, fields[index]));
  return { original, normalized: parts.join(' ').toUpperCase(), breakdown,
    eitherDay: !breakdown[2].startsWithStar && !breakdown[4].startsWithStar };
}

function readZone(input) {
  const zone = input.trim();
  if (!/^[a-z][a-z0-9_+./-]{0,127}$/i.test(zone)) throw new Error('Enter an IANA time zone such as America/New_York or UTC.');
  try { return new Intl.DateTimeFormat('en', { timeZone: zone }).resolvedOptions().timeZone; }
  catch { throw new Error('Enter an IANA time zone such as America/New_York or UTC.'); }
}

function readOrigin(input, temporal) {
  const timestamp = input.trim();
  if (!timestamp) return temporal.Now.instant();
  const iso = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,9})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/i;
  if (!iso.test(timestamp)) throw new Error('Enter an ISO timestamp with an explicit UTC offset or Z.');
  try { return temporal.Instant.from(timestamp); }
  catch { throw new Error('Enter a valid ISO date and time with an explicit UTC offset or Z.'); }
}

function matchesDay(localDay, [,, monthDays, months, weekDays], eitherDay) {
  const date = new Date(localDay);
  if (!months.values.includes(date.getUTCMonth() + 1)) return false;
  const monthDay = monthDays.values.includes(date.getUTCDate());
  const weekDay = weekDays.values.includes(date.getUTCDay());
  return eitherDay ? monthDay || weekDay : monthDay && weekDay;
}

function findRuns(temporal, origin, zone, count, schedule, linuxRule, signal) {
  const at = ms => temporal.Instant.fromEpochMilliseconds(ms).toZonedDateTimeISO(zone);
  const limit = origin.toZonedDateTimeISO(zone).add({ years: 10 }).epochMilliseconds;
  const [minutes, hours] = schedule.breakdown;
  const clockTimes = hours.values.flatMap(hour => minutes.values.map(value => (hour * 60 + value) * minute));
  // cron's own rule: only jobs whose minute and hour do not start with * get special treatment.
  const fixedTime = linuxRule && !minutes.startsWithStar && !hours.startsWithStar;
  const wallTimes = function* (from, to) {
    for (let date = Math.floor(from / day) * day; date < to; date += day) {
      if (!matchesDay(date, schedule.breakdown, schedule.eitherDay)) continue;
      for (const time of clockTimes) if (date + time >= from && date + time < to) yield date + time;
    }
  };
  const clock = wall => new Date(wall).toISOString().slice(11, 16);
  const runs = [];
  let cursor = origin.epochMilliseconds + 1;
  const before = at(cursor).getTimeZoneTransition('previous');
  let changedAt = before?.epochMilliseconds ?? null;
  let oldOffset = changedAt == null ? 0 : at(changedAt - 1).offsetNanoseconds / 1e6;
  // Inside each interval with a constant UTC offset, wall times are ordered and unambiguous.
  while (runs.length < count && cursor < limit) {
    signal?.throwIfAborted();
    const zoned = at(cursor);
    const intervalEnd = Math.min(zoned.getTimeZoneTransition('next')?.epochMilliseconds ?? limit, limit);
    const offsetMs = zoned.offsetNanoseconds / 1e6;
    const add = (wall, note = '') => runs.push({ utc: new Date(wall - offsetMs).toISOString(),
      local: new Date(wall).toISOString().slice(0, -5), offset: zoned.offset, zone, note });
    const shift = changedAt == null ? 0 : offsetMs - oldOffset;
    const special = fixedTime && Math.abs(shift) < 3 * 60 * minute;
    if (special && shift > 0 && changedAt >= cursor) {
      for (const skipped of wallTimes(changedAt + oldOffset, changedAt + offsetMs)) {
        if (runs.length < count) add(changedAt + offsetMs, clock(skipped) + ' does not exist on this day');
      }
    }
    const repeatedUntil = shift < 0 ? changedAt + oldOffset : -Infinity;
    for (const wall of wallTimes(cursor + offsetMs, intervalEnd + offsetMs)) {
      if (runs.length === count) break;
      if (wall < repeatedUntil) { if (!special) add(wall, 'second ' + clock(wall) + ' on this day'); }
      else add(wall);
    }
    changedAt = intervalEnd;
    oldOffset = offsetMs;
    cursor = intervalEnd;
  }
  return runs;
}

async function nextRuns({ input, origin = '', zone = 'UTC', count = 10, rule = daylightRules[0] }, { signal } = {}) {
  const schedule = parseSchedule(input);
  if (schedule.reboot) throw new Error('@reboot runs when the cron daemon starts and has no calendar occurrence.');
  const limitCount = Number(count);
  if (!Number.isInteger(limitCount) || limitCount < 1 || limitCount > 100) throw new Error('Request 1 to 100 occurrences.');
  const timeZone = readZone(zone);
  const temporal = globalThis.Temporal?.ZonedDateTime?.prototype.getTimeZoneTransition
    ? globalThis.Temporal : (await import('@js-temporal/polyfill')).Temporal;
  const start = readOrigin(origin, temporal);
  const runs = findRuns(temporal, start, timeZone, limitCount, schedule, rule !== daylightRules[1], signal);
  const csv = ['utc,local,offset,zone,note', ...runs.map(run => [run.utc, run.local, run.offset, run.zone, run.note].join(','))].join('\r\n') + '\r\n';
  const [file] = output('cron-next-runs.csv', csv, 'text/csv');
  const limit = runs.length < limitCount ? 'Only ' + runs.length + ' matching time' + (runs.length === 1 ? '' : 's') + ' in the next ten years.' : '';
  const weekday = local => weekdayNames[new Date(local + 'Z').getUTCDay()] + ' ' + local.slice(0, 16).replace('T', ' ');
  return [{ ...file, text: [describeCron(parseCron(input)), 'After ' + start.toString().replace(/\.\d+Z$/, 'Z') + ', ' + timeZone + ' time',
    ...(!start.toZonedDateTimeISO(timeZone).getTimeZoneTransition('next') ? [] : [daylightNotes[rule] ?? daylightNotes[daylightRules[0]]]), ...(limit ? [limit] : []), '',
    ...runs.map(({ utc, local, offset, note }) => weekday(local) + (timeZone === 'UTC' ? ' UTC' : ' ' + offset + '  =  ' + utc.slice(0, 16).replace('T', ' ') + ' UTC') + (note ? '  (' + note + ')' : '')),
  ].join('\n') }];
}

export const cronSchedules = {
  'cron-next-run-calculator': {
    action: 'Calculate next runs',
    fields: [text('input', 'Five-field Vixie cron expression or standard macro', sample),
      text('zone', 'Time zone of the server, such as America/New_York', 'UTC'),
      text('origin', 'Start after this ISO time (blank uses the current time)'),
      number('count', 'Number of runs', 10, 1, 100, 1), pick('rule', 'When clocks change', daylightRules)],
    run: nextRuns,
  },
};
