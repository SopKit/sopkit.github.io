import { lazy } from 'react';
import { area, escapeHtml, files, output, pick, pretty, text, transform } from './common.js';
import { robots } from './robots.js';
import { buildSitemaps, checkSitemap, FREQUENCIES, MAX_BYTES, SITEMAP_NAMESPACE } from '../seo-tools/sitemap';
import { structuredDataReport } from '../seo-tools/structured-data-rules';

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

const sampleHtml =
  '<h1>Sourdough bread for beginners</h1>\n<h2>What you need</h2>\n<h4>Choosing a flour</h4>\n<h2>Method</h2>\n<h3>Mix and rest</h3>\n<h3>Shape and bake</h3>';
const sampleMeta =
  '<meta property="og:title" content="Guides">\n<meta property="og:description" content="Documentation for the app.">\n<meta property="og:image" content="https://example.com/cover.png">';
const breadcrumbSample = pretty({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Recipes', item: 'https://example.com/recipes/' },
    { '@type': 'ListItem', position: 2, name: 'Bread', item: '/recipes/bread/' },
    { '@type': 'ListItem', position: 3, name: 'Sourdough for beginners' },
  ],
});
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

const sitemapSample = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="${SITEMAP_NAMESPACE}">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2026-03-15</lastmod>
  </url>
  <url>
    <loc>/guides/</loc>
    <lastmod>15-03-2026</lastmod>
  </url>
</urlset>`;

async function validateSitemap({ files: [file] = [], input = '' }) {
  let source = input;
  if (file) {
    const head = new Uint8Array(await file.slice(0, 2).arrayBuffer());
    const zipped = head[0] === 0x1f && head[1] === 0x8b;
    try {
      const stream = zipped ? file.stream().pipeThrough(new DecompressionStream('gzip')) : file.stream();
      const reader = stream.getReader();
      const decoder = new TextDecoder('utf-8', { fatal: true });
      let size = 0;
      source = '';
      for (let part = await reader.read(); !part.done; part = await reader.read()) {
        size += part.value.length;
        if (size > 2 * MAX_BYTES) {
          await reader.cancel();
          throw new RangeError('This sitemap is over 100 MB once unpacked. The limit is 50 MB.');
        }
        source += decoder.decode(part.value, { stream: true });
      }
      source += decoder.decode();
    } catch (error) {
      if (error instanceof RangeError) throw error;
      throw new Error(zipped ? 'This .gz file could not be unpacked. It may be damaged or cut short.' : 'This file is not UTF-8 text. A sitemap must be saved as UTF-8.');
    }
  }
  if (!source.trim()) throw new Error('Open a sitemap file or paste its XML.');
  let doc;
  try {
    doc = parseLocalXml(source.replace(/^\uFEFF/, '').trimStart());
  } catch (error) {
    const hint = /&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/i.test(source) ? ' There is an & that is not written as &amp;, which is the usual cause.' : '';
    throw new Error(`The XML cannot be read.${hint} ${error.message}`);
  }
  return checkSitemap(doc, source, new Date().toISOString().slice(0, 10));
}

function parseHtml(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content;
}

function headingText(heading) {
  const label = heading.getAttribute('aria-label');
  if (label?.trim()) return label.trim();
  const copy = heading.cloneNode(true);
  for (const hidden of copy.querySelectorAll('script,style,template')) hidden.remove();
  for (const image of copy.querySelectorAll('img')) image.replaceWith(` ${image.getAttribute('alt') ?? ''} `);
  return copy.textContent.replace(/\s+/g, ' ').trim();
}

function headings(html) {
  const outline = [];
  const fix = [];
  const check = [];
  const counts = [0, 0, 0, 0, 0, 0];
  let previous = null;
  for (const heading of parseHtml(html).querySelectorAll('h1,h2,h3,h4,h5,h6,[role]')) {
    const role = heading.getAttribute('role')?.trim().toLowerCase();
    const native = /^h[1-6]$/.test(heading.localName);
    // role="presentation" and the like take an <h2> out of the outline; role="heading" puts a <div> in.
    if (role ? role !== 'heading' : !native) continue;
    const ariaLevel = Number(heading.getAttribute('aria-level'));
    const level = ariaLevel >= 1 && ariaLevel <= 6 ? Math.trunc(ariaLevel) : native ? Number(heading.localName[1]) : 2;
    const title = headingText(heading);
    const name = `H${level} ${title ? `"${title}"` : `number ${outline.length + 1} in the list`}`;
    const skipped = previous && level > previous.level + 1;
    outline.push(`${'  '.repeat(level - 1)}H${level} ${title || '(empty)'}${skipped ? '   <-- skips a level' : ''}`);
    counts[level - 1]++;
    if (!title) fix.push(`${name} is empty. Screen readers may announce a heading with nothing in it.`);
    if (skipped) {
      fix.push(`${name} follows ${previous.name} directly. Make it H${previous.level + 1}, or add the missing level above it.`);
    }
    if (!previous && level > 1) check.push(`The first heading is ${name}, not an H1. That is normal only if a menu or banner comes before the main heading.`);
    previous = { level, name };
  }
  if (!outline.length) return 'No headings found. Paste the page source (the HTML with its tags), not the text you see on the page.';
  if (counts[0] === 0) check.push('There is no H1, so nothing names the page as a whole.');
  if (counts[0] > 1) check.push(`There are ${counts[0]} H1 headings. That is allowed, but check that each one really is a main title.`);
  const total = counts.map((count, index) => (count ? `${count} H${index + 1}` : '')).filter(Boolean).join(', ');
  return [
    ...outline,
    '',
    `${outline.length} ${outline.length === 1 ? 'heading' : 'headings'}: ${total}`,
    ...(fix.length ? ['', 'To fix', ...fix.map((line) => `- ${line}`)] : ['', 'No skipped levels and no empty headings.']),
    ...(check.length ? ['', 'Worth checking', ...check.map((line) => `- ${line}`)] : []),
  ].join('\n');
}

const cardTypes = ['summary', 'summary_large_image', 'app', 'player'];

function socialMeta(html) {
  const tags = {};
  const wrongAttribute = [];
  for (const meta of parseHtml(html).querySelectorAll('meta[property],meta[name]')) {
    const name = (meta.getAttribute('property') || meta.getAttribute('name')).trim().toLowerCase();
    if (!/^(og|twitter|article|fb):/.test(name)) continue;
    if (name.startsWith('og:') && !meta.hasAttribute('property')) wrongAttribute.push(name);
    (tags[name] ??= []).push((meta.getAttribute('content') ?? '').trim());
  }
  if (!Object.keys(tags).length) {
    return 'No Open Graph or Twitter tags found. Paste the page source, including the part between <head> and </head>.';
  }
  const first = (name) => (tags[name] ?? []).find(Boolean);
  const fix = [];
  const check = [];
  if (!first('og:title')) fix.push('og:title is missing. Facebook then guesses a title from the page.');
  if (!first('og:image')) fix.push('og:image is missing, so the link may be shared without a picture or with one picked by guesswork.');
  if (!first('og:description')) check.push('og:description is missing. The preview may show text picked from the page.');
  if (!first('og:url')) check.push('og:url is missing. The Open Graph protocol asks for it, and Facebook adds up likes and shares under that address.');
  if (!first('og:type')) check.push('og:type is missing. The protocol asks for it; Facebook assumes "website".');
  if (!first('twitter:card')) check.push('twitter:card is missing. X lists it as a required tag. Use summary or summary_large_image.');
  else if (!cardTypes.includes(first('twitter:card'))) fix.push(`twitter:card is "${first('twitter:card')}". X accepts only ${cardTypes.join(', ')}.`);
  for (const name of ['og:image', 'og:url', 'twitter:image']) {
    for (const value of (tags[name] ?? []).filter(Boolean)) {
      try {
        if (httpUrl(value).protocol === 'http:') check.push(`${name} uses http. Use the https address if the file has one.`);
      } catch {
        fix.push(`${name} is "${value}". It must be a full address that starts with https://.`);
      }
    }
  }
  if (first('og:image') && !first('og:image:alt')) check.push('og:image:alt is missing. The protocol says to describe the picture for people who cannot see it.');
  for (const [name, values] of Object.entries(tags)) {
    if (values.some((value) => !value)) fix.push(`${name} is present but empty.`);
    if (values.length > 1 && !/^(og:image|og:video|og:audio|og:locale:alternate|article:)/.test(name)) {
      check.push(`${name} appears ${values.length} times. Keep one, or you cannot tell which will be used.`);
    }
  }
  if (wrongAttribute.length) check.push(`${[...new Set(wrongAttribute)].join(', ')}: written with name=. The Open Graph protocol uses property=.`);
  const main = ['og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'];
  const others = Object.keys(tags).filter((name) => !main.includes(name));
  const from = { 'twitter:title': 'og:title', 'twitter:description': 'og:description', 'twitter:image': 'og:image' };
  const rows = [...main, ...others].flatMap((name) => {
    if (tags[name]) return tags[name].map((value) => `${name}: ${value || '(empty)'}`);
    return [`${name}: ${first(from[name]) ? `(missing, X can use ${from[name]})` : '(missing)'}`];
  });
  return [
    ...rows,
    '',
    ...(fix.length ? ['To fix', ...fix.map((line) => `- ${line}`)] : ['Nothing that would break the preview was found.']),
    ...(check.length ? ['', 'Worth checking', ...check.map((line) => `- ${line}`)] : []),
  ].join('\n');
}

function jsonLdBlocks(input) {
  if (!input.trim()) throw new Error('Paste JSON-LD, or the HTML of a page that contains it.');
  if (!input.trimStart().startsWith('<')) {
    try {
      return [JSON.parse(input)];
    } catch (error) {
      throw new Error(`This is not valid JSON. ${error.message}`);
    }
  }
  const scripts = [...parseHtml(input).querySelectorAll('script[type="application/ld+json" i]')];
  if (!scripts.length) throw new Error('No <script type="application/ld+json"> block in this HTML. Breadcrumbs written as microdata or RDFa are not checked here.');
  return scripts.map((script, index) => {
    try {
      return JSON.parse(script.textContent);
    } catch (error) {
      throw new Error(`JSON-LD block ${index + 1} on this page is not valid JSON. ${error.message}`);
    }
  });
}

const productSample = pretty({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Stoneware mug, 350 ml',
  image: '/photos/mug.jpg',
  offers: { '@type': 'Offer', price: '₹499', priceCurrency: 'INR' },
});

function structuredDataBlocks(input) {
  if (!input.trim()) throw new Error('Paste JSON-LD, or the HTML of a page that contains it.');
  if (!input.trimStart().startsWith('<')) {
    try {
      return [JSON.parse(input)];
    } catch (error) {
      throw new Error(`This is not valid JSON. ${error.message}`);
    }
  }
  const scripts = [...parseHtml(input).querySelectorAll('script[type="application/ld+json" i]')];
  if (!scripts.length) throw new Error('This HTML has no <script type="application/ld+json"> block. Microdata and RDFa are not checked here, and neither is markup that a script adds later.');
  return scripts.map((script, index) => {
    try {
      return JSON.parse(script.textContent);
    } catch (error) {
      throw new Error(`JSON-LD block ${index + 1} is not valid JSON. ${error.message}`);
    }
  });
}

const isBreadcrumbType = (entity) =>
  [entity['@type']].flat().some((type) => typeof type === 'string' && /^(?:https?:\/\/schema\.org\/|schema:)?BreadcrumbList$/.test(type));

function findBreadcrumbs(value, context, found) {
  if (Array.isArray(value)) for (const item of value) findBreadcrumbs(item, context, found);
  else if (value && typeof value === 'object') {
    const here = value['@context'] ?? context;
    if (isBreadcrumbType(value)) found.push({ list: value, context: here });
    for (const [key, child] of Object.entries(value)) if (key !== '@context') findBreadcrumbs(child, here, found);
  }
  return found;
}

function breadcrumbAudit(input) {
  const lists = jsonLdBlocks(input).flatMap((block) => findBreadcrumbs(block, undefined, []));
  if (!lists.length) throw new Error('The JSON is valid, but it has no BreadcrumbList.');
  return lists
    .map(({ list, context }, listIndex) => {
      const items = Array.isArray(list.itemListElement) ? list.itemListElement : [];
      const fix = [];
      const check = [];
      const rows = [];
      if (!JSON.stringify(context ?? '').includes('schema.org')) fix.push('@context is missing or does not name https://schema.org.');
      if (items.length < 2) fix.push(`The list has ${items.length} ${items.length === 1 ? 'item' : 'items'}. Google asks for at least two.`);
      const seen = new Set();
      for (const [index, entry] of items.entries()) {
        const position = index + 1;
        const name = entry?.name ?? entry?.item?.name;
        const link = typeof entry?.item === 'string' ? entry.item : (entry?.item?.['@id'] ?? entry?.item?.url);
        const label = `Item ${position}`;
        if (entry?.item?.url && !entry.item['@id']) check.push(`${label} gives its address as "url". Google documents "@id" for this.`);
        rows.push(`  ${position}. ${typeof name === 'string' && name.trim() ? name.trim() : '(no name)'}  ${link ?? '(no URL)'}`);
        if (![entry?.['@type']].flat().some((type) => /ListItem$/.test(type ?? ''))) fix.push(`${label} needs "@type": "ListItem".`);
        if (entry?.position === undefined) fix.push(`${label} has no position. It should be ${position}.`);
        else if (Number(entry.position) !== position) fix.push(`${label} has position ${JSON.stringify(entry.position)}. Positions count up from 1, so it should be ${position}.`);
        else if (typeof entry.position !== 'number') check.push(`${label}: position is text ("${entry.position}"). Google documents it as a whole number, so remove the quotes.`);
        if (typeof name !== 'string' || !name.trim()) fix.push(`${label} needs a name.`);
        if (link == null) {
          if (position < items.length) fix.push(`${label} needs an item URL. Only the last item may leave it out.`);
          continue;
        }
        try {
          const href = httpUrl(link).href;
          if (seen.has(href)) check.push(`${label} repeats the URL of an earlier item.`);
          seen.add(href);
        } catch {
          fix.push(`${label} has the URL ${JSON.stringify(link)}. Write the full address, starting with https://.`);
        }
      }
      return [
        `Breadcrumb ${listIndex + 1} of ${lists.length}: ${items.length} ${items.length === 1 ? 'item' : 'items'}`,
        ...rows,
        '',
        ...(fix.length ? ['To fix', ...fix.map((line) => `- ${line}`)] : ['No errors found in this breadcrumb.']),
        ...(check.length ? ['', 'Worth checking', ...check.map((line) => `- ${line}`)] : []),
      ].join('\n');
    })
    .join('\n\n');
}

const fontTypes = { woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' };

function resourceHints(input, { relation, purpose, crossOrigin }) {
  const originOnly = relation === 'preconnect' || relation === 'dns-prefetch';
  const entries = [
    ...new Set(
      input
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((raw) => {
          // Files on your own site may be written from the root; connection hints need another host.
          if (!originOnly && /^\/(?!\/)/.test(raw)) return new URL(raw, 'https://own-site.invalid').href.replace('https://own-site.invalid', '');
          try {
            const url = httpUrl(/^\/\//.test(raw) ? `https:${raw}` : raw);
            return originOnly ? url.origin : url.href;
          } catch {
            throw new Error(
              originOnly
                ? `"${raw}" is not a full address. Use the other site's address, such as https://cdn.example.com.`
                : `"${raw}" is not an address. Use a full https:// address, or a path from the root such as /fonts/body.woff2.`,
            );
          }
        }),
    ),
  ];
  if (entries.length === 0) throw new Error('Enter at least one address.');
  const tags = [];
  const headers = [];
  for (const href of entries) {
    const attributes = [];
    if (relation === 'preload') {
      attributes.push(['as', purpose]);
      const type = purpose === 'font' && fontTypes[href.split(/[?#]/)[0].split('.').pop().toLowerCase()];
      if (type) attributes.push(['type', type]);
    }
    // Fonts and fetch() are requested in CORS mode, so without this the browser downloads the file twice.
    const automatic =
      (relation === 'preload' && (purpose === 'font' || purpose === 'fetch')) || (relation === 'preconnect' && href === 'https://fonts.gstatic.com')
        ? 'anonymous'
        : '';
    const cors = crossOrigin === 'Automatic' ? automatic : crossOrigin === 'Leave out' ? '' : crossOrigin;
    if (cors && relation !== 'dns-prefetch') attributes.push(['crossorigin', cors === 'anonymous' ? '' : cors]);
    tags.push(`<link rel="${relation}" href="${escapeHtml(href)}"${attributes.map(([name, value]) => (value ? ` ${name}="${value}"` : ` ${name}`)).join('')}>`);
    headers.push(`<${href}>; rel=${relation}${attributes.map(([name, value]) => (value ? `; ${name}="${value}"` : `; ${name}`)).join('')}`);
  }
  return [
    { name: 'HTML for the <head>', text: `${tags.join('\n')}\n` },
    { name: 'The same as an HTTP header', text: `Link: ${headers.join(', ')}\n` },
  ];
}

const llmsSample = [
  '## Ordering',
  'Delivery areas and times | https://example.com/delivery | Cities, cut-off times and charges',
  'Bulk and wedding orders | https://example.com/bulk',
  '',
  '## Recipes',
  'Sourdough for beginners | https://example.com/recipes/sourdough | Times and weights for one loaf',
].join('\n');

function llmsTxt(input, { name, summary }) {
  const title = name.replace(/\s+/g, ' ').trim();
  if (!title) throw new Error('Enter the site or project name. It is the one part the format requires.');
  const sections = [];
  for (const [index, raw] of input.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line) continue;
    const heading = line.match(/^#{1,6}\s*(.+)$/);
    if (heading) {
      sections.push({ title: heading[1].trim(), links: [] });
      continue;
    }
    const [label, address, ...rest] = (line.includes('|') ? line.split('|') : line.split('\t')).map((part) => part.trim());
    if (!label || !address) throw new Error(`Line ${index + 1}: write the page name, then |, then its address. For example: Delivery | https://example.com/delivery`);
    let url;
    try {
      // Plain (url) form: simple parsers of the format stop at the first closing bracket.
      url = httpUrl(address).href.replace(/\(/g, '%28').replace(/\)/g, '%29');
    } catch {
      throw new Error(`Line ${index + 1}: "${address}" is not a full address. Start it with https://.`);
    }
    if (!sections.length) sections.push({ title: 'Pages', links: [] });
    const note = rest.filter(Boolean).join(' | ');
    sections[sections.length - 1].links.push(`- [${label.replace(/[\\[\]]/g, '\\$&')}](${url})${note ? `: ${note}` : ''}`);
  }
  const quote = summary
    .trim()
    .split(/\r?\n/)
    .map((line) => `> ${line.trim()}`.trimEnd())
    .join('\n');
  const parts = [`# ${title}`];
  if (summary.trim()) parts.push(quote);
  for (const section of sections) if (section.links.length) parts.push(`## ${section.title}\n\n${section.links.join('\n')}`);
  return output('llms.txt', `${parts.join('\n\n')}\n`);
}

export const seo = {
  ...robots,
  'json-ld-builder': { Component: lazy(() => import('@/components/tools/seo/JsonLdBuilder')) },
  'json-ld-checker': {
    action: 'Check structured data',
    fields: [area('input', 'JSON-LD, or the HTML of a page that holds it', productSample)],
    run: ({ input }) => structuredDataReport(structuredDataBlocks(input)),
  },
  'sitemap-generator': {
    action: 'Create sitemap',
    fields: [
      area('input', 'Page addresses, one per line. A date may follow the address.', 'https://example.com/ 2026-03-15\nhttps://example.com/guides/ 2026-02-28\nhttps://example.com/search?type=tea&page=2'),
      text('lastmod', 'Last-modified date for lines without one (optional)', ''),
      pick('changefreq', 'Change frequency (Google ignores it)', ['Leave out', ...FREQUENCIES]),
      text('priority', 'Priority from 0 to 1 (Google ignores it)', ''),
    ],
    run: ({ input, ...options }) => {
      const { files, notes } = buildSitemaps(input, options);
      return [
        ...files.map(({ name, xml, count }) => ({ name, text: files.length > 1 ? `${count.toLocaleString('en-US')} entries. Download the file to see them.` : xml, blob: new Blob([xml], { type: 'application/xml' }) })),
        { name: 'About this sitemap', text: notes.map((note) => `- ${note}`).join('\n') },
      ];
    },
  },
  'xml-sitemap-validator': {
    action: 'Check sitemap',
    fields: [files('files', 'Open sitemap.xml or sitemap.xml.gz (optional)', '.xml,.gz,application/xml,text/xml,application/gzip', false, false), area('input', 'Or paste the sitemap', sitemapSample)],
    run: validateSitemap,
  },
  'heading-hierarchy': { ...transform(headings, sampleHtml), action: 'Check headings' },
  'social-meta-validator': { ...transform(socialMeta, sampleMeta), action: 'Check tags' },
  'breadcrumb-schema-auditor': { ...transform(breadcrumbAudit, breadcrumbSample), action: 'Check breadcrumbs' },
  'resource-hints-generator': {
    ...transform(resourceHints, 'https://cdn.example.com', [
      pick('relation', 'Resource hint', ['preconnect', 'dns-prefetch', 'preload', 'prefetch', 'modulepreload']),
      pick('purpose', 'What the file is (preload only)', ['font', 'style', 'script', 'image', 'fetch', 'track']),
      pick('crossOrigin', 'crossorigin attribute', ['Automatic', 'Leave out', 'anonymous', 'use-credentials']),
    ]),
    action: 'Generate tags',
  },
  'llms-txt-generator': {
    ...transform(llmsTxt, llmsSample, [
      text('name', 'Site or project name', 'Example Bakery'),
      area('summary', 'One-paragraph summary', 'A bakery in Pune that ships sourdough across India. Prices are in rupees and include GST.'),
    ]),
    fields: [
      text('name', 'Site or project name', 'Example Bakery'),
      area('summary', 'One-paragraph summary', 'A bakery in Pune that ships sourdough across India. Prices are in rupees and include GST.'),
      area('input', 'Pages, one per line: name | address | note', llmsSample),
    ],
    action: 'Build llms.txt',
    note: 'Google Search ignores llms.txt. The file is for AI agents and coding assistants that choose to read it.',
  },
  'url-normalizer': transform((input) => {
    const urls = input
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (!urls.length) throw new Error('Enter at least one URL.');
    // RFC 3986: %7E is ~ and %c3 is %C3, so both spellings of an address come out alike.
    const tidyCode = (code) => {
      const sign = String.fromCharCode(parseInt(code.slice(1), 16));
      return /[\w.~-]/.test(sign) ? sign : code.toUpperCase();
    };
    return urls.map((url) => httpUrl(url).href.replace(/%[\da-f]{2}/gi, tidyCode)).join('\n');
  }, 'HTTPS://EXAMPLE.COM:443/docs/../guides?topic=css#start'),
};
