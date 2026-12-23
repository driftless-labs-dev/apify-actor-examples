#!/usr/bin/env node
/**
 * Run any live driftless-labs Apify Store Actor and print its dataset items.
 * Requires Node.js 18+ and APIFY_TOKEN in the environment.
 *
 * CLI:
 *   node examples/snippets/run-driftless-actor.mjs --list
 *   node examples/snippets/run-driftless-actor.mjs google-news-monitor
 *   node examples/snippets/run-driftless-actor.mjs google-news-monitor '{"queries":["AI agents"],"timeRange":"7d"}'
 *
 * Programmatic:
 *   import { runActor } from './run-driftless-actor.mjs';
 *   const items = await runActor('google-trends-scraper', { keywords: ['ai agents'] });
 */

import process from 'node:process';
import { pathToFileURL } from 'node:url';

const API_BASE = 'https://api.apify.com/v2/acts/driftless-labs~';

export const ACTORS = {
    'google-trends-scraper': {
        url: 'https://apify.com/driftless-labs/google-trends-scraper',
        event: 'keyword-result',
        sampleInput: {
            keywords: ['ai agents', 'mcp server'],
            geo: 'US',
            timeRange: 'today 12-m',
        },
    },
    'ad-creative-monitor': {
        url: 'https://apify.com/driftless-labs/ad-creative-monitor',
        event: 'ad-creative',
        sampleInput: {
            domains: ['stripe.com'],
            regions: ['US'],
            maxAdsPerTarget: 10,
            includeDetails: true,
            includeAdText: true,
            downloadVideo: false,
            concurrency: 1,
        },
    },
    'career-site-jobs-api': {
        url: 'https://apify.com/driftless-labs/career-site-jobs-api',
        event: 'job',
        sampleInput: {
            companies: [
                { ats: 'ashby', slug: 'ramp', company: 'Ramp' },
                { ats: 'greenhouse', slug: 'figma', company: 'Figma' },
            ],
            includeDescription: false,
            maxJobsPerCompany: 10,
            concurrency: 1,
        },
    },
    'bulk-website-contact-extractor': {
        url: 'https://apify.com/driftless-labs/bulk-website-contact-extractor',
        event: 'domain-contact',
        sampleInput: {
            domains: ['apify.com'],
            maxPagesPerSite: 3,
            checkEmailMx: true,
            includeLegalPages: true,
            includeTechStack: true,
            concurrency: 2,
        },
    },
    'google-news-monitor': {
        url: 'https://apify.com/driftless-labs/google-news-monitor',
        event: 'article',
        sampleInput: {
            queries: ['artificial intelligence'],
            timeRange: '7d',
            maxItemsPerFeed: 10,
            resolveUrls: true,
            excludeSources: ['prnewswire.com'],
        },
    },
};

/**
 * Run an Actor synchronously and return its default dataset items.
 * @param {keyof typeof ACTORS | string} slug Actor slug under driftless-labs
 * @param {Record<string, unknown>} [input] Actor input (defaults to sampleInput)
 * @param {string} [token] Apify API token (defaults to process.env.APIFY_TOKEN)
 * @returns {Promise<unknown[]>}
 */
export async function runActor(slug, input, token = process.env.APIFY_TOKEN) {
    const actor = ACTORS[slug];
    if (!actor) {
        throw new Error(`Unknown Actor "${slug}". Run with --list to see supported slugs.`);
    }
    if (!token) {
        throw new Error('APIFY_TOKEN is not set. Create a token in Apify Console -> Settings -> API & Integrations.');
    }

    const response = await fetch(`${API_BASE}${slug}/run-sync-get-dataset-items`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(input ?? actor.sampleInput),
        signal: AbortSignal.timeout(300_000),
    });

    const body = await response.text();
    if (!response.ok) {
        throw new Error(`Apify API ${response.status}: ${body.slice(0, 500)}`);
    }

    const items = JSON.parse(body);
    if (!Array.isArray(items)) {
        throw new Error(`Unexpected Apify response: ${body.slice(0, 500)}`);
    }
    return items;
}

function printUsage() {
    console.error(
        [
            'Usage: node examples/snippets/run-driftless-actor.mjs <actor-slug> [input-json]',
            '',
            '  --list            Show supported Actors and their sample inputs',
            '  <actor-slug>      Run with the built-in sample input',
            '  <actor-slug> JSON Run with custom JSON input',
            '',
            'Set APIFY_TOKEN in the environment before running.',
        ].join('\n'),
    );
}

async function main() {
    const args = process.argv.slice(2);
    if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
        printUsage();
        process.exitCode = 1;
        return;
    }

    if (args[0] === '--list') {
        for (const [slug, actor] of Object.entries(ACTORS)) {
            console.log(`${slug}\n  ${actor.url}\n  billed event: ${actor.event}\n  sample input: ${JSON.stringify(actor.sampleInput)}`);
        }
        return;
    }

    const [slug, inputArg] = args;
    if (!ACTORS[slug]) {
        console.error(`Unknown Actor "${slug}". Run with --list to see supported slugs.`);
        process.exitCode = 1;
        return;
    }

    let input;
    if (inputArg) {
        try {
            input = JSON.parse(inputArg);
        } catch {
            console.error('Custom input must be valid JSON.');
            process.exitCode = 1;
            return;
        }
    }

    const items = await runActor(slug, input);
    console.error(`${ACTORS[slug].url} -> ${items.length} dataset item(s)`);
    console.log(JSON.stringify(items, null, 2));
}

const isDirectEntry = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectEntry) {
    main().catch((error) => {
        console.error(error instanceof Error ? error.message : String(error));
        process.exitCode = 1;
    });
}
