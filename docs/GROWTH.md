# SopKit growth plan: AdSense re-review, revenue channels, distribution

Written 2026-11-15, after the AdSense rejection for "low-value content" (Google's wording:
the site must provide substantial unique value, show ongoing curation and structural
maintenance, and generate genuine user interest). Read with `docs/SEO-UNSPAM-DECISIONS.md`,
which records the evidence behind every removal and rewrite.

## 1. What was fixed before asking for another review

| Problem the reviewer saw | What changed | Where |
|---|---|---|
| Hundreds of near-identical tool pages | 640 to 454 tools over three phases: keyword-alias doorways deleted, 148 long-tail pages folded into 18, 98 server-dependent tools that errored on every input retired, 55+ duplicate or bait URLs merged with 301s | phases 1 to 3 of the decisions doc |
| Templated prose on every page | Prose renders only when it passes a 6-gram uniqueness audit; templated fallbacks deleted; hidden SEO text removed | `src/data/content-curation.ts`, `scripts/audit-content-uniqueness.ts` |
| Highest-demand pages were thin (PDF compressor 12 words of its own text) | 24 top tools have notes written from their code: method, limits, worked examples, honest weaknesses, FAQs | `src/data/curated/*.ts` |
| Descriptions promising features the tool does not have | Registry text corrected for 13 tools | `src/constants/tools.json` |
| Thin, mass-dated blog | 51 thin or duplicate posts retired; dates now come from git history with real `dateModified`; new long-form guides around the curated tools | `src/constants/blog-data.ts` |
| Weak trust signals | Named maintainer on About, real contact routes, editorial policy with AI-assistance disclosure, How We Test Tools methodology, privacy policy that matches the actual GA4/Clarity/AdSense behaviour | `src/app/(company)/*` |

## 2. Before you click "Request review"

Do these in order. Re-applying too early is the most common reason a second review
fails the same way: the reviewer sees the cached old site.

1. **Deploy and verify the live site, not the repo.** Spot-check /pdf-compressor/,
   /emi-calculator/, /privacy/, /how-we-test-tools/ and two retired URLs (for example
   /loan-calculator/ must land on /emi-calculator/).
2. **Fix the tools the curated notes admit are wrong**, in this priority:
   - /income-tax-calculator/ uses FY 2024-25 new-regime slabs (3/7/10/12/15 lakh, rebate to
     7 lakh). FY 2025-26 and FY 2026-27 use 4/8/12/16/20/24 lakh with nil tax up to 12 lakh
     taxable. A calculator that gives a wrong tax figure is the single worst page to have
     under review. Update the component, then update the curated note in
     `src/data/curated/calculators.ts`.
   - /passport-photo-maker/: zoom is not applied to the exported image and the print sheets
     are not passport size. Fix, then curate it.
   - /date-difference-calculator/ can show negative days across month ends; image
     compressor names ORIGINAL-format PNGs `.jpg`; pdf-to-jpg DPI labels are wrong.
3. **Set up a Google-certified consent message** in AdSense (Privacy & messaging, European
   regulations message) for EEA/UK/Switzerland. Since January 2024 Google requires a
   certified CMP for personalised ads there; the site's own banner is not one. Keep the
   existing banner for analytics, or replace both with the Google message.
4. **Wait for recrawl.** Submit the sitemap in Search Console and Bing Webmaster Tools
   (IndexNow already runs daily from `.github/workflows/bing-and-indexnow-daily.yml`).
   Wait until Search Console shows the retired URLs as "Page with redirect" and the
   curated pages as recrawled after 2026-11-15. Expect 3 to 6 weeks.
5. **Have real traffic.** "Genuine user interest" is judged partly on whether people
   visit and come back. There is no published threshold; aim for steady organic visits
   every day over several weeks (GA4 with consent, or Search Console clicks) before
   re-applying. Section 4 is how to get them.
6. **Check `ads.txt`** is served at https://sopkit.space/ads.txt with the publisher line,
   and that no ad slot uses the placeholder IDs in `src/constants/config.ts` (they are
   rejected by `isValidAdSenseSlotId`; real slot IDs must be created in AdSense first).
7. Then request review. If rejected again with the same reason, curate the next 25 tools
   from `docs/thin-content-triage-2026-11-15.tsv` (popular first) and consider noindexing
   the uncurated long tail rather than adding more pages.

## 3. Revenue channels other than AdSense

Ordered by fit with what the site already has and by effort.

1. **Developer packages and CLI (already built).** `packages/` holds 13 npm packages
   (`@sopkit/json`, `@sopkit/password`, `@sopkit/uuid`, `@sopkit/cli`, and others). They
   earn nothing directly, but they are the best backlink and brand source: README links
   to the matching tool page, "Used by" badges, and GitHub Sponsors on the repo. Add
   `funding` to each package.json.
2. **Ethical developer ads on developer pages.** Carbon Ads or EthicalAds suit the ~110
   developer tools (JSON formatter, JWT decoder, regex tools). One small, non-tracking ad
   per page; no consent banner needed for EthicalAds' contextual model. Apply once
   developer pages have consistent traffic; both networks review traffic quality.
3. **Affiliate links on high-intent guides.** Only where a paid product genuinely does
   what the free tool cannot: desktop PDF editors with OCR for the PDF to Word guide,
   password managers for the password guide, background-removal software for product
   photographers. Disclose next to the link (the editorial policy already commits to
   this), and never on tool pages themselves.
4. **Hosted API through `sopkit-backend`.** The Cloudflare Worker exists but serves a
   placeholder. A small paid API (PDF compress/merge, image resize to exact KB, QR
   generation) with a free tier matches what people already use in the browser. Needs:
   real endpoints, `safeFetch` and file validation from `src/server/security/`, usage
   keys and a Stripe/Razorpay checkout. Start only after organic traffic shows which
   tools people use repeatedly.
5. **Sponsored tool listings, clearly labelled.** A "Sponsored" card in a hub, sold to
   related SaaS products, priced per month. Never change a tool's behaviour or ranking for
   money; label it as an ad in the card.
6. **Newsletter.** Monthly "new and fixed tools" email (Buttondown or a similar service),
   later with one sponsor slot. Grows slowly, but subscribers are the return-visit signal
   AdSense reviewers look for.
7. **Embeds.** Tools already have iframe embed codes. A free embed with a small "Powered
   by SopKit" link drives backlinks; a paid white-label embed for schools and coaching
   institutes (exam photo resizers, CGPA converter) is a plausible later product.

## 4. Distribution

- **Search engines.** Search Console and Bing Webmaster Tools verified; IndexNow pings
  daily. Bing's index feeds Copilot and some ChatGPT search results, so do not skip Bing.
  The markdown mirror (`/tool-markdown/<id>.md`) and `llms.txt` exist for AI crawlers;
  regenerate with `node scripts/generate-llms.mjs` after content changes.
- **Product Hunt.** Launch a focused product, not "454 tools": for example "Private PDF and
  image tools that run in your browser". Prepare the gallery from the curated tools.
- **Reddit and communities (help first, link second).** r/IndianStudents and exam
  subreddits for the photo/signature resizers and CGPA converter; r/IndiaTax and
  r/personalfinanceindia for EMI, SIP, PPF and HRA (only after the income-tax fix);
  r/webdev and r/javascript for the npm packages. Answer the question in the post and
  link the tool only when it is the answer.
- **GitHub.** Topics, a clear README with screenshots, "good first issue" labels for tool
  fixes, and listing in awesome-lists for privacy-first or offline tools.
- **Quora and Indian forums.** Exam-photo and CGPA questions recur every admission season;
  time posts to notification releases (SSC, NEET, JEE, UPSC calendars).
- **Directories.** `src/app/(company)/startup-directories` already lists them; submit the
  focused product, not the whole catalogue.

## 5. What to measure

- Search Console: clicks and impressions for the 24 curated tool pages versus a set of
  similar uncurated pages; "Crawled, currently not indexed" count; "Page with redirect"
  count after the phase 3 merges.
- GA4 (consented visitors): returning-visitor share and tool-used events per session.
- AdSense: the review status and reason; keep a dated log of each application in this file.

## 6. New content added on 2026-11-15

New tools and guides added in this pass are listed in the commit message and in the
decisions doc. Each new tool has hand-written notes, a registry entry with a title of at
most 60 characters and a description of 100 to 160, and runs fully in the browser.
