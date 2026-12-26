<p align="center">
  <img src="assets/hero.jpg" alt="driftless-labs — modular Apify Store Actors connected by a signal thread" width="100%">
</p>

<h1 align="center">Apify Actor Examples &amp; Tutorials</h1>

<p align="center">
  <strong>driftless-labs</strong> builds focused, pure-HTTP Apify Store Actors with no start fees and pay-only-for-results pricing.<br>
  This repository collects copy-paste examples, a zero-dependency runner and a complete tutorial that chains them together.
</p>

<p align="center">
  <a href="https://apify.com/driftless-labs"><img src="https://img.shields.io/badge/Apify%20Store-driftless--labs-06B6D4?style=flat-square&labelColor=0B1220" alt="driftless-labs on Apify Store"></a>
  <img src="https://img.shields.io/badge/Pricing-Pay--Per--Event-06B6D4?style=flat-square&labelColor=0B1220" alt="Pay-Per-Event pricing">
  <img src="https://img.shields.io/badge/Start%20fee-%240-06B6D4?style=flat-square&labelColor=0B1220" alt="Zero start fee">
  <img src="https://img.shields.io/badge/Default%20memory-256%20MB-06B6D4?style=flat-square&labelColor=0B1220" alt="256 MB default memory">
</p>

---

## Quick start

Everything here talks directly to the Apify API with `fetch` — **Node.js 18+**, **zero npm installs**.

```bash
export APIFY_TOKEN="your_apify_api_token"

# List the supported Actors and their sample inputs
node snippets/run-driftless-actor.mjs --list

# Run any Actor and print its dataset rows
node snippets/run-driftless-actor.mjs google-news-monitor

# Or pass your own JSON input
node snippets/run-driftless-actor.mjs google-news-monitor '{"queries":["AI agents"],"timeRange":"7d"}'
```

Create a token in Apify Console → **Settings → API & Integrations**. Never commit it to the repository.

<p align="center">
  <img src="assets/quickstart-terminal.jpg" alt="Terminal window receiving an API key and sending structured data rows to a JSON document" width="100%">
</p>

## The Actors

<p align="center"><em>All five listings are live on the Apify Store and updated independently.</em></p>

| | Actor | What you get | Billed event | List price |
| :-: | --- | --- | --- | ---: |
| <img src="assets/icons/google-trends-scraper.jpg" width="44" height="44" alt="Google Trends Scraper icon"> | **[Google Trends Scraper](https://apify.com/driftless-labs/google-trends-scraper)** | Interest over time & by region, summary trend metrics (`averageInterest`, `trendDirection`, `trendChangePct`), top and rising queries | `keyword-result`<br>`trending-search` | **$0.003** <br>**$0.001** |
| <img src="assets/icons/ad-creative-monitor.jpg" width="44" height="44" alt="Ad Creative Monitor icon"> | **[Google Ads Transparency — Ad Creative Monitor](https://apify.com/driftless-labs/ad-creative-monitor)** | Live ad creatives by domain or advertiser ID, ad copy, destination URLs, variations, multi-region coverage and optional MP4 downloads | `ad-creative`<br>`ad-video` *(optional)* | **$0.002** <br>**$0.005** |
| <img src="assets/icons/career-site-jobs-api.jpg" width="44" height="44" alt="Career Site Jobs API icon"> | **[ATS Jobs API — Career Site Jobs](https://apify.com/driftless-labs/career-site-jobs-api)** | Normalized live jobs from Greenhouse, Lever, Ashby, Workable and SmartRecruiters — location, remote flag, salary, posted date, URL | `job` | **$0.002** <br>`$2.00 / 1,000` |
| <img src="assets/icons/bulk-website-contact-extractor.jpg" width="44" height="44" alt="Bulk Website Contact Extractor icon"> | **[Bulk Website Contact Extractor](https://apify.com/driftless-labs/bulk-website-contact-extractor)** | Business emails with MX/hygiene checks, E.164 phones, social profiles, addresses, contact pages and tech stack | `domain-contact` | **$0.0025** <br>`$2.50 / 1,000` |
| <img src="assets/icons/google-news-monitor.jpg" width="44" height="44" alt="Google News Monitor icon"> | **[Google News Monitor](https://apify.com/driftless-labs/google-news-monitor)** | Deduplicated Google News articles with keyword/source filters, publication dates and resolved publisher URLs | `article` | **$0.0015** <br>`$1.50 / 1,000` |

### Pricing without surprises

- **Pay-Per-Event, no start fee** — you are billed only for valid `ok` rows that land in the dataset.
- **Unbilled outcomes cost `$0.00`:** `no_data`, errors, duplicates, filtered-out rows, empty feeds and domains with no contact found.
- **Store discounts** apply on paid Apify plans: **Starter −10%**, **Scale −20%**, **Business −30%**.
- **256 MB default memory**, configurable up to 512 MB. Pure HTTP throughout: Jobs, Contacts and News call public endpoints directly; Ads includes its rotating residential proxy in the flat `$0.002` creative price; Trends uses Apify Proxy by default and supports optional residential proxies for larger runs (standard Apify platform usage applies). Check each Store listing for current pricing.

| Event | Free list | Starter −10% | Scale −20% | Business −30% |
| --- | ---: | ---: | ---: | ---: |
| `keyword-result` (Trends) | $0.003 | $0.0027 | $0.0024 | $0.0021 |
| `trending-search` (Trends) | $0.001 | $0.0009 | $0.0008 | $0.0007 |
| `ad-creative` (Ads) | $0.002 | $0.0018 | $0.0016 | $0.0014 |
| `ad-video` (Ads) | $0.005 | $0.0045 | $0.004 | $0.0035 |
| `job` (ATS) | $0.002 | $0.0018 | $0.0016 | $0.0014 |
| `domain-contact` (Contacts) | $0.0025 | $0.00225 | $0.002 | $0.00175 |
| `article` (News) | $0.0015 | $0.00135 | $0.0012 | $0.00105 |

## What's inside

```text
├── README.md
├── setup.md                        # AI-agent setup guide (read-and-follow contract)
├── llms.txt                        # compact machine-readable index for LLM crawlers
├── context7.json                   # Context7 indexing config (docs only, excludes assets)
├── snippets/
│   └── run-driftless-actor.mjs     # zero-dependency CLI + importable runActor() helper
├── tutorials/
│   ├── gtm-signal-monitor.md       # build a weekly GTM report from all 5 Actors
│   ├── daily-hiring-alerts.md      # only-new jobs from career pages, on a schedule
│   ├── brand-news-monitor.md       # only-new Google News articles, on a schedule
│   └── gtm-report.mjs              # runnable companion script for the tutorial
└── assets/                         # README artwork and Actor icons
```

### Use it from your own code

```js
import { runActor } from './snippets/run-driftless-actor.mjs';

const items = await runActor('google-trends-scraper', {
    keywords: ['ai agents', 'mcp server'],
    geo: 'US',
    timeRange: 'today 12-m',
});
```

`runActor(slug, input?, token?)` calls the Apify API's `run-sync-get-dataset-items` endpoint and returns the dataset items. `token` defaults to `process.env.APIFY_TOKEN`.

## Tutorial: a lightweight go-to-market signal monitor

Single-Actor guides: [daily hiring alerts](tutorials/daily-hiring-alerts.md) and [brand news monitoring](tutorials/brand-news-monitor.md).

[`tutorials/gtm-signal-monitor.md`](tutorials/gtm-signal-monitor.md) walks through combining all five Actors into one weekly report:

- **Demand** — Google Trends for rising keywords
- **Ads** — competitor creatives and messaging
- **Hiring** — open roles from public ATS job boards
- **Contacts** — verified emails, phones and social profiles for target accounts
- **News** — fresh mentions with resolved publisher links

The runnable companion script runs all five in parallel and writes a compact `gtm-report.json`:

```bash
node tutorials/gtm-report.mjs
```

Also published on dev.to: [Build a Weekly GTM Signal Monitor With 5 Apify Actors](https://dev.to/driftless-labs/build-a-weekly-gtm-signal-monitor-with-5-apify-actors-nodejs-zero-dependencies-386m).

## Use with your AI assistant

Give your AI coding assistant or agent this prompt — it reads [`setup.md`](setup.md) and handles the token check, API calls, cost estimate and `ok`-only filtering:

```text
Set up the driftless-labs Apify Actors for me. Read and follow:
https://raw.githubusercontent.com/driftless-labs-dev/apify-actor-examples/main/setup.md
```

Need a specific Actor or workflow? Add one line to the prompt before pasting:

| Goal | Add this line |
| --- | --- |
| Google Trends Scraper | `Then use the google-trends-scraper section.` |
| Ad Creative Monitor | `Then use the ad-creative-monitor section.` |
| ATS Jobs API | `Then use the career-site-jobs-api section.` |
| Website Contact Extractor | `Then use the bulk-website-contact-extractor section.` |
| Google News Monitor | `Then use the google-news-monitor section.` |
| Weekly GTM signal report | `Then build the weekly GTM signal report from tutorials/gtm-signal-monitor.md.` |
| Scheduled workflow | `Then schedule it to run every day and deliver the results.` |

> [!TIP]
> Works in any assistant that can browse the web and run commands. `setup.md` asks for `APIFY_TOKEN` via `.env`, never hardcodes secrets, and estimates billed events before running.

## FAQ

<details>
<summary><strong>Do I pay when a run finds nothing?</strong></summary>

No. `no_data`, error, duplicate and filtered rows are never billed. You only pay for valid `ok` rows listed in each Actor's pricing table above.
</details>

<details>
<summary><strong>Do these Actors use residential proxies?</strong></summary>

Only where needed, and no proxy setup is required from you:

- **Ad Creative Monitor** uses a rotating **Apify residential proxy** by default — it is required for reliable access and is **included in the flat `$0.002` creative price**.
- **Google Trends Scraper** uses **Apify Proxy** by default (datacenter). You can opt into rotating residential proxies for larger keyword lists or scheduled runs; proxy usage follows standard Apify platform usage.
- **ATS Jobs API**, **Bulk Website Contact Extractor** and **Google News Monitor** fetch public endpoints directly without proxies; `RESIDENTIAL` settings are stripped or ignored with a warning.

All five run comfortably within the default 256 MB memory.
</details>

<details>
<summary><strong>Can I schedule these runs?</strong></summary>

Yes. Run each Actor on an Apify Schedule, or call the same API endpoint from cron, GitHub Actions, n8n, Make or your own worker. The snippet is plain `fetch` with no dependencies.
</details>

<details>
<summary><strong>Why are workflows built around "many Actors" rather than a fixed list?</strong></summary>

The examples are modular on purpose — each Actor is independent, and new listings can be plugged into the same `runActor()` pattern without changing your integration.
</details>

---

<p align="center">
  <a href="https://apify.com/driftless-labs"><strong>Explore all Actors on Apify Store →</strong></a>
</p>

<p align="center">
  Built by <strong>driftless-labs</strong> · Pure-HTTP actors · Pay only for results
</p>
