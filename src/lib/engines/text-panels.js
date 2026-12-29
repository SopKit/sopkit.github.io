import { Suspense, createElement, lazy } from 'react';

// Text tools with their own live screen. Each one loads only when its page opens.
const panel = (load, props) => {
  const Panel = lazy(load);
  return { Component: () => createElement(Suspense, { fallback: createElement('p', { role: 'status', className: 'py-14 text-center text-sm' }, 'Loading the tool…') }, createElement(Panel, props)) };
};
const nameCase = target => panel(() => import('@/components/tools/text/NameCaseTool'), { target });

export const textPanels = {
  'snake-case': nameCase('snake'),
  'title-case': panel(() => import('@/components/tools/text/TitleCaseTool')),
  'online-markdown-editor': panel(() => import('@/components/tools/text/MarkdownStudio'), { target: 'editor' }),
};
