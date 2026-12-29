import { area, files as fileField, flag, output, pick, pretty, text as textField } from './common.js';

const encodings = new Map([
  ['o200k_base', () => import('gpt-tokenizer/encoding/o200k_base')],
  ['cl100k_base', () => import('gpt-tokenizer/encoding/cl100k_base')],
  ['p50k_base', () => import('gpt-tokenizer/encoding/p50k_base')],
]);
/** Which models use which tokenizer: tiktoken/model.py, https://github.com/openai/tiktoken */
const encodingChoices = [
  'GPT-5, GPT-4.1, GPT-4o, o1, o3, o4-mini (o200k_base)',
  'GPT-4, GPT-3.5 Turbo, text-embedding-3 (cl100k_base)',
  'Old completion models such as text-davinci-003 (p50k_base)',
];
const textOptions = { allowedSpecial: new Set(), disallowedSpecial: new Set() };
const maxBytes = 200_000;
const maxIds = 20_000;

export async function countTokens({ input, files, encoding: choice = 'o200k_base', price = '', includeIds = false }, { signal } = {}) {
  const encoding = String(choice).match(/\w+_base/)?.[0];
  const load = encodings.get(encoding);
  const rate = String(price).trim();
  if (rate && !/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(rate)) throw new Error('Write the price as a plain number, such as 2.50.');
  if (!load) throw new Error('Choose a supported tokenizer encoding.');
  const selectedFile = files?.[0];
  if (!selectedFile && typeof input !== 'string') throw new Error('Enter plain text to count tokens.');
  if ((selectedFile?.size ?? input.length) > maxBytes) throw new Error('Use at most 200 KB of text (200,000 bytes).');
  signal?.throwIfAborted();
  const utf8 = selectedFile ? new Uint8Array(await selectedFile.arrayBuffer()) : new TextEncoder().encode(input);
  if (utf8.length > maxBytes) throw new Error('Use at most 200 KB of text (200,000 bytes).');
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
  const words = text.match(/\S+/g)?.length ?? 0;
  const report = { encoding, tokenCount, words, characters, utf8Bytes: utf8.length };
  if (rate) report.cost = Number((tokenCount * Number(rate) / 1e6).toPrecision(6));
  if (ids) {
    report.tokenIds = ids.slice(0, maxIds);
    report.tokenIdsTruncated = ids.length > maxIds;
  }
  const count = (amount, unit) => `${amount.toLocaleString('en-US')} ${unit}${amount === 1 ? '' : 's'}`;
  const summary = [
    `${count(tokenCount, 'token')} (${encoding})`,
    `${count(words, 'word')}, ${count(characters, 'character')}, ${count(utf8.length, 'byte')}`,
    ...(rate ? [`Cost at ${rate} per million tokens: ${report.cost.toLocaleString('en-US', { maximumSignificantDigits: 6 })}, in the same currency`] : []),
    '',
    'Exact for the OpenAI models named in the list. A chat request adds a few tokens for each message.',
    'Claude, Gemini and Llama split text in their own way, so for them this is an estimate.',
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
      area('input', 'Or paste text (up to 200 KB)', 'Summarise the attached invoice in three bullet points and list every date you find.'),
      pick('encoding', 'Model family', encodingChoices),
      textField('price', 'Price per million tokens (optional, from your provider)', ''),
      flag('includeIds', 'Include up to 20,000 token IDs in the JSON download')],
    run: countTokens,
  },
};
