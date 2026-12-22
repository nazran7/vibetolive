# SEO readiness launch plan

## Goal and baseline

Get qualified nonbrand search visitors who already have a vibe-coded app and need an engineer to get it ready for customers. Prioritize the US. The December 14–20, 2026 Google Search Console comparison against December 7–13 showed worldwide impressions growing from 63 to 191 and US impressions from 25 to 99; US clicks stayed at zero. Average US position improved from 46.2 to 41.2. The production readiness checklist earned 84 worldwide impressions versus six, the founder audit guide 34 versus zero, the Lovable service 21 versus 15, and the security audit service 17 versus four. These small samples are directional, not proof of causation. The December 17 changes had only a few days in the latest window.

Google reported 18 indexed URLs and 231 excluded URLs (202 discovered, 24 crawled, five redirects). The rescue service was not indexed and was submitted for a priority crawl on December 22 UTC. Analytics showed one review-page view and no recorded lead events during November 25–December 22. The latest available link report from the previous sprint showed four homepage links from two domains; an owned CybrCoast editorial link was added afterward. These are not current competitive backlink estimates. FlexQueries was unavailable as a connected research tool for this sprint; no new paid rank or volume estimates were acquired.

## Target pages and research

| Intent | Terms | Canonical target |
| --- | --- | --- |
| Self-assessment | production readiness checklist, vibe coding production checklist, production readiness assessment | `/production-readiness-checklist#assessment` (canonical without fragment) |
| Hire a specialist | Lovable agency, hire Lovable developer, Lovable to production | `/from-lovable-to-production` |
| Fix technical risk | Lovable security audit, Lovable Supabase RLS, Lovable paywall security | `/blog/lovable-supabase-security-audit` (educational) -> `/ai-app-security-audit` or `/from-lovable-to-production` (service) |
| Decide whether to launch | is Lovable production-ready, production-ready Lovable app | `/is-lovable-production-ready` with decision criteria; link to detailed how-to |
| Launch independently | how to take a Lovable app to production | `/blog/from-lovable-to-production` |
| Repair an existing app | fix vibe-coded app, vibe coding rescue | `/freelancer-to-finish-vibe-coded-app` |

US Search Console showed nine impressions for `production-ready lovable app` (previously four), nine for `vibe coding production checklist` (previously zero) and four for `ai app security audit` (previously zero). These are observed impressions, not market search volumes. The search landscape includes [a competing checklist](https://leanware.co/insights/production-readiness-checklist-vibe-coded-apps), official [Lovable security documentation](https://docs.lovable.dev/features/security), and [Supabase guidance](https://supabase.com/docs/guides/security/production-checklist). Differentiate with a free no-signup assessment, actionable severity-based output, transparent assumptions, an owned test-account access matrix, and real case evidence instead of publishing another broad checklist.

Methodology references: [OWASP API Security Top 10](https://api-security.owasp.org/editions/2023/en/0x11-t10/), [Supabase production guidance](https://supabase.com/docs/guides/deployment/going-into-prod), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Storage policies](https://supabase.com/docs/guides/storage/security/access-control), [Stripe subscription webhooks](https://docs.stripe.com/billing/subscriptions/webhooks), [Tally widget events](https://developers.tally.so/widgets/events). The assessment is a self-report, not a scanner or certificate; optional checks are excluded, unknown and failed checks receive no credit, and every critical failure overrides the percentage.

## Index coverage changes

- All 27 service/guide slugs have localized data for all seven languages. The 186 localized URLs are retained and grouped in `/sitemap-localized.xml`; their self-canonicals and hreflang are unchanged. The English sitemap contains the primary product/service pages and published articles. This is for measurement and diagnosis, not a ranking boost or crawl-priority guarantee.
- Live requests to `/__seo__/en/production-readiness-checklist` and `/__seo__/zh/from-lovable-to-production` returned 200 before the fix. Redirect direct internal render-route requests to public URLs, and route localized prefixes for English-only blog/review pages to their public equivalents.
- The founder audit guide shares about 86% of its unique normalized words with `ai-app-audit-checklist-security-payment-launch-risks`; `audit-your-ai-app-in-30-minutes` also repeats its 30-minute sequence. Keep the emerging founder guide, incorporate useful details, and permanently redirect the two overlapping articles. Retain the broader audit-before-scale article because it covers a distinct staged risk decision.
- After deploy, submit the canonical `/sitemap.xml` index and `/sitemap-en.xml` in [Search Console Sitemaps](https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Avibetolive.dev). Inspect the checklist, Lovable service, new security guide, and rescue service. Compare English and translated coverage separately. Do not noindex or delete translations solely because discovery is slow. Follow [Google's localized page guidance](https://developers.google.com/search/docs/specialty/international/localized-versions) and [sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

## Earned distribution and backlink prospects

Wait until the assessment is published and independently tested on the production domain before outreach. Links are editorial choices; no paid ranking links, mandatory exchanges, mass submissions or automated comments. Referral opportunities and earned editorial links are different outcomes. Follow [Google's link spam policies](https://developers.google.com/search/docs/essentials/spam-policies).

| Priority | Prospect | Action and useful resource |
| --- | --- | --- |
| 1 | [Lovable community events](https://lovable.dev/community) and [Discord](https://lovable.dev/discord) | Offer a practical pre-launch workshop with synthetic examples and an optional free worksheet/tool link. Check channel/event rules and ask organizers first. |
| 2 | [Lovable's partner program](https://lovable.dev/partners) | Review eligibility and [program rules](https://lovable.dev/en/partners/rules); apply for the appropriate track only if VibeToLive genuinely meets its requirements. Do not claim partner status before approval. |
| 3 | VizMint founder | Ask whether they would be comfortable sharing the verified case study and their own experience in a relevant launch retrospective. Do not request disclosure of private technical details or make a backlink a condition. |
| 4 | [Product Hunt](https://help.producthunt.com/en/articles/17734306-1-how-product-hunt-works) | Publish a free-tool launch from a verified personal maker account with a real screenshot, feature description and no requests for votes. |
| 5 | [Show HN guidelines](https://news.ycombinator.com/showhn.html) | Consider only if the maker can personally describe, support and discuss the tool and its substantive contribution. No vote solicitation or repeated promotional posts. |

Draft community message (not sent):

> We're VibeToLive, and we help founders take AI-built apps into production. We put together a free, no-signup readiness self-assessment that flags unverified critical risks and generates an action plan. It covers data permissions, core workflows, billing, deployment and recovery. Would it be useful as a resource for builders preparing their first launch? Happy to run a hands-on staging walkthrough and collect feedback on missing checks. https://www.vibetolive.dev/production-readiness-checklist#assessment

Draft client message (not sent):

> Hi, we have published a short case study describing the spreadsheet-processing, results display and paid-access issues we repaired for VizMint. Would you be comfortable reviewing it for accuracy, and optionally mentioning it in a launch or engineering retrospective if it's useful to your audience? No pressure to link, and we won't share additional project details without permission. https://www.vibetolive.dev/case-studies#vizment

Product Hunt draft: **VibeToLive Readiness Assessment**. Tagline: *Find launch blockers in your vibe-coded app.* Description: An 18-question, browser-only readiness self-assessment for AI-built apps. Get a prioritized report that separates critical launch blockers from other improvements. No account needed; your answers remain on your device unless you share them. Not an automated security scan.

No external messages, applications or submissions were sent as part of this branch. The tool and copyable URL/report are ready for earned distribution after deployment.

## Independent dependency follow-up

The existing application dependency audit flagged serious Next.js 14 advisories and advisories in HTML parsing/build dependencies. For example, [Next.js image optimization advisory](https://github.com/advisories/GHSA-2xp9-vwfh-vxw4). No vulnerable runtime dependency was added by the assessment. Do not interpret the SEO QA as a security audit of VibeToLive itself. Review applicability to the production Vercel runtime and plan a supported Next.js upgrade with its own regression testing before claiming the site's dependencies are secure.

## Measurement and next decision

GA4 interaction events: `readiness_start`, `readiness_complete`, `readiness_download`, `readiness_share`, `readiness_review_click`, followed by existing `production_review_form_view` and `generate_lead`. Only event names are sent for the tool; no answers, reports, scores, email addresses or secrets. The review form uses its existing `review_source_path` and `review_landing_path`. Only actual submitted forms count as leads. Check Tally submissions independently; a blocked analytics script can cause undercounting.

After deployment, verify the sitemap index and canonical URLs, open the form with test navigation (do not submit a fake lead), and confirm event receipt in GA4 DebugView or Realtime using genuine test interactions. Compare the first complete 14 days with the preceding 14 days. Track US nonbrand impressions/clicks, target-query positions, index status for the priority pages, assessment start-to-completion rate, report downloads, review visits, real qualified leads, and referral domains. Do not promise first place or extrapolate revenue from impressions. If pages remain discovered but not indexed, inspect actual Google snapshots and crawl stats, check linking and rendering, and improve/merge low-value content based on evidence.
