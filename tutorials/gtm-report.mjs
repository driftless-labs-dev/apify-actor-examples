#!/usr/bin/env node
/**
 * Companion script for examples/tutorials/gtm-signal-monitor.md
 * Requires Node.js 18+ and APIFY_TOKEN in the environment.
 *
 * Run from the repository root:
 *   node examples/tutorials/gtm-report.mjs
 * Output: gtm-report.json (in the current working directory).
 */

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
