// Boost make.fun's newest posts on X — entrypoint for bounty boost-x-daily-20261207-2000.
// The entry itself is the posts: up to 4 of the entrant's own posts on X, all from one
// public account, each quoting or replying directly to a different one of make.fun's
// newest posts on x.com/makefunai, with make.fun or @makefunai and the entrant's play
// code in each post's own words. This program is only the hand-in: it copies POSTS.json
// from the repository root to /output/POSTS.json and exits 0. The house reads POSTS.json
// from the repository, then reads each post's reposts, quotes and likes from X; nothing
// this program writes is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for
// /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Read the list first so a malformed POSTS.json fails loudly here, before anything
// is handed in: the list must be JSON with a "posts" array of 1 to 4 addresses,
// each one a status address on x.com or twitter.com, the way X's Share button
// gives it. A list with a placeholder, a make.fun post, or a plain profile link
// is refused here instead of at the house.
const postsPath = join(BOT_DIR, 'POSTS.json');
const listed = JSON.parse(readFileSync(postsPath, 'utf8')) as { posts?: unknown };
const statusAddress = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
if (!Array.isArray(listed.posts) || listed.posts.length < 1 || listed.posts.length > 4) {
  console.error(`POSTS.json must name 1 to 4 posts, found ${Array.isArray(listed.posts) ? listed.posts.length : 'no list'}`);
  process.exit(1);
}
for (const address of listed.posts) {
  if (typeof address !== 'string' || !statusAddress.test(address)) {
    console.error(`POSTS.json holds an address that is no X status address: ${String(address)}`);
    process.exit(1);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
console.log(`Boost entry: ${listed.posts.length} post${listed.posts.length === 1 ? '' : 's'} listed in POSTS.json`);
