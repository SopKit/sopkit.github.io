import { area, number, pick, flag, output, transform } from './common.js';
import { subtitleTools } from './subtitles.js';
import { lineTools } from './text-lines.js';
import { textPanels } from './text-panels.js';
import { countText, formatSeconds, READING_WPM, secondsFor, SPEAKING_WPM } from '../text/count';
import { dedupeLines, isBlank, sortLines, splitLines, squeezeSpaces } from '../text/line-tools';
import { splitGraphemes } from '../text/platform-length';
import { analyseText, readingEaseBand } from '../text/readability';
import { splitSentences } from '../text/sentences';
import { toHashtag } from '../writers/hashtags';
import { findNumbers } from '../text/find-numbers';
import { showWhitespace } from '../text/invisible';
import { stripHtml } from '../text/strip-html';
import { countPhrases } from '../text/word-frequency';
import { LINE_STYLES, lineThrough, turnUpsideDown } from '../text/turned';

const sample = 'SopKit reads your files locally.\n\nEdit a photo or format some JSON.\nEdit a photo or format some JSON.';
const markdown = '# SopKit notes\n\nEdit **images** and [read the guide](https://developer.mozilla.org/).\n\n## Sample data\n\n- JSON\n- CSV';
const count = value => value.toLocaleString('en-US');
const note = (name, value) => ({ name, text: value });
const list = entries => entries.map(([key, value]) => `${key}: ${value}`).join('\n');
const need = (value, message = 'Paste some text first.') => {
  if (!value.trim()) throw new Error(message);
  return value;
};
const shorten = (value, limit = 160) => {
  const letters = splitGraphemes(value.replace(/\s+/g, ' '));
  return letters.length > limit ? letters.slice(0, limit).join('') + '…' : letters.join('');
};

const decodeReference = reference => {
  const holder = document.implementation.createHTMLDocument('').createElement('div');
  holder.innerHTML = reference;
  return holder.textContent;
};

const QUOTES = [
  [/[\u201c\u201d\u201e\u201f\u2033\u2036\u275d\u275e\uff02]/g, '"'],
  [/[\u2018\u2019\u201a\u201b\u2032\u2035\u02bc\u275b\u275c\uff07]/g, "'"],
];
const DASHES = [[/\u2014/g, '--'], [/[\u2010-\u2013\u2212]/g, '-'], [/\u2026/g, '...'], [/[\u00a0\u202f\u2009]/g, ' ']];
const replaceEach = (value, pairs) => {
  let changes = 0;
  const result = pairs.reduce((current, [pattern, plain]) => current.replace(pattern, () => { changes++; return plain; }), value);
  return { result, changes };
};

const smallest = values => values.reduce((a, b) => Math.min(a, b), Infinity);
const largest = values => values.reduce((a, b) => Math.max(a, b), -Infinity);
const averageWords = (words, sentences) => sentences ? (words / sentences).toFixed(1) : '0';

export const textTools = {
  ...subtitleTools,
  ...lineTools,
  ...textPanels,
  'html-to-markdown': transform(async value => {
    const { default: TurndownService } = await import('turndown');
    const converter = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', hr: '---', emDelimiter: '*' });
    converter.remove(['script', 'style', 'iframe', 'object', 'noscript', 'template', 'title']);
    converter.addRule('strikethrough', { filter: ['del', 's', 'strike'], replacement: content => `~~${content}~~` });
    const cell = node => converter.turndown(node.innerHTML).replace(/\s*\n+\s*/g, '<br>').replaceAll('|', '\\|');
    converter.addRule('table', {
      filter: node => node.nodeName === 'TABLE' && node.rows.length > 0 && !node.querySelector('table'),
      replacement: (_, node) => {
        const rows = [...node.rows].map(row => [...row.cells].flatMap(item => [cell(item), ...Array(Math.max(0, item.colSpan - 1)).fill('')]));
        const width = Math.max(...rows.map(row => row.length));
        const line = row => '| ' + Array.from({ length: width }, (__, index) => row[index] ?? '').join(' | ') + ' |';
        return '\n\n' + [line(rows[0]), '| ' + Array(width).fill('---').join(' | ') + ' |', ...rows.slice(1).map(line)].join('\n') + '\n\n';
      },
    });
    return output('result.md', converter.turndown(need(value, 'Paste some HTML first.')) + '\n', 'text/markdown');
  }, '<h1>Release notes</h1>\n<p>Search is <strong>twice as fast</strong>. Read the <a href="https://example.com/changes">full list</a>.</p>\n<table><tr><th>Version</th><th>Date</th></tr><tr><td>2.1</td><td>30 December</td></tr></table>'),
  'markdown-formatter': transform(async value => {
    const [core, plugin] = await Promise.all([import('prettier/standalone'), import('prettier/plugins/markdown')]);
    return output('formatted.md', await core.format(value, { parser: 'markdown', plugins: [plugin], proseWrap: 'preserve' }), 'text/markdown');
  }, 'Release notes\n===\n\n* Faster search\n* New *export* menu\n\n| Version | Date |\n|-|-|\n| 2.1 | 30 December |\n| 2.0 | 4 May |'),
  'markdown-diff': {
    action: 'Compare',
    fields: [
      area('input', 'Original Markdown', markdown),
      area('second', 'Changed Markdown', markdown.replace('images', 'photos').replace('- CSV', '- CSV\n- YAML')),
      flag('ignoreSpaces', 'Ignore spaces at the end of lines', true),
      number('context', 'Unchanged lines around each change', 3, 0, 100, 1),
    ],
    async run({ input, second, ignoreSpaces, context }) {
      const { createTwoFilesPatch, diffLines } = await import('diff');
      const clean = value => (ignoreSpaces ? value.replace(/[^\S\r\n]+$/gm, '') : value).replace(/\r\n?/g, '\n').replace(/\n*$/, '\n');
      const before = clean(input), after = clean(second);
      if (before === after) return 'The two documents are the same.';
      const around = Number(context);
      if (!Number.isInteger(around) || around < 0) throw new Error('Enter a whole number of unchanged lines, 0 or more.');
      const total = kind => diffLines(before, after).filter(part => part[kind]).reduce((sum, part) => sum + part.count, 0);
      return [
        note('Summary', `${count(total('added'))} added, ${count(total('removed'))} removed`),
        ...output('changes.patch', createTwoFilesPatch('original.md', 'changed.md', before, after, undefined, undefined, { context: around }), 'text/x-diff'),
      ];
    },
  },
  'text-cleaner': {
    action: 'Clean text',
    fields: [
      area('input', 'Text to clean', '  “Order  list”  \n\nMilk\u200b \nmilk\nEggs…\n\n\nEggs…\n'),
      flag('spaces', 'Trim lines and shorten runs of spaces', true),
      flag('empty', 'Remove empty lines', true),
      flag('dedupe', 'Remove repeated lines', false),
      flag('plain', 'Turn curly quotes, long dashes and … into plain keyboard characters', true),
      flag('html', 'Remove HTML tags', false),
      pick('order', 'Order of lines', ['Keep the order', 'Sort A to Z', 'Sort Z to A']),
    ],
    run: ({ input, spaces, empty, dedupe, plain, html, order }) => {
      let value = need(input);
      if (html) value = stripHtml(value, { parseHtml: decodeReference }).text;
      if (plain) value = replaceEach(value, [...QUOTES, ...DASHES]).result;
      if (spaces) value = squeezeSpaces(value).text;
      let rows = splitLines(value);
      if (dedupe) rows = dedupeLines(rows.join('\n'), { caseSensitive: true, trim: false, removeBlank: empty, show: 'unique' }).lines;
      if (empty) rows = rows.filter(row => !isBlank(row));
      if (order !== 'Keep the order') rows = sortLines(rows.join('\n'), { method: 'natural', descending: order === 'Sort Z to A', caseSensitive: false });
      const before = countText(input), result = rows.join('\n'), after = countText(result);
      return [...output('clean.txt', result), note('Before and after', `${count(before.characters)} characters became ${count(after.characters)}; ${count(before.lines)} lines became ${count(after.lines)}`)];
    },
  },
  'text-analyzer': {
    action: 'Analyse text',
    fields: [area('input', 'Text', sample), flag('hideCommon', 'Leave common English words out of the list', true)],
    run: ({ input, hideCommon }) => {
      const stats = countText(need(input)), analysis = analyseText(input);
      const sentences = splitSentences(input).map(({ start, end }) => input.slice(start, end));
      const longest = sentences.reduce((best, item) => countText(item).words > countText(best).words ? item : best, '');
      const total = stats.words, { items: top, different, total: listed } = countPhrases(input, { hideCommon });
      return [
        note('Counts', list([
          ['Words', count(total)], ['Different words', count(different)], ['Characters', count(stats.characters)], ['Characters without spaces', count(stats.charactersNoSpaces)],
          ['Sentences', count(stats.sentences)], ['Paragraphs', count(stats.paragraphs)], ['Lines', count(stats.lines)], ['Words per sentence', averageWords(total, stats.sentences)],
          [`Reading time at ${READING_WPM} words a minute`, formatSeconds(secondsFor(total, READING_WPM))], [`Speaking time at ${SPEAKING_WPM} words a minute`, formatSeconds(secondsFor(total, SPEAKING_WPM))],
          ...(analysis && total >= 30 ? [['Flesch Reading Ease (English)', `${analysis.scores.fleschReadingEase.toFixed(1)}, ${readingEaseBand(analysis.scores.fleschReadingEase).label.toLowerCase()}`]] : []),
        ])),
        note('Most used words', top.slice(0, 20).map(item => `${item.phrase}: ${count(item.count)} (${(100 * item.count / listed).toFixed(1)}%)`).join('\n') || 'Only common words.'),
        note('Longest sentence', shorten(longest, 400)),
      ];
    },
  },
  'sentence-counter': {
    action: 'Count sentences',
    fields: [area('input', 'Text', 'Dr. Rao arrives at 9 a.m. on Monday. Can you meet her at the station? The train from Pune is often late, so check the app before you leave the house!'), flag('showList', 'List every sentence with its length', true)],
    run: ({ input, showList }) => {
      const sentences = splitSentences(need(input)).map(({ start, end }) => input.slice(start, end)).map(value => ({ value, words: countText(value).words }));
      const lengths = sentences.map(item => item.words), words = lengths.reduce((sum, item) => sum + item, 0), analysis = analyseText(input);
      return [
        note('Result', list([
          ['Sentences', count(sentences.length)], ['Words', count(words)], ['Average length', averageWords(words, sentences.length) + ' words'],
          ['Shortest', count(smallest(lengths)) + ' words'], ['Longest', count(largest(lengths)) + ' words'],
          ...(analysis && words >= 30 ? [['Flesch Reading Ease (English)', `${analysis.scores.fleschReadingEase.toFixed(1)}, ${readingEaseBand(analysis.scores.fleschReadingEase).label.toLowerCase()}`]] : []),
        ])),
        ...(showList ? output('sentences.txt', sentences.map((item, index) => `${index + 1}. (${item.words}) ${item.value.replace(/\s+/g, ' ')}`).join('\n')) : []),
      ];
    },
  },
  'line-counter': {
    action: 'Count lines',
    fields: [area('input', 'Text or code', sample)],
    run: ({ input }) => {
      if (!input) throw new Error('Paste some text first.');
      const rows = splitLines(input), blank = rows.filter(isBlank).length;
      const sizes = rows.map(row => splitGraphemes(row).length), longest = largest(sizes), at = sizes.indexOf(longest);
      const seen = new Set(rows.filter(row => !isBlank(row)));
      return [note('Result', list([
        ['Lines', count(rows.length)], ['Lines with text', count(rows.length - blank)], ['Empty lines', count(blank)], ['Different lines with text', count(seen.size)],
        ['Longest line', `line ${count(at + 1)}, ${count(longest)} characters`], ['Average length', (sizes.reduce((sum, item) => sum + item, 0) / rows.length).toFixed(1) + ' characters'],
        ['Line endings', /\r\n/.test(input) ? (/(?<!\r)\n/.test(input) ? 'mixed' : 'Windows (CRLF)') : 'Unix (LF)'],
      ])), note('Longest line', shorten(rows[at], 400) || '(empty)')];
    },
  },
  'reverse-lines': {
    action: 'Reverse lines',
    fields: [area('input', 'Lines', '1. Preheat the oven\n2. Mix the flour\n3. Bake for 25 minutes'), flag('dropEmpty', 'Leave out empty lines', false)],
    run: ({ input, dropEmpty }) => output('reversed.txt', splitLines(need(input)).filter(row => !dropEmpty || !isBlank(row)).reverse().join('\n')),
  },
  'line-numbers': {
    action: 'Apply',
    fields: [
      area('input', 'Text or code', 'const total = items.length;\n\nif (total === 0) {\n  return "empty";\n}'),
      pick('mode', 'What to do', ['Add numbers', 'Remove numbers']),
      number('start', 'Start at', 1, 0, 1000000000, 1),
      pick('style', 'After the number', ['Two spaces', 'Full stop and space', 'Colon and space', 'Bracket and space', 'Tab']),
      flag('align', 'Line the numbers up on the right', true),
      flag('skipEmpty', 'Do not number empty lines', false),
    ],
    run: ({ input, mode, start, style, align, skipEmpty }) => {
      const rows = splitLines(need(input));
      if (mode === 'Remove numbers') {
        const result = rows.map(row => row.replace(/^[^\S\n]*\d+(?:[.:)|\]] ?|\t| {1,2}|$)/, ''));
        const changed = result.filter((row, index) => row !== rows[index]).length;
        if (!changed) throw new Error('No line starts with a number.');
        return [...output('without-numbers.txt', result.join('\n')), note('Changed', `${count(changed)} of ${count(rows.length)} lines`)];
      }
      const first = Number(start);
      if (start === '' || !Number.isInteger(first) || first < 0) throw new Error('Enter a whole number to start at, 0 or more.');
      const after = { 'Two spaces': '  ', 'Full stop and space': '. ', 'Colon and space': ': ', 'Bracket and space': ') ', Tab: '\t' }[style];
      const width = align ? String(first + rows.length - 1).length : 0;
      let current = first;
      return output('numbered.txt', rows.map(row => skipEmpty && isBlank(row) ? row : String(current++).padStart(width) + after + row).join('\n'));
    },
  },
  'extract-numbers': {
    action: 'Extract numbers',
    fields: [
      area('input', 'Text with numbers', 'Invoice 4471 of 2026-12-30: 3 chairs at ₹1,250.50, delivery ₹12,34,567 and a credit of -400.'),
      pick('format', 'Decimal sign in the text', ['Point: 1,234.56', 'Comma: 1.234,56']),
      flag('skipDates', 'Skip dates, times and version numbers', true),
      flag('unique', 'List each number once', false),
      flag('raw', 'Keep the numbers as they are written', false),
    ],
    run: ({ input, format, skipDates, unique, raw }) => {
      const found = findNumbers(need(input), { decimalComma: format.startsWith('Comma'), skipDates, unique });
      if (!found.length) throw new Error('No numbers found. Spelled-out numbers such as "three" are not read.');
      const values = found.map(item => Number(item.plain));
      return [...output('numbers.txt', found.map(item => raw ? item.raw : item.plain).join('\n')), note('Summary', list([
        ['Numbers', count(found.length)], ['Sum', String(Number(values.reduce((sum, item) => sum + item, 0).toPrecision(15)))],
        ['Smallest', String(smallest(values))], ['Largest', String(largest(values))],
      ]))];
    },
  },
  'whitespace-visualizer': {
    action: 'Show hidden characters',
    fields: [area('input', 'Text to inspect', 'Name:\u00a0Asha \n\tTotal\u200b: 42')],
    run: ({ input }) => {
      if (!input) throw new Error('Paste some text first.');
      const { text: shown, found, trailing } = showWhitespace(input);
      return [
        note('Text with marks', shown),
        note('What was found', found.map(item => `${item.mark.trim()}  ${item.name} (${item.code}): ${count(item.count)}, first on line ${count(item.line)}`).join('\n') || 'No spaces, tabs or hidden characters.'),
        ...(trailing.length ? [note('Lines that end in a space or tab', trailing.slice(0, 200).map(count).join(', ') + (trailing.length > 200 ? `, and ${count(trailing.length - 200)} more` : ''))] : []),
      ];
    },
  },
  'trim-whitespace': {
    action: 'Trim lines',
    fields: [area('input', 'Text', '  Hello  \n\tfirst line   \n    second line'), pick('side', 'Remove spaces and tabs from', ['Both ends', 'The end of each line', 'The start of each line']), flag('edges', 'Also remove empty lines at the top and bottom', false)],
    run: ({ input, side, edges }) => {
      const rows = need(input).split(/\r\n?|\n/);
      const cut = { 'Both ends': row => row.trim(), 'The end of each line': row => row.trimEnd(), 'The start of each line': row => row.trimStart() }[side];
      const result = rows.map(cut), changed = result.filter((row, index) => row !== rows[index]).length;
      const joined = result.join('\n');
      return [...output('trimmed.txt', edges ? joined.replace(/^(?:[^\S\n]*\n)+|(?:\n[^\S\n]*)+$/g, '') : joined), note('Changed', `${count(changed)} of ${count(rows.length)} lines`)];
    },
  },
  'strip-html-tags': {
    action: 'Remove tags',
    fields: [
      area('input', 'HTML', '<h2>Opening hours</h2>\n<p>Monday to Friday, 9&nbsp;am &ndash; 6&nbsp;pm.<br>See the <a href="https://example.com/map">map</a>.</p>\n<ul><li>Parking</li><li>Wheelchair access</li></ul>'),
      flag('keepLinks', 'Write the address after each link', false),
    ],
    run: ({ input, keepLinks }) => {
      const result = stripHtml(need(input, 'Paste some HTML first.'), { keepLinks, parseHtml: decodeReference });
      return [...output('plain-text.txt', result.text), note('Removed', `${count(result.tags)} tags`)];
    },
  },
  'smart-quotes': {
    action: 'Make quotes straight',
    fields: [area('input', 'Text with curly quotes', 'She said, “I’m ready — it’s only 6′ away…”'), flag('dashes', 'Also change long dashes, … and no-break spaces', false)],
    run: ({ input, dashes }) => {
      const { result, changes } = replaceEach(need(input), dashes ? [...QUOTES, ...DASHES] : QUOTES);
      return [...output('straight-quotes.txt', result), note('Replaced', `${count(changes)} characters`)];
    },
  },
  'strikethrough-text': {
    action: 'Cross out',
    fields: [area('input', 'Text', 'Old price ₹999'), pick('style', 'Line', Object.keys(LINE_STYLES)), flag('skipSpaces', 'Leave spaces without a line', false)],
    run: ({ input, style, skipSpaces }) => lineThrough(need(input), LINE_STYLES[style], skipSpaces),
  },
  'upside-down-text': {
    action: 'Turn upside down',
    fields: [area('input', 'Text', 'Hello, World 2026!'), flag('smallLetters', 'Use small letters only', false), flag('keepLineOrder', 'Keep the first line at the top', false)],
    run: ({ input, smallLetters, keepLineOrder }) => {
      const { text: turned, unchanged } = turnUpsideDown(need(input), { smallLetters, keepLineOrder });
      return [{ text: turned }, ...(unchanged.length ? [note('No upside-down form exists for', unchanged.slice(0, 40).join(' '))] : [])];
    },
  },
  'hashtag-formatter': {
    action: 'Format hashtags',
    fields: [area('input', 'Words, phrases or old hashtags, separated by commas or lines', 'open source, WebDev, #browser, हिन्दी साहित्य'), pick('style', 'Capitals', ['#OpenSource', '#opensource']), pick('separator', 'Separate with', ['Spaces', 'Line breaks', 'Commas']), flag('bare', 'Leave out the # sign, for apps that add it', false)],
    run: ({ input, style, separator, bare }) => {
      const phrases = need(input).split(/[,;\n]+/).flatMap(part => part.includes('#') ? part.split(/(?=#)|\s+(?=#)/) : [part]).filter(phrase => phrase.replace(/#/g, '').trim());
      const tags = new Map(), dropped = [];
      let repeated = 0;
      for (const phrase of phrases) {
        const tag = toHashtag(phrase, style === '#opensource' ? 'lower' : 'capitals');
        if (!tag) dropped.push(phrase.trim());
        else if (tags.has(tag.toLowerCase())) repeated++;
        else tags.set(tag.toLowerCase(), tag);
      }
      if (!tags.size) throw new Error('No hashtags could be made. A hashtag needs at least one letter.');
      const joint = { Spaces: ' ', 'Line breaks': '\n', Commas: ', ' }[separator] ?? ' ';
      return [
        ...output('hashtags.txt', [...tags.values()].map(tag => bare ? tag.slice(1) : tag).join(joint)),
        note('Hashtags', `${count(tags.size)}${tags.size > 5 ? '. Instagram takes 5 in a post since December 2025.' : ''}`),
        ...(repeated ? [note('Repeats taken out', count(repeated))] : []),
        ...(dropped.length ? [note('Left out, because a hashtag needs a letter', dropped.join(', '))] : []),
      ];
    },
  },
};
