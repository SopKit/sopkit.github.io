import { area, output, pick, text } from './common.js';
import { AI_CHOICES, buildRobots, robotsReport } from '../seo-tools/robots';

const example = 'User-agent: *\nDisallow: /internal/\nAllow: /internal/docs/\n\nUser-agent: GPTBot\nDisallow: /\n\nSitemap: https://example.com/sitemap.xml';

export const robots = {
  'robots-txt-generator': {
    action: 'Create robots.txt',
    fields: [
      area('input', 'Paths to block, one per line', '/internal/\n/drafts/'),
      area('allow', 'Exceptions to allow, one per line (optional)', '/internal/docs/'),
      text('agent', 'Crawler these rules are for (* means all)', '*'),
      pick('ai', 'AI crawlers', AI_CHOICES),
      area('sitemap', 'Sitemap addresses, one per line (optional)', 'https://example.com/sitemap.xml'),
    ],
    run: ({ input, allow, agent, ai, sitemap }) => {
      const { file, notes } = buildRobots({ agents: agent.replace(/[,;]/g, '\n'), disallow: input, allow, sitemaps: sitemap, ai });
      return notes.length ? [...output('robots.txt', file), { name: 'Worth checking', text: notes.map((note) => `- ${note}`).join('\n') }] : output('robots.txt', file);
    },
  },
  'robots-txt-tester': {
    action: 'Test address',
    fields: [
      area('input', 'Contents of robots.txt', example),
      text('agent', 'Crawler name', 'Googlebot'),
      text('url', 'Address or path to test', 'https://example.com/internal/docs/intro'),
    ],
    run: ({ input, agent, url }) => robotsReport(input, agent, url),
  },
};
