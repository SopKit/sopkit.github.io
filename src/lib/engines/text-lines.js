import { area, flag, number, output, pick, text } from './common.js';
import { removeEmptyLines, shuffleLines, squeezeSpaces } from '../text/line-tools';
import { replaceText } from '../text/find-replace';
import { doubledWords, repeatedPhrases, wordCounts } from '../text/repeats';
import { LIST_FORMATS, extractHashtags, extractMentions, formatItems } from '../text/social-tags';
import { LINK_FILTERS, LINK_FORMATS, buildToc, formatLinks, listLinks } from '../text/markdown-structure';

const need = (value, message = 'Paste some text first.') => {
  if (!value.trim()) throw new Error(message);
  return value;
};
const plural = (count, word) => `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`;
const note = (name, value) => ({ name, text: value });
const wholeNumber = (value, min, max, message) => {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) throw new Error(message);
  return parsed;
};

const notes = `---
title: Release notes
---

# Release notes

Read the [upgrade guide][guide] or the [change list](https://example.com/changes "All versions").

## What is new
### Faster search
### C# client

## What is new

![Search page](images/search.png)

[guide]: https://example.com/upgrade
[old]: https://example.com/2019
`;

export const lineTools = {
  'remove-empty-lines': {
    action: 'Remove empty lines',
    fields: [
      area('input', 'Text with empty lines', 'Milk\n\nBread\n   \n\nEggs\n\n'),
      flag('keepOne', 'Keep one empty line where there was a gap', false),
    ],
    run: ({ input, keepOne }) => {
      const result = removeEmptyLines(need(input), { keepOne });
      return [...output('no-empty-lines.txt', result.text), note('Lines removed', `${result.removed.toLocaleString('en-US')} of ${plural(result.total, 'line')}`)];
    },
  },
  'remove-extra-spaces': {
    action: 'Remove extra spaces',
    fields: [
      area('input', 'Text with extra spaces', '  The   meeting is  on\tFriday ,  not Thursday .  \n\n    Bring   the report !'),
      flag('punctuation', 'Remove spaces before , . ; : ! ?', false),
      flag('indent', 'Keep spaces at the start of lines', false),
    ],
    run: ({ input, punctuation, indent }) => {
      const result = squeezeSpaces(need(input), { tightenPunctuation: punctuation, keepIndent: indent });
      return [...output('clean-spaces.txt', result.text), note('Removed', plural(result.removed, 'character'))];
    },
  },
  'shuffle-lines': {
    action: 'Shuffle',
    fields: [
      area('input', 'Lines to shuffle', 'Ada\nLin\nMo\nGrace\nRavi\nSofia'),
      flag('dropBlank', 'Leave out blank lines', true),
      flag('numbered', 'Number the result', false),
    ],
    run: ({ input, dropBlank, numbered }) => output('shuffled.txt', shuffleLines(need(input, 'Paste at least two lines first.'), { dropBlank, numbered }).join('\n')),
  },
  'find-replace': {
    action: 'Replace all',
    fields: [
      area('input', 'Text', 'The cat sat by the catalogue.\nCat food is on the list: cat, dog, bird.'),
      text('search', 'Find', 'cat'),
      text('replacement', 'Replace with (leave empty to delete)', 'fox'),
      flag('sensitive', 'Match case', true),
      flag('whole', 'Whole words only', false),
      flag('regex', 'Regular expression', false),
    ],
    run: ({ input, search, replacement, sensitive, whole, regex }) => {
      const result = replaceText(need(input), { search, replacement, caseSensitive: sensitive, wholeWord: whole, regex });
      if (!result.count) throw new Error(`Nothing was replaced: "${search}" is not in the text${sensitive ? ' in exactly that spelling. Try turning off Match case' : ''}.`);
      return [...output('replaced.txt', result.text), note('Replacements', plural(result.count, 'replacement'))];
    },
  },
  'duplicate-word-finder': {
    action: 'Find duplicate words',
    fields: [
      area('input', 'Your text', 'The report covers the the first quarter. Sales grew in the first quarter because the team\nteam focused on repeat orders, and repeat orders cost less.'),
      flag('hideCommon', 'Leave out common English words (the, and, of…)', true),
      number('minimum', 'List words used at least this many times', 2, 2, 1000, 1),
    ],
    run: ({ input, hideCommon, minimum }) => {
      const least = wholeNumber(minimum, 2, 1000, 'Enter a whole number from 2 to 1,000 for the word count.');
      const doubles = doubledWords(need(input));
      const counts = wordCounts(input, { hideCommon, minimum: least });
      return [
        note(`Doubled words: ${doubles.length.toLocaleString('en-US')}`, doubles.map(item => `Line ${item.line}: "${item.words}" in "${item.context}"`).join('\n') || 'No word is written twice in a row.'),
        note(`Words used ${least} times or more: ${counts.length.toLocaleString('en-US')}`, counts.map(item => `${item.word} × ${item.count}`).join('\n') || 'No word is used that often.'),
      ];
    },
  },
  'repeated-phrase-finder': {
    action: 'Find repeated phrases',
    fields: [
      area('input', 'Your text', 'At the end of the day, customers want fast delivery. Our plan is simple: customers want fast delivery, so we ship daily. At the end of the day, speed wins.'),
      number('length', 'Shortest phrase to report (words)', 3, 2, 10, 1),
      number('minimum', 'Used at least this many times', 2, 2, 100, 1),
    ],
    run: ({ input, length, minimum }) => {
      const shortest = wholeNumber(length, 2, 10, 'Enter a phrase length from 2 to 10 words.');
      const least = wholeNumber(minimum, 2, 100, 'Enter a whole number from 2 to 100 for the number of uses.');
      const found = repeatedPhrases(need(input), shortest, least);
      return [note(`Repeated phrases: ${found.length.toLocaleString('en-US')}`, found.map(item => `${item.phrase} × ${item.count}`).join('\n') || `No phrase of ${shortest} or more words is used ${least} times.`)];
    },
  },
  'extract-hashtags': {
    action: 'Extract hashtags',
    fields: [
      area('input', 'Posts or captions', 'Launch day! #OpenSource #WebDev\nThanks to everyone who tested it #opensource #हिन्दी\nIssue #42 is fixed: https://example.com/notes#fixes'),
      pick('format', 'Output', LIST_FORMATS),
      flag('mergeCase', 'Treat #Tag and #tag as one', true),
      flag('skipNumbers', 'Skip number-only tags such as #42', true),
    ],
    run: ({ input, format, mergeCase, skipNumbers }) => {
      const found = extractHashtags(need(input), { mergeCase, skipNumbers });
      if (!found.length) throw new Error('No hashtags found. A hashtag is # followed directly by a letter, with no space between.');
      return [...output('hashtags.txt', formatItems(found, format)), note('Found', `${plural(found.length, 'different hashtag')}, ${found.reduce((sum, item) => sum + item.count, 0).toLocaleString('en-US')} in total`)];
    },
  },
  'extract-mentions': {
    action: 'Extract mentions',
    fields: [
      area('input', 'Posts, comments or a guest list', 'Photos by @asha.rao and @lens_club.\nThanks @Asha.Rao! Questions: hello@example.com\nAlso on Mastodon: @asha@photos.example'),
      pick('format', 'Output', LIST_FORMATS),
      flag('mergeCase', 'Treat @Name and @name as one', true),
      flag('allowDots', 'Allow dots and hyphens inside names', true),
    ],
    run: ({ input, format, mergeCase, allowDots }) => {
      const found = extractMentions(need(input), { mergeCase, allowDots });
      if (!found.length) throw new Error('No mentions found. A mention is @ followed directly by a name; email addresses are left out.');
      return [...output('mentions.txt', formatItems(found, format)), note('Found', `${plural(found.length, 'different mention')}, ${found.reduce((sum, item) => sum + item.count, 0).toLocaleString('en-US')} in total`)];
    },
  },
  'markdown-toc': {
    action: 'Create table of contents',
    fields: [
      area('input', 'Markdown', notes),
      number('from', 'Largest heading to include (1 is #, 2 is ##)', 2, 1, 6, 1),
      number('to', 'Smallest heading to include (up to 6)', 6, 1, 6, 1),
    ],
    run: async ({ input, from, to }) => {
      const first = wholeNumber(from, 1, 6, 'Heading levels run from 1 to 6.');
      const last = wholeNumber(to, 1, 6, 'Heading levels run from 1 to 6.');
      if (last < first) throw new Error('The smallest heading level must be the same as the largest or a higher number.');
      const { marked } = await import('marked');
      const toc = buildToc(marked, need(input, 'Paste a Markdown document first.'), { from: first, to: last });
      if (!toc) throw new Error(`No headings from level ${first} to ${last}. A heading needs a space after the #, as in "## Setup".`);
      return output('table-of-contents.md', toc, 'text/markdown');
    },
  },
  'markdown-link-extractor': {
    action: 'Extract links',
    fields: [
      area('input', 'Markdown', notes),
      pick('filter', 'Include', LINK_FILTERS),
      pick('format', 'Output', LINK_FORMATS),
    ],
    run: async ({ input, filter, format }) => {
      const { marked } = await import('marked');
      const links = listLinks(marked, need(input, 'Paste a Markdown document first.'));
      const list = formatLinks(links, filter, format);
      if (!list) throw new Error('No links of that kind found. Links inside code blocks are not counted.');
      return output(format === LINK_FORMATS[2] ? 'links.csv' : 'links.txt', list, format === LINK_FORMATS[2] ? 'text/csv' : 'text/plain');
    },
  },
};
