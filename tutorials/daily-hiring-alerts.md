# Daily hiring alerts from company career pages

Get only the **new** job openings at the companies you watch, once a day, with [ATS Jobs API — Career Site Jobs](https://apify.com/driftless-labs/career-site-jobs-api).

Useful for recruiters, job boards and sales teams that treat hiring as a buying signal.

## 1. Pick your companies

Paste careers page URLs. The job board behind them is detected for you when it is Greenhouse, Lever, Ashby, Workable or SmartRecruiters. You can also write `"<ats>:<slug>"`.

```json
{
  "companies": ["https://www.figma.com/careers", "lever:toptal", "https://jobs.ashbyhq.com/ramp"],
  "titleKeywords": ["engineer*", "data"],
  "excludeTitleKeywords": ["intern*"],
  "postedWithinDays": 30,
  "monitorId": "daily-hiring",
  "maxJobsPerCompany": 50,
  "includeDescription": false
}
```

- Title filters match whole words. `engineer*` also matches "Engineering".
- Filters run before billing, so jobs that do not match cost nothing.
- `monitorId` is any name you choose. Keep it the same between runs.

## 2. Run it once

Start the Actor with that input. The first run returns every matching job, up to the limit per company, and remembers them.

```bash
export APIFY_TOKEN="your_apify_api_token"
node ../snippets/run-driftless-actor.mjs career-site-jobs-api '{"companies":["lever:toptal","https://jobs.ashbyhq.com/ramp"],"monitorId":"daily-hiring","maxJobsPerCompany":50,"includeDescription":false}'
```

A company that could not be read appears as a row with `recordType: "board"` and is not billed. Keep only `recordType: "job"` rows.

## 3. Schedule it

In Apify Console, save the input as a task and add a daily schedule. Each later run returns only jobs that were not delivered before. A day with nothing new costs nothing in job events.

## 4. Send the rows somewhere

Connect the run to Slack, email, a sheet or your CRM with Apify integrations, n8n or Make. Useful columns: `company`, `title`, `location`, `remote`, `salaryMin`, `salaryMax`, `url`.

## Cost

You pay per job returned: `$0.002` on the Free plan (10% to 30% less on paid plans), with no start fee. A first run that returns 100 jobs is about `$0.20`; a later day with 5 new jobs is about `$0.01`.
