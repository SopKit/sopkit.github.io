import { Suspense, createElement, lazy } from 'react';

// Text tools with their own live screen. Each one loads only when its page opens.
const panel = (load, props) => {
  const Panel = lazy(load);
  return { Component: () => createElement(Suspense, { fallback: createElement('p', { role: 'status', className: 'py-14 text-center text-sm' }, 'Loading the tool…') }, createElement(Panel, props)) };
};
const unicodeStyle = family => panel(() => import('@/components/tools/text/UnicodeStyleTool'), { family });
const nameCase = target => panel(() => import('@/components/tools/text/NameCaseTool'), { target });

export const textPanels = {
  'bold-text-generator': unicodeStyle('bold'),
  'italic-text-generator': unicodeStyle('italic'),
  'cursive-text-generator': unicodeStyle('cursive'),
  'small-caps-text': unicodeStyle('small-caps'),
  'bubble-text': unicodeStyle('bubble'),
  'fancy-to-plain-text': panel(() => import('@/components/tools/text/FancyToPlainText')),
  'camel-case': nameCase('camel'),
  'kebab-case': nameCase('kebab'),
  'snake-case': nameCase('snake'),
  'title-case': panel(() => import('@/components/tools/text/TitleCaseTool')),
  'online-markdown-editor': panel(() => import('@/components/tools/text/MarkdownStudio'), { target: 'editor' }),
  'sentence-case': panel(() => import('@/components/tools/text/SentenceCaseTool')),
  'character-counter': panel(() => import('@/components/tools/text/CharacterCounter')),
  'readability-score': panel(() => import('@/components/tools/text/ReadabilityChecker')),
};
