import { area, output, text, transform } from './common.js';

const example = 'User-agent: *\nDisallow: /internal/\nAllow: /internal/docs/\nSitemap: https://example.com/sitemap.xml';
const productName = /^[a-z_-]+$/i;
const newlines = /\r\n?|\n/;

function lineList(value) {
  return value.split(newlines).map((line) => line.trim()).filter(Boolean);
}

function rulePath(value) {
  if (!value.startsWith('/') || /[\s#\u0000-\u001f]/.test(value)) {
    throw new Error('Each robots path must start with / and contain no spaces or raw #.');
  }
  return value;
}

function canonicalOctets(path) {
  return path.replace(/%[a-fA-F0-9]{2}|[^\x00-\x7f]/gu, (value) => {
    if (!value.startsWith('%')) return encodeURIComponent(value);
    const character = String.fromCharCode(parseInt(value.slice(1), 16));
    return /^[a-z0-9_.~-]$/i.test(character) ? character : value.toUpperCase();
  });
}

function testPath(source, { agent, url }) {
  const token = agent.trim().toLowerCase();
  if (!productName.test(token)) throw new Error('Enter a crawler product token such as Googlebot.');
  if (!/^https?:\/\//i.test(url)) throw new Error('Enter an absolute HTTP or HTTPS URL.');
  const request = new URL(url);
  if (request.username || request.password) throw new Error('Remove credentials from the URL.');
  if (request.pathname === '/robots.txt') return 'Allowed\nThe /robots.txt file is implicitly allowed.';
  const path = request.href.slice(request.origin.length).split('#', 1)[0];
  const query = canonicalOctets(path).replace(/[*$]/g, (character) => (character === '*' ? '%2A' : '%24'));
  const groups = [];
  let group;
  let lastHadRules = false;
  for (const [index, raw] of source.replace(/^\ufeff/, '').split(newlines).entries()) {
    const line = raw.split('#')[0].trim();
    const field = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!field) continue;
    const directive = field[1].toLowerCase();
    const value = field[2].trim();
    if (directive === 'user-agent') {
      if (value !== '*' && !productName.test(value)) continue;
      if (!group || lastHadRules) {
        group = { tags: [], rules: [] };
        groups.push(group);
        lastHadRules = false;
      }
      group.tags.push(value.toLowerCase());
    } else if (group && ['allow', 'disallow'].includes(directive)) {
      lastHadRules = true;
      if (!value || !value.startsWith('/') || /\s/.test(value)) continue;
      group.rules.push({ directive, pattern: canonicalOctets(value), line: index + 1, raw: value });
    }
  }
  const exact = groups.filter((item) => item.tags.includes(token));
  const selected = exact.length ? exact : groups.filter((item) => item.tags.includes('*'));
  let matched;
  for (const item of selected) {
    for (const rule of item.rules) {
      const { pattern } = rule;
      const anchored = pattern.endsWith('$');
      const raw = anchored ? pattern.slice(0, -1) : pattern;
      const parts = raw.split('*');
      let end = parts[0].length;
      let matches = query.startsWith(parts[0]);
      for (let index = 1; index < parts.length && matches; index++) {
        const part = parts[index];
        const at = anchored && index === parts.length - 1 ? query.length - part.length : query.indexOf(part, end);
        matches = at >= end && query.startsWith(part, at);
        end = at + part.length;
      }
      if (!matches || (anchored && end !== query.length)) continue;
      const specificity = raw.replace(/\*|%[A-F0-9]{2}/g, (match) => (match === '*' ? '' : '_')).length;
      if (!matched || specificity > matched.specificity || (specificity === matched.specificity && rule.directive === 'allow')) {
        matched = { ...rule, specificity };
      }
    }
  }
  const status = matched?.directive === 'disallow' ? 'Disallowed' : 'Allowed';
  return [
    status,
    `Path: ${path}`,
    `User-agent group: ${exact.length ? token : selected.length ? '*' : 'none'}`,
    matched ? `Matched line ${matched.line} · ${matched.directive}: ${matched.raw}` : 'No matching rule',
  ].join('\n');
}

export const robots = {
  'robots-txt-generator': transform(
    (input, { agent, allow, sitemap }) => {
      const owner = agent.trim();
      if (owner !== '*' && !productName.test(owner)) {
        throw new Error('Use * or a crawler product token such as Googlebot.');
      }
      const file = [
        `User-agent: ${owner}`,
        ...lineList(allow).map((path) => `Allow: ${rulePath(path)}`),
        ...lineList(input).map((path) => `Disallow: ${rulePath(path)}`),
      ];
      if (file.length === 1) file.push('Disallow:');
      const sitemaps = lineList(sitemap).map((location) => {
        if (!/^https?:\/\//i.test(location)) throw new Error('Sitemap locations must be absolute HTTP or HTTPS URLs.');
        const url = new URL(location);
        if (url.username || url.password || url.hash) {
          throw new Error('Remove credentials and fragments from the sitemap URL.');
        }
        return `Sitemap: ${url.href}`;
      });
      if (sitemaps.length) file.push('', ...sitemaps);
      return output('robots.txt', `${file.join('\n')}\n`);
    },
    '/internal/\n/private/',
    [
      text('agent', 'User-agent', '*'),
      area('allow', 'Allowed paths, one per line', '/internal/docs/'),
      area('sitemap', 'Sitemap URLs, one per line', 'https://example.com/sitemap.xml'),
    ],
  ),
  'robots-txt-tester': transform(testPath, example, [
    text('agent', 'Crawler product token', 'Googlebot'),
    text('url', 'URL to check', 'https://example.com/internal/docs/intro'),
  ]),
};
