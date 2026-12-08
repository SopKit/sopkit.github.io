import { area, files as fileField, flag, output, pick, pretty } from './common.js';

const encodings = new Map([
  ['o200k_base', () => import('gpt-tokenizer/encoding/o200k_base')],
  ['cl100k_base', () => import('gpt-tokenizer/encoding/cl100k_base')],
  ['p50k_base', () => import('gpt-tokenizer/encoding/p50k_base')],
]);
const textOptions = { allowedSpecial: new Set(), disallowedSpecial: new Set() };
const maxBytes = 200_000;
const maxIds = 20_000;

async function countTokens({ input, files, encoding = 'o200k_base', includeIds = false }, { signal } = {}) {
  const load = encodings.get(encoding);
  if (!load) throw new Error('Choose a supported tokenizer encoding.');
  const selectedFile = files?.[0];
  if (!selectedFile && typeof input !== 'string') throw new Error('Enter plain text to count tokens.');
  if ((selectedFile?.size ?? input.length) > maxBytes) throw new Error('Use text with at most 200,000 UTF-8 bytes.');
  signal?.throwIfAborted();
  const utf8 = selectedFile ? new Uint8Array(await selectedFile.arrayBuffer()) : new TextEncoder().encode(input);
  if (utf8.length > maxBytes) throw new Error('Use text with at most 200,000 UTF-8 bytes.');
  let text;
  try { text = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true }).decode(utf8); }
  catch { throw new Error('Choose a text file encoded as valid UTF-8.'); }
  let characters = 0;
  for (const _ of text) characters++;
  signal?.throwIfAborted();
  const tokenizer = await load();
  signal?.throwIfAborted();
  tokenizer.setMergeCacheSize(0);
  const ids = includeIds ? tokenizer.encode(text, textOptions) : null;
  const tokenCount = ids?.length ?? tokenizer.countTokens(text, textOptions);
  const report = { encoding, tokenCount, characters, utf8Bytes: utf8.length };
  if (ids) {
    report.tokenIds = ids.slice(0, maxIds);
    report.tokenIdsTruncated = ids.length > maxIds;
  }
  const summary = [
    encoding + ' · ' + tokenCount.toLocaleString('en') + ' tokens',
    characters.toLocaleString('en') + ' Unicode code points · ' + utf8.length.toLocaleString('en') + ' UTF-8 bytes',
    'Counts plain text, including any special-token spellings. Chat and API wrappers are excluded.',
  ];
  if (ids) summary.push(report.tokenIdsTruncated
    ? 'The JSON includes the first 20,000 token IDs. The count includes all tokens.'
    : 'The JSON includes all token IDs.');
  const [file] = output('token-count.json', pretty(report), 'application/json');
  return [{ ...file, text: summary.join('\n') }];
}

export const tokenCounter = {
  'token-counter': {
    action: 'Count tokens',
    fields: [fileField('files', 'Open UTF-8 text file (optional)', '.txt,.md,.csv,.json,.jsonl,.log,text/plain', false, false),
      area('input', 'Or paste text (up to 200,000 UTF-8 bytes)', 'SopKit runs locally.'),
      pick('encoding', 'Tokenizer encoding', [...encodings.keys()]),
      flag('includeIds', 'Include up to 20,000 token IDs in the JSON download')],
    run: countTokens,
  },
};
