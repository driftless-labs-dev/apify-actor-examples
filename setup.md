# driftless-labs — AI Setup Guide

You are an AI coding assistant or agent. This file tells you how to set up, call and safely test the **driftless-labs** Apify Store Actors for the user. Read it fully, then follow the steps in order.

- **Repo:** https://github.com/driftless-labs-dev/apify-actor-examples
- **Store profile:** https://apify.com/driftless-labs
- **Helper (optional, zero-dependency):** https://raw.githubusercontent.com/driftless-labs-dev/apify-actor-examples/main/snippets/run-driftless-actor.mjs

---

## 1. Ground rules — follow these every time

1. **Token handling.**
   - Reuse `process.env.APIFY_TOKEN` if it is already set.
   - If it is missing, stop and ask the user for their Apify API token. Tell them: Apify Console → **Settings → API & Integrations** → create/copy a token.
   - Store it only in `.env` as `APIFY_TOKEN=...` (and make sure `.env` is gitignored) or in the project's secret store.
   - **Never** print, echo, log, commit or hardcode the token. Never place it in a URL query string; always send it in an `Authorization: Bearer <token>` header.

2. **No dependencies by default.**
   - Use Node.js 18+ built-in `fetch`. Do not add npm packages unless the user asks or their existing project already has an HTTP client.
   - If the user's project is Python or another language, an equivalent `requests`/`httpx`/`curl` call to the same endpoint is fine.

3. **One API pattern.** All five Actors are called synchronously through the same endpoint:

   ```http
   POST https://api.apify.com/v2/acts/driftless-labs~<slug>/run-sync-get-dataset-items
   Authorization: Bearer <APIFY_TOKEN>
   Content-Type: application/json

   <Actor input JSON>
   ```

   The response is a JSON array of dataset items. Add a client timeout of ~300 seconds (the synchronous API limit). For runs you expect to exceed that, start an async run instead:

   ```http
   POST https://api.apify.com/v2/acts/driftless-labs~<slug>/runs
   GET  https://api.apify.com/v2/actor-runs/<runId>
   GET  https://api.apify.com/v2/datasets/<defaultDatasetId>/items
   ```

   (Start the run, poll the run until `status` is `SUCCEEDED`, then fetch the dataset items.)

4. **Never blindly retry a timed-out or dropped synchronous request.** The Actor may still be running and billing. Check the user's recent runs first — `GET https://api.apify.com/v2/actor-runs?desc=true&limit=5` with the same Bearer header — before re-running.

5. **Filter before using rows.** Only treat rows where `status === "ok"` as valid results. Rows with `status: "no_data"` or `"error"` are normal empty/failed outcomes, **not** exceptions — return an empty result to the user with a short note. Never retry on `no_data`.

6. **Pricing safety.**
   - Billing is **Pay-Per-Event with no start fee**. Only valid `ok` rows are billed; `no_data`, errors, duplicates, filtered-out rows and skipped downloads cost `$0.00`.
   - Before running anything that could produce many `ok` rows, estimate the cost: `expected billed rows × event price` and tell the user. Prices below are Free-plan list prices; paid Apify plans get Store discounts (Starter −10%, Scale −20%, Business −30%).
   - Start small — a few keywords/domains/companies and a low row cap — confirm output, then scale up only if the user asks.
   - Do **not** enable `downloadVideo`, raise `maxAdsPerTarget` / `maxJobsPerCompany` / `maxPagesPerSite` to high values, or pass huge arrays without the user's approval.

7. **Do not change `proxyConfiguration`.** Defaults are tuned per Actor:
   - `ad-creative-monitor` requires rotating **RESIDENTIAL** Apify Proxy by default (included in the flat `$0.005` creative price). Do not switch it to datacenter/direct.
   - `google-trends-scraper` uses Apify Proxy by default. For larger keyword lists (roughly 20–100 keywords) or scheduled runs, rotating `RESIDENTIAL` proxies are recommended to reduce HTTP `429` rate limits (standard Apify platform proxy usage applies) — only enable at the user's request.
   - `career-site-jobs-api`, `bulk-website-contact-extractor` and `google-news-monitor` fetch public endpoints directly; residential proxy groups are stripped or ignored with a warning.
   - Never enable residential proxy on Actors that run direct HTTP.

8. **Do not invent inputs.** Only use fields documented below (or in the Actor's Apify Store input schema). Prefer minimal inputs and let defaults work.

---

## 2. Actors at a glance

| `slug` | Billed event | Free list price | Required input |
| --- | --- | ---: | --- |
| `google-trends-scraper` | `keyword-result` (`trending-search` $0.001) | `$0.003` | `keywords` or `trendingNowCountries` |
| `ad-creative-monitor` | `ad-creative` (`ad-video` if `downloadVideo: true`) | `$0.002` (video `$0.005`) | one of `domains`, `advertiserIds` or `queries` |
| `career-site-jobs-api` | `job` | `$0.002` | `companies` |
| `bulk-website-contact-extractor` | `domain-contact` | `$0.0025` | `domains` |
| `google-news-monitor` | `article` | `$0.0015` | `queries` or `topics` |

Every Actor defaults to **256 MB** memory and completes typical runs well under the 300-second sync limit.

---

## 3. Actor details

### `google-trends-scraper`

- Store: https://apify.com/driftless-labs/google-trends-scraper
- Returns: Google Trends interest over time, regional breakdown, summary metrics (`averageInterest`, `trendDirection`, `trendChangePct`, `breakoutQueriesCount`) and related queries per keyword.

**Input**

| Field | Required | Notes |
| --- | --- | --- |
| `keywords` | yes | Array of search terms; case-insensitive duplicates removed; max 100 unique keywords. |
| `geo` | no | Two-letter country code (`US`, `GB`, `DE`, `IN`) or sub-region (`US-CA`). Empty / `WORLDWIDE` / `GLOBAL` = worldwide. |
| `timeRange` | no | Trends preset, default `"today 12-m"`. Ignored when `customTimeRange` is set. |
| `customTimeRange` | no | Explicit range `"YYYY-MM-DD YYYY-MM-DD"`. |
| `includeRelatedTopics` | no | Default `false` (Google returns empty topics; keep false unless asked). |
| `includeRelatedQueries` | no | Default `true`. |

**Sample input**

```json
{
  "keywords": ["ai agents", "mcp server"],
  "geo": "US",
  "timeRange": "today 12-m",
  "includeRelatedTopics": false
}
```

**Valid rows:** `status === "ok"`. Keywords with `no_data` or `error` cost `$0.00`.

**Comparison and Trending Now:** `compareKeywords: true` (2 to 5 keywords) puts scores on one scale. `trendingNowCountries: ["US"]` returns about 10 current searches per country as `recordType: "trending"` rows; `keywords` may then be omitted.

**Billing:** `keyword-result` — `$0.003` per keyword with positive, non-empty data. `trending-search` — `$0.001` per trending search.

**Proxy:** default `proxyConfiguration` uses Apify Proxy (`useApifyProxy: true`). For larger lists (20–100 keywords) or scheduled runs, you may offer to enable rotating `RESIDENTIAL` proxies (`apifyProxyGroups: ["RESIDENTIAL"]`) to reduce `429` rate limits; proxy usage follows standard Apify platform billing, so only enable it if the user agrees.

---

### `ad-creative-monitor`

- Store: https://apify.com/driftless-labs/ad-creative-monitor
- Returns: Google Ads Transparency creatives for a domain, advertiser ID or brand query — ad copy (`headline`, `description`), destination/visible URLs, formats, `regionsSeen`, run dates, `isLongRunning`, and optional variations/videos.

**Input**

| Field | Required | Notes |
| --- | --- | --- |
| `domains` | one of the three needed | Advertiser domains, e.g. `["stripe.com"]`. |
| `advertiserIds` | one of the three needed | Google Ads Transparency advertiser IDs. |
| `queries` | one of the three needed | Brand names resolved to advertiser IDs. |
| `region` | no | Default `"US"`; `"ANY"` = worldwide. Used when `regions` is empty. |
| `regions` | no | Up to 10 country codes scanned in one run; rows are merged by `creativeId` with `regionsSeen[]`. |
| `adFormat` | no | `ALL` (default), `TEXT`, `IMAGE` or `VIDEO`. |
| `maxAdsPerTarget` | no | Default 25, max 200. Keep low for test runs. |
| `includeDetails` | no | Default `false`; adds `variationCount` and `variations[]` at no extra event charge. |
| `includeAdText` | no | Default `true`; extracts headline/description/URLs. |
| `downloadVideo` | no | Default `false`; enabling it downloads MP4s (max 8 MB) and emits `recordType: "video"` rows billed as `ad-video`. |

Combined limit: **50 unique targets** across `domains` + `advertiserIds` + `queries`.

**Sample input**

```json
{
  "domains": ["stripe.com"],
  "regions": ["US"],
  "maxAdsPerTarget": 10,
  "includeAdText": true,
  "includeDetails": false,
  "downloadVideo": false
}
```

**Valid rows:** `recordType === "creative" && status === "ok"` for ad creatives; `recordType === "video" && status === "ok"` for downloaded videos. `recordType === "target"` rows with `no_data`/`error` are unbilled.

**Billing:** `ad-creative` — `$0.002` per valid creative; `ad-video` — `$0.005` per successfully downloaded video (only when `downloadVideo: true`). Duplicates and failed targets cost `$0.00`.

**Proxy:** default `proxyConfiguration` uses rotating Apify **RESIDENTIAL** proxy (`useApifyProxy: true`, `apifyProxyGroups: ["RESIDENTIAL"]`). It is required for reliable access and already included in the flat `$0.002` creative price — leave it unchanged.

---

### `career-site-jobs-api`

- Store: https://apify.com/driftless-labs/career-site-jobs-api
- Returns: live, normalized jobs from public ATS job boards — `title`, `department`, `team`, `location`, `remote`, `employmentType`, `salaryMin`/`salaryMax`/`salaryText`, `postedAt`, `url`, optional description.

**Input**

| Field | Required | Notes |
| --- | --- | --- |
| `companies` | yes | Each entry is a careers page or job board URL, `{ "ats", "slug", "company"? }`, or a string `"<ats>:<slug>"` / `"<ats>/<slug>"`. Up to 100 unique companies per run. |
| `includeDescription` | no | Default `true`; plain-text description capped at 6,000 chars. Set `false` for leaner rows. |
| `maxJobsPerCompany` | no | Default 200, clamp 1–1000. Keep low for test runs. |
| `titleKeywords` / `excludeTitleKeywords` | no | Whole-word title filters applied before billing; `engineer*` matches other endings. |
| `locations` / `departments` | no | Text filters on location and department/team. |
| `remoteOnly` | no | Default `false`. |
| `postedWithinDays` | no | Default 0 (off). |
| `monitorId` | no | Any name; later runs with the same name return and bill only new jobs. |

Supported `ats` values: `greenhouse`, `lever`, `ashby`, `workable`, `smartrecruiters`.

**Sample input**

```json
{
  "companies": [
    { "ats": "ashby", "slug": "ramp", "company": "Ramp" },
    { "ats": "greenhouse", "slug": "figma", "company": "Figma" }
  ],
  "includeDescription": false,
  "maxJobsPerCompany": 10
}
```

**Valid rows:** `recordType === "job" && status === "ok"`. Board-level rows (`recordType === "board"`, `status === "no_data"` or `"error"`) are unbilled diagnostics.

**Billing:** `job` — `$0.002` per valid job row. Empty boards, invalid rows, duplicates and failed requests cost `$0.00`.

**Proxy:** fetches public ATS endpoints directly; no proxy required. Any `RESIDENTIAL` group is stripped with a warning.

---

### `bulk-website-contact-extractor`

- Store: https://apify.com/driftless-labs/bulk-website-contact-extractor
- Returns: business contact data per domain — `bestEmail`, `emailList`, `bestEmailDomainHasMx`, `phones`/`bestPhone`, social profiles, addresses, contact page URL, `hasContactForm`, `techStack`, `pagesCrawled`.

**Input**

| Field | Required | Notes |
| --- | --- | --- |
| `domains` | yes | Company sites/domains, e.g. `["apify.com"]`; newline/comma-separated strings and `{ "domain" | "url" }` objects are also accepted. Deduplicated. |
| `maxPagesPerSite` | no | Default 5; pages crawled per domain at one flat fee. Keep at 3–5. |
| `checkEmailMx` | no | Default `true`; MX lookup + disposable/role/free-provider flags at no extra cost. |
| `includeLegalPages` | no | Default `true`. |
| `includeTechStack` | no | Default `true`. |

**Sample input**

```json
{
  "domains": ["apify.com"],
  "maxPagesPerSite": 3,
  "checkEmailMx": true,
  "includeLegalPages": true,
  "includeTechStack": true
}
```

**Valid rows:** `status === "ok"`. Rows with `social_only`, `redirected`, `no_contact` or `error` are unbilled.

**Billing:** `domain-contact` — `$0.0025` once per domain, only after at least one valid business email or phone is extracted. No per-page charge.

**Proxy:** direct HTTP by default (no proxy needed). Optional datacenter Apify Proxy or custom `proxyUrls` are supported; `RESIDENTIAL` is disabled in v1.0 and falls back with a warning.

**Use note:** remind the user to stay compliant with applicable privacy and anti-spam laws when using extracted contacts.

---

### `google-news-monitor`

- Store: https://apify.com/driftless-labs/google-news-monitor
- Returns: deduplicated Google News articles — `title`, `sourceName`, `sourceDomain`, `publishedAt`, `snippet`, `url`, `googleNewsUrl`, `urlResolved`.

**Input**

| Field | Required | Notes |
| --- | --- | --- |
| `queries` | one of two needed | Search expressions, e.g. `["\"AI agents\" OR \"AI agent\""]` or `"artificial intelligence"`. |
| `topics` | one of two needed | Headline sections: `TOP`, `WORLD`, `NATION`, `BUSINESS`, `TECHNOLOGY`, `ENTERTAINMENT`, `SPORTS`, `SCIENCE`, `HEALTH`. |
| `language` / `country` | no | Defaults `"en"` / `"US"`. |
| `timeRange` | no | Default `"7d"`; accepts `1h`, `1d`, `7d`, `30d`, `1y` (ignored if the query already has `when:`). |
| `maxItemsPerFeed` | no | Default 20, max 100. |
| `sortBy` | no | `newest` (default) or `relevance`. |
| `monitorId` | no | Any name; later runs with the same name return and bill only new articles. |
| `resolveUrls` | no | Default `true`; resolves publisher URLs at no extra charge. |
| `includeKeywords` / `excludeKeywords` | no | Pre-billing text filters on headline/snippet. |
| `includeSources` / `excludeSources` | no | Pre-billing publisher name/domain filters, e.g. `["prnewswire.com"]`. |

**Sample input**

```json
{
  "queries": ["artificial intelligence"],
  "timeRange": "7d",
  "maxItemsPerFeed": 10,
  "resolveUrls": true,
  "excludeSources": ["prnewswire.com"]
}
```

**Valid rows:** `recordType === "article" && status === "ok"`. Feed rows (`recordType === "feed"`, `status === "no_data"` or `"error"`) are unbilled diagnostics.

**Billing:** `article` — `$0.0015` per unique valid article. Filtered, duplicate and failed rows cost `$0.00`.

**Proxy:** direct HTTP only (no proxy needed, zero proxy fee). Proxy settings and `RESIDENTIAL` are ignored with a warning.

---

## 4. Recommended setup procedure

1. Check for `APIFY_TOKEN` in the environment / `.env`. If absent, ask the user (see rule 1) and add it to `.env`, ensuring `.env` is in `.gitignore`.
2. If the user wants a runnable helper, save the zero-dependency helper `snippets/run-driftless-actor.mjs` from this repo into their project, or write a small wrapper around the sync endpoint above. The helper exports `runActor(slug, input?, token?)`:

   ```js
   import { runActor } from './snippets/run-driftless-actor.mjs';

   const rows = await runActor('google-news-monitor', {
     queries: ['artificial intelligence'],
     timeRange: '7d',
     maxItemsPerFeed: 10,
   });
   ```

3. Pick the Actor section above. Build the **minimal** input for the user's goal (a small test size — 2–10 rows/items).
4. Estimate and state the cost: expected `ok` rows × event price. For example, 10 news articles = `$0.03` on Free list pricing.
5. Run the request. On HTTP errors:
   - `400` — invalid input; re-read the input table and fix the payload.
   - `401` / `403` — missing or invalid token; ask the user, do not loop.
   - `429` / `5xx` / network error — retry with exponential backoff (max 3 attempts), but **first** confirm no run with the same input is already running/recently ran to avoid duplicate billing.
6. Filter to valid `ok` rows before using or saving results. Report the count of valid rows (and any empty sections) to the user.
7. Optionally save results as JSON/CSV and wire them into the user's app. For the full five-Actor workflow, see [`tutorials/gtm-signal-monitor.md`](https://raw.githubusercontent.com/driftless-labs-dev/apify-actor-examples/main/tutorials/gtm-signal-monitor.md).

## 5. Choosing the right Actor

| User wants to… | Use |
| --- | --- |
| Find rising search demand / keyword interest | `google-trends-scraper` |
| See competitor ad copy, creatives or ad angles | `ad-creative-monitor` |
| Pull live open jobs from company career sites | `career-site-jobs-api` |
| Find business emails, phones, socials or tech stack for domains | `bulk-website-contact-extractor` |
| Track news mentions / articles about a topic or brand | `google-news-monitor` |
| Build a weekly go-to-market report using all five | tutorial `tutorials/gtm-signal-monitor.md` |

If the request is ambiguous (unknown domains, unknown ATS slug, unclear keyword), ask the user for the missing target before running paid work.
