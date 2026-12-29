import { area, escapeHtml, output, pick, pretty, text, transform } from './common.js';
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
const sampleHtml =
  '<h1>Sourdough bread for beginners</h1>\n<h2>What you need</h2>\n<h4>Choosing a flour</h4>\n<h2>Method</h2>\n<h3>Mix and rest</h3>\n<h3>Shape and bake</h3>';
const sampleMeta =
  '<meta property="og:title" content="Guides">\n<meta property="og:description" content="Documentation for the app.">\n<meta property="og:image" content="https://example.com/cover.png">';
const siteXml = `<urlset xmlns="${sitemapNamespace}"><url><loc>${exampleUrl}</loc></url></urlset>`;
const breadcrumbSample = pretty({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Recipes', item: 'https://example.com/recipes/' },
    { '@type': 'ListItem', position: 2, name: 'Bread', item: '/recipes/bread/' },
    { '@type': 'ListItem', position: 3, name: 'Sourdough for beginners' },
  ],
});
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
  'sitemap-generator': transform(sitemap, `${exampleUrl}\nhttps://example.com/about`, [
    text('lastmod', 'Last modified date for all pages (optional)', ''),
    pick('changefreq', 'Change frequency', ['Omit', ...frequencies]),
    text('priority', 'Priority from 0 to 1 (optional)', ''),
  ]),
  'xml-sitemap-validator': transform(validateSitemap, siteXml),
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
