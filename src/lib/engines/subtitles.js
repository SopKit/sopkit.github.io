import { area, escapeHtml, files, number, output } from './common.js';

const timePattern = /^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)([,.])(\d{3})$/;
const timingLine = /^(\S+)([ \t]+-->[ \t]+)(\S+)([ \t].*)?$/;
const inlineTimestamp = /<((?:\d{2,}:)?[0-5]\d:[0-5]\d\.\d{3})>/g;
const captionTags = /<\/?(?:font|b|i|u|s|v|c|lang|ruby|rt)(?=[.\s/>])(?:[^<>"']|"[^"]*"|'[^']*')*>|<(?:\d{2,}:)?[0-5]\d:[0-5]\d\.\d{3}>/gi;
const srtExample = '1\n00:00:01,000 --> 00:00:03,000\nHello!\n';
const vttExample = 'WEBVTT\n\n00:01.000 --> 00:03.000 align:start\nHello!\n';
const sourceName = name => name ? name.replace(/\.[^.]+$/, '') : 'subtitles';

function timestamp(input, vtt) {
  const parsed = input.match(timePattern);
  if (!parsed || parsed[4] !== (vtt ? '.' : ',') || (!vtt && !parsed[1])) throw new Error('Invalid cue timestamp: ' + input);
  const [, hours, minutes, seconds, , millis] = parsed;
  const value = (Number(hours ?? 0) * 3600 + Number(minutes) * 60 + Number(seconds)) * 1000 + Number(millis);
  if (!Number.isSafeInteger(value)) throw new Error('The timestamp exceeds the supported range.');
  return value;
}

function formatTime(ms, vtt, short) {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor(ms / 60000) % 60;
  const seconds = Math.floor(ms / 1000) % 60;
  const two = value => String(value).padStart(2, '0');
  const prefix = vtt && short && hours === 0 ? '' : two(hours) + ':';
  return prefix + two(minutes) + ':' + two(seconds) + (vtt ? '.' : ',') + String(ms % 1000).padStart(3, '0');
}

function parseSubtitles(raw) {
  const bom = raw.startsWith('\ufeff') ? '\ufeff' : '';
  const newline = raw.includes('\r\n') ? '\r\n' : raw.includes('\r') ? '\r' : '\n';
  const content = raw.slice(bom.length).replace(/\r\n?/g, '\n').trimEnd();
  const vtt = /^WEBVTT(?:[ \t]|\n|$)/.test(content);
  const blocks = content.split(/\n(?:[ \t]*\n)+/);
  const parsed = blocks.map((block, index) => {
    if (vtt && index === 0) {
      if (block.split('\n').slice(1).some(line => timingLine.test(line))) throw new Error('Place a blank line between the WEBVTT header and the first cue.');
      return { block };
    }
    const lines = block.split('\n');
    const timingIndex = lines[0].includes('-->') ? 0 : 1;
    const timing = lines[timingIndex]?.match(timingLine);
    if (!timing && vtt && /^(?:NOTE(?:[ \t].*)?|STYLE|REGION)[ \t]*(?:\n|$)/.test(block)) return { block };
    if (!timing) throw new Error('Missing cue timestamps in block ' + (index + 1) + '.');
    const [, from, arrow, to, settings = ''] = timing;
    const start = timestamp(from, vtt), end = timestamp(to, vtt);
    if (end <= start) throw new Error('A cue must end after it starts.');
    return { start, end, from, to, arrow, settings, identifier: timingIndex ? lines[0] : '', captions: lines.slice(timingIndex + 1) };
  });
  if (!parsed.some(part => part.start !== undefined)) throw new Error('No subtitle cues were found.');
  return { bom, newline, vtt, parsed };
}

export async function plainSubtitleCues(source) {
  const { decode } = await import('he');
  return source.parsed.flatMap(part => part.captions ? [{
    start: part.start, end: part.end, lines: part.captions.map(line => decode(line.replace(captionTags, '').replace(/\{\\[^}]*\}/g, ''))),
  }] : []);
}

export async function readPlainSubtitleCues(raw) {
  return plainSubtitleCues(parseSubtitles(raw));
}

function remapSubtitles(source, mapTime) {
  const { bom, newline, vtt, parsed } = source;
  let outputIndex = 0;
  const shifted = parsed.flatMap(part => {
    if (part.block !== undefined) return [part.block];
    const { start, end, to, from, arrow, settings, captions, identifier } = part;
    const shiftedStart = Math.max(0, mapTime(start));
    const shiftedEnd = mapTime(end);
    if (!Number.isSafeInteger(shiftedEnd)) throw new Error('The shifted timestamp exceeds the supported range.');
    if (shiftedEnd <= 0) return [];
    if (shiftedEnd <= shiftedStart) return [];
    const time = formatTime(shiftedStart, vtt, from.length === 9) +
      arrow + formatTime(shiftedEnd, vtt, to.length === 9) + settings;
    const result = [];
    if (identifier) result.push(!vtt && /^\d+$/.test(identifier) ? String(++outputIndex) : identifier);
    result.push(time);
    let previousTag = shiftedStart;
    for (const line of captions) {
      result.push(!vtt ? line : line.replace(inlineTimestamp, (_, tag) => {
        const shiftedTag = mapTime(timestamp(tag, true));
        if (shiftedTag <= previousTag || shiftedTag >= shiftedEnd) return '';
        previousTag = shiftedTag;
        return '<' + formatTime(shiftedTag, true, tag.length === 9) + '>';
      }));
    }
    return [result.join('\n')];
  });
  if (!vtt && !shifted.length) throw new Error('No cues remain after adjusting the timestamps.');
  return bom + (shifted.join('\n\n') + '\n').replaceAll('\n', newline);
}

async function convertSubtitles(source, toVtt) {
  if (source.vtt === toVtt) throw new Error('Open a ' + (toVtt ? 'SubRip (SRT)' : 'WebVTT') + ' subtitle document.');
  const cues = source.parsed.filter(part => part.start !== undefined);
  const { decode } = await import('he');
  const clean = line => {
    let cursor = 0, text = '';
    for (const match of line.matchAll(captionTags)) {
      text += escapeHtml(decode(line.slice(cursor, match.index)));
      const [tag] = match;
      if (/^<\/?[biu]>$/i.test(tag)) text += tag.toLowerCase();
      cursor = match.index + tag.length;
    }
    return text + escapeHtml(decode(line.slice(cursor)));
  };
  const blocks = cues.map(({ start, end, captions }, index) => {
    const timing = formatTime(start, toVtt, false) + ' --> ' + formatTime(end, toVtt, false);
    return [...(toVtt ? [] : [String(index + 1)]), timing, ...captions.map(clean)].join('\n');
  });
  if (toVtt) blocks.unshift('WEBVTT');
  return (blocks.join('\n\n') + '\n').replaceAll('\n', source.newline);
}

function tool(run, fields = [], sample = srtExample) {
  return {
    fields: [files('files', 'Open SRT or WebVTT subtitles', '.srt,.vtt,text/vtt,application/x-subrip', true, false),
      area('input', 'Or paste subtitle text', sample), ...fields],
    async run(values) {
      const inputs = values.files.length ? await Promise.all(values.files.map(async file => [file.name, await file.text()])) : [['', values.input]];
      const results = [];
      for (const [name, text] of inputs) {
        const source = parseSubtitles(text);
        const { suffix, format, content } = await run(source, values);
        const type = { vtt: 'text/vtt', srt: 'application/x-subrip', txt: 'text/plain' }[format];
        results.push(...output(sourceName(name) + suffix + '.' + format, content, type));
      }
      return results;
    },
  };
}

export const subtitleTools = {
  'subtitle-time-shifter': tool((source, { seconds }) => {
    const offset = Math.round(Number(seconds) * 1000);
    if (seconds === '' || !Number.isSafeInteger(offset)) throw new Error('Enter a valid offset in seconds.');
    return { suffix: '-shifted', format: source.vtt ? 'vtt' : 'srt', content: remapSubtitles(source, time => time + offset) };
  }, [number('seconds', 'Shift by seconds', 1, undefined, undefined, 0.001)]),
  'srt-to-vtt': tool(async source => ({ suffix: '', format: 'vtt', content: await convertSubtitles(source, true) })),
  'vtt-to-srt': tool(async source => ({ suffix: '', format: 'srt', content: await convertSubtitles(source, false) }), [], vttExample),
  'subtitle-to-text': tool(async source => {
    const captions = (await plainSubtitleCues(source)).map(cue => cue.lines.join('\n'));
    return { suffix: '', format: 'txt', content: captions.join('\n\n') + '\n' };
  }),
  'subtitle-fps-retime': tool((source, { sourceFps, targetFps }) => {
    const from = Number(sourceFps), to = Number(targetFps);
    if (!Number.isFinite(from) || !Number.isFinite(to) || from <= 0 || to <= 0) throw new Error('Use two positive frame rates.');
    return { suffix: '-retimed', format: source.vtt ? 'vtt' : 'srt', content: remapSubtitles(source, time => Math.round(time * (from / to))) };
  }, [number('sourceFps', 'Original frame rate', 24), number('targetFps', 'Target frame rate', 25)]),
};
