/**
 * Pages use plain links, so Next's client-navigation payloads (*.txt) are never requested.
 * Removing them keeps thousands of non-page files away from the crawler and the deploy.
 */
import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

let removed = 0;
for (const name of readdirSync('out', { recursive: true, encoding: 'utf8' })) {
  if (name.endsWith('.txt') && name !== 'robots.txt') {
    rmSync(join('out', name));
    removed++;
  }
}
console.log(`removed ${removed} unused navigation payloads`);
