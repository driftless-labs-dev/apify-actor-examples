# Brand and competitor news monitoring

Get new Google News articles about your brand or competitors, without seeing the same story twice, with [Google News Monitor](https://apify.com/driftless-labs/google-news-monitor).

## 1. Write your searches

One search per brand or topic. Google News operators work, such as quotes and `OR`.

```json
{
  "queries": ["\"Acme Robotics\"", "warehouse robots OR warehouse automation"],
  "timeRange": "1d",
  "maxItemsPerFeed": 20,
  "excludeKeywords": ["horoscope", "coupon"],
  "excludeSources": ["prnewswire.com"],
  "monitorId": "brand-watch"
}
```

- Replace `Acme Robotics` with your own brand.
- Results are newest first.
- `includeKeywords` and `excludeKeywords` match whole words; add `*` for other endings.
- `monitorId` is any name you choose. Keep it the same between runs.

## 2. Run it

```bash
export APIFY_TOKEN="your_apify_api_token"
node ../snippets/run-driftless-actor.mjs google-news-monitor '{"queries":["warehouse automation"],"timeRange":"1d","maxItemsPerFeed":20,"monitorId":"brand-watch"}'
```

Keep rows with `recordType: "article"`. Feed rows report empty or failed searches and are not billed.

## 3. Schedule it

In Apify Console, save the input as a task and schedule it hourly or daily. Later runs return only articles not delivered before. Set `timeRange` a little longer than the gap between runs, so a late run misses nothing.

## 4. Send alerts

Connect the task to Slack, email or a sheet with Apify integrations, n8n or Make. Useful columns: `title`, `sourceName`, `publishedAt`, `url`, `feed`.

## Cost

You pay per article returned: `$0.0015` on the Free plan (10% to 30% less on paid plans), with no start fee. 20 new articles a day is about `$0.03` a day.
