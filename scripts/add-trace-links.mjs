import { readdir, readFile, writeFile } from 'fs/promises';
import path from 'path';

const resultsDir = process.argv[2] || './allure-results';
const baseUrl = process.env.GH_PAGES_URL || 'https://nlght.github.io/Appium-Ticketmaster-Suite-AWS';

const HOSTED_PLAYER_BASE = 'https://trace.webdriver.io/?trace=';

async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(full, out);
    } else if (entry.name.endsWith('-result.json')) {
      out.push(full);
    }
  }
  return out;
}

const files = await walk(resultsDir);
for (const file of files) {
  const result = JSON.parse(await readFile(file, 'utf8'));
  const zips = [
    ...(result.steps ?? []).flatMap((s) => s.attachments ?? []).filter((a) => (a.source ?? '').endsWith('.zip')),
    ...(result.attachments ?? []).filter((a) => (a.source ?? '').endsWith('.zip')),
  ];
  if (zips.length === 0) continue;
  const hostedUrl = `${baseUrl}/${zips[0].source}`;
  const traceUrl = `${HOSTED_PLAYER_BASE}${hostedUrl}`;
  result.links = result.links ?? [];
  if (!result.links.some((l) => l && l.url === traceUrl)) {
    result.links.push({ name: `Open trace: ${result.name}`, url: traceUrl, type: 'link' });
  }
  await writeFile(file, JSON.stringify(result, null, 2));
}
