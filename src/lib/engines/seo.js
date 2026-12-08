import { area, escapeHtml, number, output, pick, pretty, text, transform } from './common.js';
import { robots } from './robots.js';

const htmlNamespace = 'http://www.w3.org/1999/xhtml';
const parserNamespace = 'http://www.mozilla.org/newlayout/xml/parsererror.xml';

function parseLocalXml(input) {
  if (/<!DOCTYPE/i.test(input)) throw new Error('Remove the XML DOCTYPE to continue.');
  const document = new DOMParser().parseFromString(input, 'application/xml');
  const firefoxError = document.getElementsByTagNameNS(parserNamespace, 'parsererror')[0];
  const chromiumError = [...document.getElementsByTagNameNS(htmlNamespace, 'parsererror')].find(
    (element) =>
      element.children.length === 3 &&
      element.children[0].localName === 'h3' &&
      element.children[1].localName === 'div' &&
      element.children[2].localName === 'h3' &&
      element.children[0].textContent.startsWith('This page contains the following errors'),
  );
  const error = firefoxError ?? chromiumError;
  if (error) throw new Error(error.textContent.trim());
  return document;
}

const sitemapNamespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const exampleUrl = 'https://example.com/guides';
const sampleHtml = '<h1>Guides</h1>\n<h2>Getting started</h2>\n<h3>Installation</h3>';
const sampleMeta =
  '<meta property="og:title" content="Guides">\n<meta property="og:description" content="Documentation for the app.">\n<meta property="og:image" content="https://example.com/cover.png">';
const siteXml = `<urlset xmlns="${sitemapNamespace}"><url><loc>${exampleUrl}</loc></url></urlset>`;
const breadcrumbSample =
  '{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Guides","item":"https://example.com/guides"}]}';
const jsonLdSample = '{"@type":"Article","headline":"A local browser toolbox","author":{"@type":"Person","name":"Ada Example"}}';
const jsonLdTypes = {
  Article: ['headline', 'author'],
  WebSite: ['name', 'url'],
  Organization: ['name'],
  Product: ['name'],
  BreadcrumbList: ['itemListElement'],
  WebApplication: ['name', 'url'],
};
const nonemptyText = (value) => typeof value === 'string' && value.trim().length > 0;
const objectValue = (value) =>
  Boolean(value) && typeof value === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const validAuthor = (value) => nonemptyText(value) || objectValue(value);
const jsonLdFieldShape = {
  author: (value) => (Array.isArray(value) ? value.length > 0 && value.every(validAuthor) : validAuthor(value)),
  itemListElement: (value) => Array.isArray(value) && value.length > 0 && value.every(objectValue),
};
const frequencies = ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'];

function httpUrl(raw) {
  if (typeof raw !== 'string' || !/^https?:\/\/[^/\\]/i.test(raw)) {
    throw new Error('Use an absolute HTTP or HTTPS URL with a host.');
  }
  const parsed = new URL(raw);
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error('Use an HTTP or HTTPS URL without embedded credentials.');
  }
  return parsed;
}

function sitemapUrl(raw) {
  const parsed = httpUrl(raw);
  if (parsed.hash) throw new Error(`Remove the URL fragment from ${parsed.href}.`);
  if (parsed.href.length >= 2048) throw new Error('Each sitemap URL must be shorter than 2,048 characters.');
  return parsed;
}

function checkSitemapSize(count, file) {
  if (count === 0 || count > 50000) throw new Error('A sitemap must contain between 1 and 50,000 entries.');
  if (new Blob([file]).size > 52428800) throw new Error('A sitemap must be at most 50 MiB uncompressed.');
}

function lastmodDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Enter last modified as YYYY-MM-DD.');
  const parsed = new Date(date);
  if (!Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error('Enter a valid last-modified date.');
  }
  return date;
}

function validateLastmod(value) {
  const parsed = value.match(
    /^(\d{4}-\d{2}-\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00)))?$/,
  );
  if (!parsed) throw new Error(`Invalid sitemap lastmod: ${value}`);
  lastmodDate(parsed[1]);
}

const validPriority = (value) => /^(?:(?:0+(?:\.\d+)?|\.\d+)|0*1(?:\.0+)?)$/.test(value);

function sitemap(input, { lastmod, changefreq, priority }) {
  const urls = [...new Set(input.split(/\r?\n/).map((x) => x.trim()).filter(Boolean).map((url) => sitemapUrl(url).href))];
  if (!urls.length) throw new Error('Enter at least one URL.');
  if (urls.some((url) => new URL(url).origin !== new URL(urls[0]).origin)) {
    throw new Error('Use URLs from one origin per sitemap.');
  }
  const attributes = [];
  if (lastmod) attributes.push(`<lastmod>${lastmodDate(lastmod)}</lastmod>`);
  if (changefreq !== 'Omit') attributes.push(`<changefreq>${changefreq}</changefreq>`);
  if (priority.trim()) {
    const value = Number(priority);
    if (!validPriority(priority.trim())) {
      throw new Error('Enter priority from 0 to 1 or leave it blank.');
    }
    attributes.push(`<priority>${value}</priority>`);
  }
  const body = urls.map((url) => `  <url><loc>${escapeHtml(url)}</loc>${attributes.join('')}</url>`);
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>', `<urlset xmlns="${sitemapNamespace}">`, ...body, '</urlset>', ''].join('\n');
  checkSitemapSize(urls.length, xml);
  return output('sitemap.xml', xml, 'application/xml');
}

function validateSitemap(xml) {
  const doc = parseLocalXml(xml);
  const root = doc.documentElement;
  const entryTag = { urlset: 'url', sitemapindex: 'sitemap' }[root.localName];
  if (!entryTag || root.namespaceURI !== sitemapNamespace) {
    throw new Error('Use a sitemap urlset or sitemapindex in the sitemap XML namespace.');
  }
  checkSitemapSize(root.children.length, xml);
  let origin;
  const seen = new Set();
  for (const [index, node] of [...root.children].entries()) {
    const children = [...node.children];
    if (
      node.localName !== entryTag ||
      node.namespaceURI !== sitemapNamespace ||
      children[0]?.localName !== 'loc' ||
      children[0]?.namespaceURI !== sitemapNamespace
    ) {
      throw new Error(`Entry ${index + 1} must be a ${entryTag} element with exactly one plain-text loc.`);
    }
    const allowed = entryTag === 'url' ? ['loc', 'lastmod', 'changefreq', 'priority'] : ['loc', 'lastmod'];
    let order = -1;
    for (const child of children) {
      if (child.namespaceURI !== sitemapNamespace) {
        order = allowed.length;
        if (!child.namespaceURI) throw new Error('Sitemap extensions require a namespace.');
        continue;
      }
      const step = allowed.indexOf(child.localName);
      if (step <= order || child.children.length) {
        throw new Error(`Invalid or out-of-order ${child.localName} in entry ${index + 1}.`);
      }
      order = step;
      const value = child.textContent.trim();
      if (child.localName === 'lastmod') validateLastmod(value);
      if (child.localName === 'changefreq' && !frequencies.includes(value)) {
        throw new Error(`Invalid sitemap changefreq: ${value}`);
      }
      if (child.localName === 'priority' && !validPriority(value)) {
        throw new Error(`Invalid sitemap priority: ${value}`);
      }
    }
    const url = sitemapUrl(children[0].textContent.trim());
    origin ??= url.origin;
    if (url.origin !== origin) throw new Error(`Entry ${index + 1} uses a different origin.`);
    if (seen.has(url.href)) throw new Error(`Duplicate URL in entry ${index + 1}.`);
    seen.add(url.href);
  }
  return `Valid ${entryTag === 'url' ? 'URL sitemap' : 'sitemap index'} · ${seen.size} entries`;
}

function parseHtml(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content;
}

function headings(html) {
  let previous = 0;
  let top = 0;
  const outline = [];
  const warnings = [];
  for (const heading of parseHtml(html).querySelectorAll('h1,h2,h3,h4,h5,h6')) {
    const level = Number(heading.localName[1]);
    const title = heading.textContent.replace(/\s+/g, ' ').trim();
    outline.push(`${'  '.repeat(level - 1)}H${level} ${title}`);
    if (level > previous + 1) warnings.push(`Skipped heading level before H${level} ${title}`);
    if (level === 1) top++;
    previous = level;
  }
  if (!outline.length) return 'No headings found.';
  if (top !== 1) warnings.push(`Found ${top} H1 headings.`);
  return [...outline, ...(warnings.length ? ['', ...warnings] : [])].join('\n');
}

function socialMeta(html) {
  const tags = {};
  for (const meta of parseHtml(html).querySelectorAll('meta[property],meta[name]')) {
    const name = (meta.getAttribute('property') || meta.getAttribute('name')).toLowerCase();
    if (!/^(og|twitter):/.test(name)) continue;
    (tags[name] ??= []).push((meta.getAttribute('content') ?? '').trim());
  }
  const missing = ['title', 'description', 'image'].filter((name) => !(tags[`og:${name}`] ?? []).some(Boolean));
  const missingTwitter = ['title', 'description', 'image'].filter(
    (name) => !(tags[`twitter:${name}`] ?? []).some(Boolean) && missing.includes(name),
  );
  const invalidImages = [...(tags['og:image'] ?? []), ...(tags['twitter:image'] ?? [])].filter((value) => {
    try {
      httpUrl(value);
      return false;
    } catch {
      return true;
    }
  });
  return pretty({
    tags,
    missingOpenGraph: missing,
    missingTwitterIncludingOpenGraphFallback: missingTwitter,
    invalidImageUrls: invalidImages,
  });
}

function breadcrumbAudit(input) {
  const data = JSON.parse(input);
  const entities = Array.isArray(data) ? data : data?.['@graph'] ?? [data];
  if (!Array.isArray(entities)) throw new Error('Enter JSON-LD with an array of graph entities.');
  const lists = entities.filter((entity) => [entity?.['@type']].flat().includes('BreadcrumbList'));
  if (!lists.length) throw new Error('No BreadcrumbList entity found.');
  return pretty(
    lists.map(({ itemListElement: items }) => {
      if (!Array.isArray(items) || !items.length) return { entries: 0, issues: ['Add at least one ListItem.'] };
      const issues = [];
      for (const [index, entry] of items.entries()) {
        const position = index + 1;
        if (entry?.['@type'] !== 'ListItem') issues.push(`Entry ${position} should have @type ListItem.`);
        if (entry?.position !== position) issues.push(`Entry ${position} should use position ${position}.`);
        const name = entry?.name ?? entry?.item?.name;
        if (typeof name !== 'string' || !name.trim()) issues.push(`Entry ${position} needs a name.`);
        const link = typeof entry?.item === 'string' ? entry.item : entry?.item?.['@id'];
        if (link != null || position < items.length) {
          try {
            httpUrl(link);
          } catch {
            issues.push(`Entry ${position} needs an absolute HTTP(S) item URL.`);
          }
        }
      }
      return { entries: items.length, issues };
    }),
  );
}

function validateJsonLdTypes(data) {
  if (!data || typeof data !== 'object') throw new Error('Enter a JSON-LD object or array of objects.');
  const entries = Array.isArray(data) ? data : Object.hasOwn(data, '@graph') ? data['@graph'] : [data];
  if (!Array.isArray(entries) || !entries.length || entries.some((entry) => !objectValue(entry))) {
    throw new Error('The JSON-LD graph must contain one or more objects.');
  }
  const issues = [];
  const checked = [];
  for (const [index, entry] of entries.entries()) {
    const position = index + 1;
    const types = [entry['@type']]
      .flat()
      .filter(nonemptyText)
      .map((type) => type.trim().replace(/^https?:\/\/schema\.org\//, '').replace(/^schema:/, ''));
    if (!types.length) issues.push(`Entry ${position} needs @type.`);
    for (const type of types) {
      if (!Object.hasOwn(jsonLdTypes, type)) continue;
      checked.push(type);
      for (const property of jsonLdTypes[type]) {
        const value = entry[property];
        if (!(jsonLdFieldShape[property] ?? nonemptyText)(value)) {
          issues.push(`${type} entry ${position} needs a valid ${property}.`);
        }
      }
    }
    for (const key of ['url', 'sameAs']) {
      for (const value of [entry[key]].flat().filter((item) => item != null)) {
        try {
          httpUrl(value);
        } catch {
          issues.push(`Entry ${position} has an invalid ${key} URL.`);
        }
      }
    }
  }
  return { entries: entries.length, checked: [...new Set(checked)], issues };
}

function fitSnippet(ctx, value, limit) {
  const segments =
    typeof Intl.Segmenter === 'function'
      ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)].map((item) => item.segment)
      : Array.from(value);
  if (!ctx || ctx.measureText(value).width <= limit) return value;
  let low = 0;
  let high = segments.length;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (ctx.measureText(`${segments.slice(0, middle).join('')}…`).width <= limit) low = middle;
    else high = middle - 1;
  }
  return `${segments.slice(0, low).join('').trimEnd()}…`;
}

export const seo = {
  ...robots,
  'json-ld-builder': transform(
    async (input, { type }) => {
      const { parse, stringify } = await import('lossless-json');
      const values = parse(input);
      if (!objectValue(values)) throw new Error('Enter a JSON object of properties.');
      const properties = Object.fromEntries(
        Object.entries(values).filter(([key]) => !['@context', '@type', '@graph'].includes(key)),
      );
      const data = { '@context': 'https://schema.org', '@type': type, ...properties };
      const check = validateJsonLdTypes(data);
      if (check.issues.length) throw new Error(check.issues.join('\n'));
      return output(
        'structured-data.jsonld',
        `${stringify(data, null, 2).replace(/</g, '\\u003c')}\n`,
        'application/ld+json',
      );
    },
    '{"headline":"Local browser tools","author":{"@type":"Person","name":"Ada Example"}}',
    [pick('type', 'Schema.org type', Object.keys(jsonLdTypes))],
  ),
  'json-ld-checker': transform((input) => {
    const data = JSON.parse(input);
    const check = validateJsonLdTypes(data);
    const entries = Array.isArray(data) ? data : data['@graph'];
    const contexts = [data, ...(Array.isArray(entries) ? entries : [])].filter((entry) =>
      Object.hasOwn(entry, '@context'),
    );
    const validContextEntry = (value) => value === null || nonemptyText(value) || objectValue(value);
    if (!contexts.length) check.issues.unshift('No @context was supplied.');
    else {
      for (const entry of contexts) {
        const context = entry['@context'];
        if (!(Array.isArray(context) ? context.every(validContextEntry) : validContextEntry(context))) {
          check.issues.push('@context must contain valid context strings, objects, or null.');
        }
      }
    }
    return pretty({ syntax: 'Valid JSON', ...check });
  }, jsonLdSample.replace('{"@type"', '{"@context":"https://schema.org","@type"')),
  'serp-snippet-preview': transform(
    (input, { title, url, width }) => {
      const name = title.replace(/\s+/g, ' ').trim();
      const description = input.replace(/\s+/g, ' ').trim();
      const parsed = httpUrl(url.trim());
      const pixels = Number(width);
      if (!name || !Number.isInteger(pixels) || pixels < 240 || pixels > 800) {
        throw new Error('Enter a title and a preview width from 240 to 800 pixels.');
      }
      const ctx = document.createElement('canvas').getContext('2d');
      if (ctx) ctx.font = '20px Arial';
      const shownTitle = fitSnippet(ctx, name, pixels);
      if (ctx) ctx.font = '14px Arial';
      const shownDescription = fitSnippet(ctx, description, pixels * 1.9);
      const html =
        `<div style="font:14px Arial,sans-serif;max-width:${pixels}px;padding:12px">` +
        `<div style="color:#3c4043;overflow-wrap:anywhere">${escapeHtml(parsed.href)}</div>` +
        `<div style="color:#1a0dab;font-size:20px;margin-top:8px;overflow-wrap:anywhere">${escapeHtml(shownTitle)}</div>` +
        `<div style="color:#4d5156;margin-top:6px;line-height:1.45;overflow-wrap:anywhere">${escapeHtml(shownDescription)}</div></div>`;
      return [
        {
          name: 'Search snippet preview',
          html,
          text:
            `${shownTitle === name ? 'Title fits' : 'Title is truncated'} · ` +
            `${shownDescription === description ? 'Description fits' : 'Description is truncated'} in this approximate preview`,
        },
      ];
    },
    'Work with images, audio, data, and documents right in your browser.',
    [text('title', 'Page title', 'Web toolbox'), text('url', 'Page URL', exampleUrl), number('width', 'Preview width (px)', 580, 240, 800, 1)],
  ),
  'seo-meta-tag-generator': transform(
    (input, { title, canonical, image, card, indexing }) => {
      if (!title.trim()) throw new Error('Enter a page title.');
      const escape = (value) => escapeHtml(value.trim());
      const tags = [
        `<title>${escape(title)}</title>`,
        `<meta property="og:title" content="${escape(title)}">`,
        `<meta name="twitter:card" content="${card}">`,
        `<meta name="robots" content="${indexing}">`,
      ];
      if (input.trim()) {
        tags.push(
          `<meta name="description" content="${escape(input)}">`,
          `<meta property="og:description" content="${escape(input)}">`,
        );
      }
      if (canonical.trim()) {
        const url = escape(httpUrl(canonical.trim()).href);
        tags.push(`<link rel="canonical" href="${url}">`, `<meta property="og:url" content="${url}">`);
      }
      if (image.trim()) tags.push(`<meta property="og:image" content="${escape(httpUrl(image.trim()).href)}">`);
      return output('metadata.html', `${tags.join('\n')}\n`, 'text/html');
    },
    'Browser tools for images, documents and data.',
    [
      text('title', 'Page title', 'Local browser tools'),
      text('canonical', 'Canonical URL (optional)', exampleUrl),
      text('image', 'Social preview image URL (optional)', ''),
      pick('card', 'Twitter card', ['summary', 'summary_large_image']),
      pick('indexing', 'Robots meta directive', ['index, follow', 'noindex, follow', 'index, nofollow', 'noindex, nofollow']),
    ],
  ),
  'sitemap-generator': transform(sitemap, `${exampleUrl}\nhttps://example.com/about`, [
    text('lastmod', 'Last modified date for all pages (optional)', ''),
    pick('changefreq', 'Change frequency', ['Omit', ...frequencies]),
    text('priority', 'Priority from 0 to 1 (optional)', ''),
  ]),
  'xml-sitemap-validator': transform(validateSitemap, siteXml),
  'heading-hierarchy': transform(headings, sampleHtml),
  'social-meta-validator': transform(socialMeta, sampleMeta),
  'breadcrumb-schema-auditor': transform(breadcrumbAudit, breadcrumbSample),
  'resource-hints-generator': transform(
    (input, { relation, purpose, crossOrigin }) => {
      const entries = [
        ...new Set(
          input
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean)
            .map((raw) => {
              const url = httpUrl(raw);
              return relation === 'preconnect' || relation === 'dns-prefetch' ? url.origin : url.href;
            }),
        ),
      ];
      if (entries.length === 0) throw new Error('Enter at least one URL.');
      const attributes =
        (relation === 'preload' ? ` as="${purpose}"` : '') +
        (crossOrigin !== 'Omit' && relation !== 'dns-prefetch' ? ` crossorigin="${crossOrigin}"` : '');
      const result = entries.map((url) => `<link rel="${relation}" href="${escapeHtml(url)}"${attributes}>`).join('\n');
      return output('resource-hints.html', `${result}\n`, 'text/html');
    },
    exampleUrl,
    [
      pick('relation', 'Resource hint', ['preconnect', 'dns-prefetch', 'preload', 'prefetch']),
      pick('purpose', 'Preload resource type', [
        'script',
        'style',
        'font',
        'image',
        'fetch',
        'audio',
        'video',
        'track',
        'document',
        'worker',
      ]),
      pick('crossOrigin', 'Cross-origin mode', ['Omit', 'anonymous', 'use-credentials']),
    ],
  ),
  'llms-txt-generator': transform(
    (input, { name, summary }) => {
      const title = name.replace(/\s+/g, ' ').trim();
      if (!title) throw new Error('Enter the site title.');
      const links = input
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .map((line, index) => {
          const [label, raw, extra] = line.split('\t');
          if (!raw?.trim() || !label.trim() || extra !== undefined) {
            throw new Error(`Use a label, a tab, and an absolute URL on line ${index + 1}.`);
          }
          const markdownLabel = label.trim().replace(/[\\[\]<>]/g, '\\$&');
          const url = httpUrl(raw.trim()).href.replace(/</g, '%3C').replace(/>/g, '%3E');
          return `- [${markdownLabel}](<${url}>)`;
        });
      const description = summary
        .trim()
        .split(/\r?\n/)
        .map((line) => `> ${line}`)
        .join('\n');
      const result = [
        `# ${title}`,
        ...(summary.trim() ? [description] : []),
        ...(links.length ? [`## Pages\n\n${links.join('\n')}`] : []),
      ];
      return output('llms.txt', `${result.join('\n\n')}\n`);
    },
    `Guides\t${exampleUrl}`,
    [text('name', 'Site title', 'Example Site'), area('summary', 'Site summary', 'A collection of guides.')],
  ),
  'url-normalizer': transform((input) => {
    const urls = input
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (!urls.length) throw new Error('Enter at least one URL.');
    return urls.map((url) => httpUrl(url).href).join('\n');
  }, 'HTTPS://EXAMPLE.COM:443/docs/../guides?topic=css#start'),
};
