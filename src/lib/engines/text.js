import { area, number, text, pick, flag, output, transform, lines } from './common.js';
import { subtitleTools } from './subtitles.js';

const sample = 'SopKit reads your files locally.\n\nEdit a photo or format some JSON.\nEdit a photo or format some JSON.';
const markdown = '# SopKit notes\n\nEdit **images** and [read the guide](https://developer.mozilla.org/).\n\n## Sample data\n\n- JSON\n- CSV';
const words = value => value.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) ?? [];
const parts = value => words(value.replace(/([\p{Ll}\d])([\p{Lu}])/gu, '$1 $2').replace(/([\p{Lu}])([\p{Lu}][\p{Ll}])/gu, '$1 $2'));
const lower = value => value.toLocaleLowerCase();
const upper = value => value.toLocaleUpperCase();
const cap = value => upper(Array.from(value)[0] ?? '') + lower(value.slice(Array.from(value)[0]?.length ?? 0));
const cases = {
  'camel-case': value => parts(value).map((w, index) => index ? cap(w) : lower(w)).join(''),
  'pascal-case': value => parts(value).map(cap).join(''),
  'snake-case': value => parts(value).map(lower).join('_'),
  'kebab-case': value => parts(value).map(lower).join('-'),
  'slug-generator': value => value.normalize('NFKD').replace(/\p{M}/gu, '').match(/[\p{L}\p{N}]+/gu)?.map(lower).join('-') ?? '',
  'constant-case': value => parts(value).map(upper).join('_'),
  'dot-case': value => parts(value).map(lower).join('.'),
  'path-case': value => parts(value).map(lower).join('/'),
  lowercase: lower,
  uppercase: upper,
  'title-case': value => value.replace(/\p{L}[\p{L}\p{N}'’]*/gu, cap),
  'sentence-case': value => lower(value).replace(/(^|[.!?]\s+|\n)(\p{L})/gu, (_, prefix, char) => prefix + upper(char)),
};
const trimLines = value => lines(value).map(line => line.trim()).join('\n');
const displayName = slug => slug.replaceAll('-', ' ').replace(/^./, letter => letter.toUpperCase());
const caseLabelToSlug = Object.fromEntries(Object.keys(cases).map(slug => [displayName(slug), slug]));
const caseEntries = Object.fromEntries(Object.entries(cases).map(([slug, run]) => [slug, transform(run, 'SopKit tools')]));
const extract = (pattern, example) => transform(value => [...new Set(value.match(pattern) ?? [])].join('\n'), example);
const sentenceCount = value => Intl.Segmenter
  ? [...new Intl.Segmenter(undefined, { granularity: 'sentence' }).segment(value)].filter(({ segment }) => words(segment).length).length
  : value.trim().split(/[.?!]+\s*/).filter(x => words(x).length).length;
const summarize = value => ({ Words: words(value).length, Characters: [...value].length, 'Without whitespace': [...value.replace(/\s/gu, '')].length,
  Lines: value ? lines(value).length : 0, Sentences: sentenceCount(value), Paragraphs: value.trim() ? value.trim().split(/\n\s*\n/).length : 0,
  'Reading time': Math.ceil(words(value).length / 220) + ' min' });
const counts = value => Object.entries(summarize(value)).map(([key, count]) => `${key}: ${count}`).join('\n');
const counter = key => transform(value => key + ': ' + summarize(value)[key], sample);
async function parseMarkdown(value) {
  const [{ marked }, { default: DOMPurify }] = await Promise.all([import('marked'), import('dompurify')]);
  const rendered = await marked.parse(value);
  return DOMPurify.sanitize(rendered, {
    FORBID_TAGS: ['style', 'script', 'iframe', 'object', 'embed', 'img', 'video', 'audio', 'svg', 'math', 'form', 'input'],
    FORBID_ATTR: ['style', 'src', 'srcset', 'ping', 'action', 'formaction'],
  });
}
function exportMarkdownHtml(value, preview = false) {
  return parseMarkdown(value).then(html => [{
    ...output('rendered.html', html, 'text/html')[0],
    ...(preview ? { html } : {}),
  }]);
}
function repeated(tokens) {
  const counts = new Map();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  return [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([token, amount]) => token + ' × ' + amount).join('\n') || 'No repeats found.';
}

const smallCaps = Array.from('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ');
const inverted = Array.from('ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz');
const unicodeStyles = {
  Bold: [0x1d400, 0x1d41a, 0x1d7ce, {}],
  Italic: [0x1d434, 0x1d44e, 0, { h: 'ℎ' }],
  Script: [0x1d49c, 0x1d4b6, 0, { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' }],
  Bubble: [0x24b6, 0x24d0, 0x2460 - 1, { '0': '⓪' }],
};
function styled(value, style) {
  if (style === 'Strikethrough') return [...value].map(c => /\s/.test(c) ? c : c + '\u0336').join('');
  if (style === 'Upside down') return [...value].reverse().map(c => /[a-z]/i.test(c) ? inverted[lower(c).charCodeAt(0) - 97] : ({ '?': '¿', '!': '¡', '.': '˙', ',': '‘', '(': ')', ')': '(' })[c] ?? c).join('');
  if (style === 'Small caps') return [...value].map(c => /[a-z]/i.test(c) ? smallCaps[lower(c).charCodeAt(0) - 97] : c).join('');
  const [big, tiny, num, missing] = unicodeStyles[style];
  return [...value].map(c => {
    if (missing[c]) return missing[c];
    if (/[A-Z]/.test(c)) return String.fromCodePoint(big + c.charCodeAt(0) - 65);
    if (/[a-z]/.test(c)) return String.fromCodePoint(tiny + c.charCodeAt(0) - 97);
    if (num && /[0-9]/.test(c)) return String.fromCodePoint(num + Number(c));
    return c;
  }).join('');
}
const fancyStyles = { 'bold-text-generator': 'Bold', 'italic-text-generator': 'Italic', 'cursive-text-generator': 'Script', 'strikethrough-text': 'Strikethrough', 'upside-down-text': 'Upside down', 'small-caps-text': 'Small caps', 'bubble-text': 'Bubble' };
const fancy = Object.fromEntries(Object.entries(fancyStyles).map(([slug, style]) => [slug, transform(value => styled(value, style), 'SopKit 123')]));
const diff = (label, first) => transform(async (a, { second }) => {
  const { createPatch } = await import('diff');
  return createPatch(label, a + '\n', second + '\n');
}, first, [area('second', 'Revised text', first.replace('SopKit', 'The toolbox').replace('locally', 'on your device'))]);
function syllables(word) {
  const letters = word.toLowerCase().replace(/[^a-z]/g, '');
  if (letters.length <= 3) return 1;
  const groups = letters.replace(/(?:[^l]e|[^aeiouy]ed|[^aeiouy]es)$/, '').replace(/^y/, '').match(/[aeiouy]+/g);
  return Math.max(1, groups?.length ?? 0);
}
function readability(value) {
  const terms = value.match(/[a-z]+(?:['’][a-z]+)*/gi) ?? [];
  if (!terms.length) throw new Error('Enter some English prose.');
  const sentenceTotal = Math.max(1, sentenceCount(value));
  const syllableTotal = terms.reduce((sum, term) => sum + syllables(term), 0);
  const letterCount = terms.join('').replace(/['’]/g, '').length;
  const perSentence = terms.length / sentenceTotal, perWord = syllableTotal / terms.length;
  const complex = terms.filter(word => syllables(word) >= 3).length;
  const metrics = {
    'Flesch reading ease': 206.835 - 1.015 * perSentence - 84.6 * perWord,
    'Flesch-Kincaid grade': .39 * perSentence + 11.8 * perWord - 15.59,
    'Gunning Fog index': .4 * (perSentence + 100 * complex / terms.length),
    'Coleman-Liau index': 5.88 * letterCount / terms.length - 29.6 / perSentence - 15.8,
  };
  return ['Estimated scores for English prose', ...Object.entries(metrics).map(([name, value]) => name + ': ' + value.toFixed(2)),
    terms.length + ' words · ' + sentenceTotal + ' sentences · ' + syllableTotal + ' estimated syllables'].join('\n');
}
export const textTools = {
  ...subtitleTools,
  ...caseEntries,
  ...fancy,
  'markdown-editor': transform(value => exportMarkdownHtml(value, true), markdown),
  'markdown-preview': transform(value => exportMarkdownHtml(value, true), markdown),
  'markdown-to-html': transform(value => exportMarkdownHtml(value), markdown),
  'html-to-markdown': transform(async value => {
    const { default: TurndownService } = await import('turndown');
    const converter = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });
    converter.remove(['script', 'style', 'iframe', 'object']);
    return output('result.md', converter.turndown(value), 'text/markdown');
  }, '<h1>SopKit</h1><p>Process files <strong>locally</strong>.</p>'),
  'markdown-toc': transform(value => {
    const found = lines(value).reduce((state, line) => {
      const match = /^ {0,3}(`{3,}|~{3,})/.exec(line);
      if (match) { if (!state.fence) state.fence = match[1]; else if (match[1][0] === state.fence[0] && match[1].length >= state.fence.length) state.fence = ''; return state; }
      const header = /^(#{1,6})\s+(.+?)\s*#*$/.exec(line);
      if (header && !state.fence) state.headers.push(header);
      return state;
    }, { fence: '', headers: [] }).headers;
    const min = Math.min(...found.map(([, marks]) => marks.length));
    const duplicates = new Map();
    return found.map(([, marks, label]) => {
      const base = lower(label).replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-');
      const count = duplicates.get(base) ?? 0; duplicates.set(base, count + 1);
      return '  '.repeat(marks.length - min) + '- [' + label + '](#' + base + (count ? '-' + count : '') + ')';
    }).join('\n');
  }, markdown),
  'markdown-link-extractor': transform(async value => {
    const { marked } = await import('marked');
    const entries = [];
    marked.walkTokens(marked.lexer(value), node => { if (node.type === 'link' || node.type === 'image') entries.push(`${node.text}\t${node.href}`); });
    return entries.join('\n');
  }, markdown),
  'markdown-formatter': transform(async value => {
    const [core, plugin] = await Promise.all([import('prettier/standalone'), import('prettier/plugins/markdown')]);
    return output('formatted.md', await core.format(value, { parser: 'markdown', plugins: [plugin], proseWrap: 'preserve' }), 'text/markdown');
  }, markdown),
  'markdown-diff': diff('notes.md', markdown),
  'text-diff': diff('text.txt', sample),
  'diff-checker': diff('document.txt', sample),
  'text-cleaner': transform((value, { trim, dedupe, empty }) => {
    let list = lines(value);
    if (trim) list = list.map(x => x.trim());
    if (empty) list = list.filter(x => x.trim());
    if (dedupe) list = [...new Set(list)];
    return list.join('\n');
  }, sample, [flag('trim', 'Trim each line', true), flag('dedupe', 'Remove duplicates', true), flag('empty', 'Remove empty lines', true)]),
  'word-counter': transform(counts, sample),
  'text-analyzer': transform(value => counts(value) + '\n\nRepeated words\n' + repeated(words(lower(value))), sample),
  'readability-score': transform(readability, 'Short sentences are often easier to read. Try a paragraph from your document.'),
  'keyword-density': transform((value, { phrase }) => {
    const source = words(lower(value)), search = words(lower(phrase));
    if (!source.length || !search.length) throw new Error('Enter text and a target phrase.');
    let matches = 0;
    for (let index = 0; index <= source.length - search.length; index++) {
      if (search.every((word, offset) => source[index + offset] === word)) {
        matches++;
        index += search.length - 1;
      }
    }
    return matches + ' phrase matches · ' + source.length + ' words\nMatched words: ' +
      (100 * matches * search.length / source.length).toFixed(2) + '%';
  }, sample, [text('phrase', 'Target word or phrase', 'SopKit')]),
  'character-counter': counter('Characters'),
  'reading-time': transform((value, { speed }) => {
    const wpm = Number(speed);
    if (!Number.isFinite(wpm) || wpm <= 0) throw new Error('Enter a positive reading speed.');
    const seconds = Math.ceil(words(value).length / wpm * 60);
    return `${Math.floor(seconds / 60)} min ${seconds % 60} sec`;
  }, sample, [number('speed', 'Words per minute', 220, 1, 2000)]),
  'sentence-counter': counter('Sentences'),
  'paragraph-counter': counter('Paragraphs'),
  'line-counter': counter('Lines'),
  'case-converter': transform(
    (value, { format }) => {
      const fn = cases[caseLabelToSlug[format] ?? format];
      if (!fn) throw new Error('Choose a valid output case.');
      return fn(value);
    },
    'SopKit tools',
    [pick('format', 'Output case', Object.keys(caseLabelToSlug), 'Camel case')],
  ),
  'remove-duplicate-lines': transform(value => [...new Set(lines(value))].join('\n'), sample),
  'sort-lines': transform((value, { order }) => lines(value).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }) * (order === 'Descending' ? -1 : 1)).join('\n'), 'Lemon\nApple\nPear', [pick('order', 'Order', ['Ascending', 'Descending'])]),
  'reverse-lines': transform(value => lines(value).reverse().join('\n'), sample),
  'remove-empty-lines': transform(value => lines(value).filter(line => line.trim()).join('\n'), sample),
  'extract-urls': extract(/https?:\/\/[^\s<>"')]+[^\s<>"'),.;!?]|https?:\/\/[^\s<>"')]+/gi, markdown),
  'extract-emails': extract(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, 'Ada: ada@example.com, Lin: lin@example.org'),
  'extract-hashtags': extract(/#[\p{L}\p{N}_]+/gu, 'Made with #SopKit and #OpenSource'),
  'extract-mentions': extract(/(?<![\p{L}\p{N}.])@[\p{L}\p{N}_]+/gu, 'Hello @ada and @lin'),
  'extract-numbers': extract(/[-+]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?/gi, '12 tools, 0 uploads, 3.14'),
  'extract-phone-numbers': extract(/(?<!\d)(?:\+\d{1,3}[ .-]?)?(?:\(\d{2,4}\)|\d{2,4})[ .-]\d{3,4}[ .-]\d{4}(?!\d)/g, 'Call +1 (202) 555-0148 or 212-555-0182.'),
  'lorem-ipsum': { fields: [number('paragraphs', 'Paragraphs', 3, 1, 50, 1), number('sentences', 'Sentences per paragraph', 3, 1, 15, 1)], run: ({ paragraphs, sentences }) => {
    const pCount = Number(paragraphs), sCount = Number(sentences);
    if (!Number.isInteger(pCount) || pCount < 1 || !Number.isInteger(sCount) || sCount < 1) throw new Error('Enter positive counts for paragraphs and sentences.');
    const pool = ['Lorem ipsum dolor sit amet, consectetur adipiscing elit.', 'Vivamus lacinia tellus sit amet libero varius, vitae sodales dolor feugiat.',
      'Nam lacinia tincidunt enim, quis imperdiet justo porttitor id.', 'Integer eu massa vel sem aliquam hendrerit.',
      'Suspendisse potenti, sed ut dui non nulla placerat laoreet.', 'Donec accumsan eros ut laoreet vestibulum.'];
    return Array.from({ length: pCount }, (_, i) => Array.from({ length: sCount }, (_, j) => pool[(i * 3 + j) % pool.length]).join(' ')).join('\n\n');
  }},
  'find-replace': transform((value, { search, replacement, sensitive }) => {
    if (!search) throw new Error('Enter text to find.');
    if (sensitive) return value.replaceAll(search, () => replacement);
    return value.replaceAll(new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), () => replacement);
  }, sample, [text('search', 'Find', 'a photo'), text('replacement', 'Replace with', 'an image'), flag('sensitive', 'Match case', true)]),
  'line-numbers': transform((value, { start }) => {
    const offset = Number(start);
    if (!Number.isFinite(offset)) throw new Error('Enter a valid starting line number.');
    return lines(value).map((line, i) => (offset + i) + '  ' + line).join('\n');
  }, sample, [number('start', 'Start at', 1, 0, 1000000000, 1)]),
  'whitespace-visualizer': transform(value => value.replaceAll(' ', '·').replaceAll('\t', '→').replaceAll('\r', '␍').replaceAll('\n', '↵\n'), 'Hello  there!\n\tSopKit'),
  'duplicate-word-finder': transform(value => repeated(words(lower(value))), sample),
  'repeated-phrase-finder': transform((value, { length }) => {
    const span = Number(length);
    if (!Number.isInteger(span) || span < 2 || span > 10) throw new Error('Enter 2 to 10 words per phrase.');
    const tokens = words(lower(value));
    return repeated(tokens.slice(0, Math.max(0, tokens.length - span + 1)).map((_, index) => tokens.slice(index, index + span).join(' ')));
  }, sample, [number('length', 'Words per phrase', 3, 2, 10, 1)]),
  'shuffle-lines': transform(value => {
    const list = lines(value);
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list.join('\n');
  }, 'Ada\nLin\nMo\nGrace'),
  'trim-whitespace': transform(trimLines, '  Hello  \n SopKit   '),
  'remove-extra-spaces': transform(value => lines(value).map(line => line.replace(/[^\S\r\n]+/g, ' ').trim()).join('\n'), '  hello    from\tSopKit  '),
  'strip-html-tags': transform(value => {
    const doc = document.implementation.createHTMLDocument();
    const template = doc.createElement('template');
    template.innerHTML = value;
    template.content.querySelectorAll('script,style,template').forEach(e => e.remove());
    return template.content.textContent;
  }, '<p>Open <strong>your files</strong>.</p>'),
  'smart-quotes': transform(value => value.replace(/[“”„‟]/g, '"').replace(/[‘’‚‛]/g, "'"), 'She said, “I’m ready…”'),
  'fancy-text-generator': transform((value, { style }) => styled(value, style), 'SopKit 123', [pick('style', 'Style', [...Object.keys(unicodeStyles), 'Strikethrough', 'Upside down', 'Small caps'])]),
  'fancy-to-plain-text': transform(value => value.normalize('NFKC').replaceAll('\u0336', ''), '𝐒𝐨𝐩𝐊𝐢𝐭 ①'),
  'social-character-counter': transform(value => {
    const length = Array.from(value).length;
    return Object.entries({ X: 280, Bluesky: 300, Mastodon: 500, Instagram: 2200, LinkedIn: 3000 }).map(([platform, max]) => `${platform}: ${length}/${max} (${max - length} remaining)`).join('\n');
  }, sample),
  'caption-formatter': transform(value => trimLines(value).replace(/\n{3,}/g, '\n\n'), 'Our latest project!  \n\n\n  Built in the browser.  \n  #SopKit'),
  'line-break-formatter': transform(value => trimLines(value).replace(/\n{3,}/g, '\n\n'), 'Line one\n\n\n Line two '),
  'hashtag-formatter': transform(value => [...new Set(value.split(/[\s,]+/).filter(Boolean).map(tag => tag.replace(/[^\p{L}\p{N}_]/gu, '')).filter(Boolean))].map(tag => '#' + tag).join(' '), 'SopKit, OpenSource, #browser'),
  'thread-splitter': transform((value, { limit }) => {
    const maxChars = Number(limit);
    if (!Number.isInteger(maxChars) || maxChars < 10 || maxChars > 5000) throw new Error('Choose a limit from 10 to 5,000 characters.');
    const posts = [];
    const prefix = () => `${posts.length + 1}. `;
    const available = () => maxChars - prefix().length;
    const add = content => posts.push(prefix() + content.join(''));
    let chunk = [];
    for (const token of value.trim().split(/\s+/).filter(Boolean)) {
      const characters = Array.from(token);
      if (chunk.length && chunk.length + 1 + characters.length <= available()) {
        chunk.push(' ', ...characters);
        continue;
      }
      if (chunk.length) add(chunk);
      let start = 0;
      while (characters.length - start > available()) {
        const end = start + available();
        add(characters.slice(start, end));
        start = end;
      }
      chunk = characters.slice(start);
    }
    if (chunk.length) add(chunk);
    return posts.join('\n\n');
  }, sample, [number('limit', 'Maximum characters per post', 280, 10, 5000, 1)]),
};
