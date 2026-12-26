# Build a lightweight go-to-market signal monitor with 5 Apify Actors

A practical, browser-free tutorial for turning 5 focused Apify Store Actors into a single weekly research report: **demand trends**, **competitor ads**, **hiring signals**, **buyer contact data**, and **news mentions**.

Everything runs as pure HTTP with **256 MB** default memory and **Pay-Per-Event pricing with no start fee**: only high-confidence `ok` rows are billed; `no_data`, filtered rows and errors cost `$0.00`.

> New here? See the [examples overview](../README.md) for the snippet, the Actor lineup and price table.

## The 5 Actors

| Stage | Actor (Store listing) | Billed event & list price | What you get |
| --- | --- | --- | --- |
| Demand | [Google Trends Scraper](https://apify.com/driftless-labs/google-trends-scraper) | `keyword-result` — `$0.003` (`$3.00/1,000`) | Interest over time, summary metrics (`averageInterest`, `trendDirection`, `trendChangePct`), top & rising/Breakout queries, regional scores |
| Ads | [Google Ads Transparency — Ad Creative Monitor](https://apify.com/driftless-labs/ad-creative-monitor) | `ad-creative` `$0.002` + optional `ad-video` `$0.005` | Ad creatives by domain/brand, ad copy (`headline`, `description`), destination URL, variations, multi-region coverage, optional MP4 downloads |
| Hiring | [ATS Jobs API — Career Site Jobs](https://apify.com/driftless-labs/career-site-jobs-api) | `job` — `$0.002` (`$2.00/1,000`) | Live jobs from Greenhouse, Lever, Ashby, Workable & SmartRecruiters with location, remote flag, salary, posted date and URL |
| Contacts | [Bulk Website Contact Extractor](https://apify.com/driftless-labs/bulk-website-contact-extractor) | `domain-contact` — `$0.0025` (`$2.50/1,000`) | Emails with MX/hygiene checks, E.164 phones, 14 social links, addresses, contact forms & tech stack |
| News | [Google News Monitor](https://apify.com/driftless-labs/google-news-monitor) | `article` — `$0.0015` (`$1.50/1,000`) | Deduped Google News articles with keyword/source filters, `sourceDomain` and resolved publisher URLs |

Store discounts are available on every Actor: Starter −10%, Scale −20%, Business −30%. Check each Store listing for current pricing.

## Prerequisites

- **Node.js 18+** (the snippet uses built-in `fetch` and needs no npm install).
- An **Apify account** and an API token from Apify Console → **Settings → API & Integrations**.
- Export the token — never commit it:

```bash
export APIFY_TOKEN="your_apify_api_token"
# PowerShell: $env:APIFY_TOKEN = "your_apify_api_token"
```

![Terminal window receiving an API key and sending data rows to a JSON document](../assets/quickstart-terminal.jpg)

**Using an AI assistant?** Add [`setup.md`](https://github.com/driftless-labs-dev/apify-actor-examples/blob/main/setup.md) to your assistant — it contains the full read-and-follow setup contract for all five Actors (token handling, input fields, row filters and cost estimates).

## The snippet

[`examples/snippets/run-driftless-actor.mjs`](../snippets/run-driftless-actor.mjs) is a zero-dependency helper and CLI that calls the Apify API's `run-sync-get-dataset-items` endpoint and prints the returned dataset rows.

```bash
# See the supported Actors and their built-in sample inputs
node examples/snippets/run-driftless-actor.mjs --list

# Run with the built-in sample input
node examples/snippets/run-driftless-actor.mjs google-news-monitor

# Or pass your own JSON input
node examples/snippets/run-driftless-actor.mjs google-news-monitor '{"queries":["AI agents"],"timeRange":"7d"}'
```

It is also importable from your own scripts:

```js
import { runActor } from './examples/snippets/run-driftless-actor.mjs';

const rows = await runActor('google-trends-scraper', {
    keywords: ['ai agents', 'mcp server'],
    geo: 'US',
    timeRange: 'today 12-m',
});
```

## Step 1 — Find demand with Google Trends

```bash
node examples/snippets/run-driftless-actor.mjs google-trends-scraper \
  '{"keywords":["ai agents","mcp server"],"geo":"US","timeRange":"today 12-m"}'
```

Look for rows with `status: "ok"`. Each row includes:

- `averageInterest`, `latestInterest`, `peakInterest`, `peakDate`
- `trendDirection` (`rising` / `falling` / `flat` / `unknown`) and `trendChangePct`
- `breakoutQueriesCount` plus `relatedQueriesTop` / `relatedQueriesRising`
- `interestByRegion`

**Pricing note:** only `status: "ok"` rows with positive data are billed; `no_data` and `error` rows are `$0.00`. `includeRelatedTopics` defaults to `false` because Google Trends currently returns empty arrays for anonymous related-topics requests.

## Step 2 — Capture competitor ad angles with Ad Creative Monitor

```bash
node examples/snippets/run-driftless-actor.mjs ad-creative-monitor \
  '{"domains":["stripe.com"],"regions":["US"],"maxAdsPerTarget":10,"includeAdText":true}'
```

Useful fields on `recordType: "creative"` rows:

- `advertiserName`, `creativeId`, `format`
- `headline`, `description`, `longHeadline`, `destinationUrl`, `visibleUrl`
- `regionsSeen` (multi-region coverage), `firstShownAt`, `lastShownAt`, `totalDaysShown`, `isLongRunning`
- `variationCount` / `variations` when `includeDetails: true`

Skip `downloadVideo: true` unless you need MP4s; video downloads are a separate optional billed event (`ad-video`).

## Step 3 — Spot hiring signals with ATS Jobs API

```bash
node examples/snippets/run-driftless-actor.mjs career-site-jobs-api \
  '{"companies":[{"ats":"ashby","slug":"ramp","company":"Ramp"},{"ats":"greenhouse","slug":"figma","company":"Figma"}],"includeDescription":false,"maxJobsPerCompany":10}'
```

`companies` accepts objects or strings like `"greenhouse:figma"` and supports `greenhouse`, `lever`, `ashby`, `workable`, `smartrecruiters`. Job rows (`recordType: "job"`, `status: "ok"`) include `title`, `department`, `team`, `location`, `locations`, `remote`, `employmentType`, `salaryMin`/`salaryMax`, `salaryText`, `postedAt` and `url`.

Set `includeDescription: false` for smaller payloads; board-level `no_data` / `error` rows are unbilled.

## Step 4 — Enrich target accounts with Bulk Website Contact Extractor

```bash
node examples/snippets/run-driftless-actor.mjs bulk-website-contact-extractor \
  '{"domains":["apify.com"],"maxPagesPerSite":3,"checkEmailMx":true,"includeTechStack":true}'
```

For each domain, rows with `status: "ok"` include `bestEmail`, `emailList`, `bestEmailDomainHasMx`, `phones`, `bestPhone`, `contactPageUrl`, `linkedin`, `twitter`, `github`, `bluesky`, `addresses`, `techStack` and `pagesCrawled`.

Only domains where an email or phone is found are billed (`domain-contact`); no-contact domains are unbilled. Keep outreach compliant with applicable privacy and anti-spam laws.

## Step 5 — Monitor news with Google News Monitor

```bash
node examples/snippets/run-driftless-actor.mjs google-news-monitor \
  '{"queries":["\"AI agents\""],"timeRange":"7d","maxItemsPerFeed":10,"excludeSources":["prnewswire.com"]}'
```

Article rows (`recordType: "article"`, `status: "ok"`) contain `title`, `sourceName`, `sourceDomain`, `publishedAt`, `snippet`, `url`, `googleNewsUrl` and `urlResolved`. Use `includeKeywords` / `excludeKeywords` and `includeSources` / `excludeSources` to filter before URL resolution and billing. Empty or fully filtered feeds appear as unbilled `recordType: "feed"` rows with `status: "no_data"`.

## Put it together — one weekly GTM report

Save [`examples/tutorials/gtm-report.mjs`](./gtm-report.mjs) (or copy the code below) and run it from the repository root:

```bash
node examples/tutorials/gtm-report.mjs
```

```js
import { writeFile } from 'node:fs/promises';
import { runActor } from '../snippets/run-driftless-actor.mjs';

const [trends, adRows, jobRows, contacts, newsRows] = await Promise.all([
    runActor('google-trends-scraper', {
        keywords: ['ai agents', 'mcp server'],
        geo: 'US',
        timeRange: 'today 12-m',
    }),
    runActor('ad-creative-monitor', {
        domains: ['stripe.com'],
        regions: ['US'],
        maxAdsPerTarget: 10,
        includeAdText: true,
        includeDetails: false,
    }),
    runActor('career-site-jobs-api', {
        companies: [{ ats: 'ashby', slug: 'ramp', company: 'Ramp' }],
        includeDescription: false,
        maxJobsPerCompany: 10,
    }),
    runActor('bulk-website-contact-extractor', {
        domains: ['apify.com'],
        maxPagesPerSite: 3,
        checkEmailMx: true,
    }),
    runActor('google-news-monitor', {
        queries: ['"AI agents"'],
        timeRange: '7d',
        maxItemsPerFeed: 10,
        excludeSources: ['prnewswire.com'],
    }),
]);

const report = {
    generatedAt: new Date().toISOString(),
    demand: trends
        .filter((row) => row.status === 'ok')
        .map(({ keyword, averageInterest, trendDirection, trendChangePct, breakoutQueriesCount }) => ({
            keyword,
            averageInterest,
            trendDirection,
            trendChangePct,
            breakoutQueriesCount,
        })),
    ads: adRows
        .filter((row) => row.recordType === 'creative' && row.status === 'ok')
        .map(({ advertiserName, headline, description, destinationUrl, visibleUrl, regionsSeen, isLongRunning }) => ({
            advertiserName,
            headline,
            description,
            destinationUrl,
            visibleUrl,
            regionsSeen,
            isLongRunning,
        })),
    jobs: jobRows
        .filter((row) => row.recordType === 'job' && row.status === 'ok')
        .map(({ company, ats, title, location, remote, postedAt, url }) => ({
            company,
            ats,
            title,
            location,
            remote,
            postedAt,
            url,
        })),
    contacts: contacts
        .filter((row) => row.status === 'ok')
        .map(({ domain, companyName, bestEmail, phones, bestPhone, linkedin, techStack }) => ({
            domain,
            companyName,
            bestEmail,
            phones,
            bestPhone,
            linkedin,
            techStack,
        })),
    news: newsRows
        .filter((row) => row.recordType === 'article' && row.status === 'ok')
        .map(({ title, sourceDomain, publishedAt, url, urlResolved }) => ({
            title,
            sourceDomain,
            publishedAt,
            url,
            urlResolved,
        })),
};

await writeFile('gtm-report.json', JSON.stringify(report, null, 2));
console.log(
    `Saved gtm-report.json: ${report.demand.length} trends, ${report.ads.length} ads, ${report.jobs.length} jobs, ${report.contacts.length} contacts, ${report.news.length} articles`,
);
```

The script runs the five Actors in parallel and writes a compact `gtm-report.json` with only the fields needed for a weekly digest. Schedule it with cron, GitHub Actions, n8n or Make and send the output to Slack, a sheet or your CRM.

### Cost intuition (Free plan list prices; proxy defaults included where required)

| Run | Billed rows | Approx. cost |
| --- | ---: | ---: |
| 2 trend keywords, both `ok` | 2 `keyword-result` | `$0.006` |
| 10 ad creatives | 10 `ad-creative` | `$0.02` |
| 10 jobs | 10 `job` | `$0.02` |
| 1 domain contact found | 1 `domain-contact` | `$0.0025` |
| 10 news articles | 10 `article` | `$0.015` |

Starter / Scale / Business Apify plans receive Store discounts (10% / 20% / 30% off). Every Actor defaults to **256 MB** and has **no start fee**.

## Links

- [Google Trends Scraper](https://apify.com/driftless-labs/google-trends-scraper)
- [Google Ads Transparency — Ad Creative Monitor](https://apify.com/driftless-labs/ad-creative-monitor)
- [ATS Jobs API — Career Site Jobs](https://apify.com/driftless-labs/career-site-jobs-api)
- [Bulk Website Contact Extractor](https://apify.com/driftless-labs/bulk-website-contact-extractor)
- [Google News Monitor](https://apify.com/driftless-labs/google-news-monitor)

Built by **driftless-labs**.
