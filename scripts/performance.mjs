import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const base = option('--url', 'http://127.0.0.1:3100');
const label = option('--label', 'current');
const runs = Number(option('--runs', '3'));
const chromeFlags = option('--chrome-flags', '--headless --no-sandbox --disable-dev-shm-usage');
const throttlingMethod = option('--throttling-method', 'simulate');
const routes = option('--routes', '/,/skills,/skills/assessment,/skills/roadmap,/skills/training?type=connected_speech,/skills/progress,/reading/practice-reading,/speaking/roleplay,/listening/daily-dictation,/settings').split(',');
const output = resolve('.local/performance', label);
mkdirSync(output, { recursive: true });
const samples = [];
for (const route of routes) {
  for (let run = 1; run <= runs; run++) {
    const file = resolve(output, `${route.replaceAll('/', '_') || 'home'}-${run}.json`);
    const result = spawnSync(process.execPath, [
      'node_modules/lighthouse/cli/index.js', new URL(route, base).href,
      `--chrome-flags=${chromeFlags}`, `--throttling-method=${throttlingMethod}`,
      '--only-categories=performance,accessibility', '--output=json', `--output-path=${file}`, '--quiet',
    ], { encoding: 'utf8', env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' } });
    if (result.status !== 0) throw new Error(result.stderr || `Lighthouse failed: ${route}`);
    const report = JSON.parse(readFileSync(file, 'utf8'));
    if (report.runtimeError) throw new Error(JSON.stringify(report.runtimeError));
    const resources=report.audits['network-requests'].details.items;const ownOrigin=new URL(base).origin;const bytes=(type,own=false)=>resources.filter(r=>r.resourceType===type&&(!own||new URL(r.url).origin===ownOrigin)).reduce((n,r)=>n+r.transferSize,0);
    const value = (id) => report.audits[id]?.numericValue ?? null;
    samples.push({ route, run, js:bytes('Script',true),fonts:bytes('Font'),images:bytes('Image'), lcp: value('largest-contentful-paint'), cls: value('cumulative-layout-shift'),
      tbt: value('total-blocking-time'), fcp: value('first-contentful-paint'),
      transfer: value('total-byte-weight'), performance: report.categories.performance.score,
      accessibility: report.categories.accessibility.score,
      conditions: { lighthouse: report.lighthouseVersion, userAgent: report.environment.hostUserAgent,
        formFactor: report.configSettings.formFactor, screen: report.configSettings.screenEmulation,
        throttling: report.configSettings.throttling, throttlingMethod: report.configSettings.throttlingMethod,
        documentProtocol: resources.find(r => r.resourceType === 'Document' && new URL(r.url).origin === ownOrigin)?.protocol ?? null } });
    console.log(`${label}: ${route} ${run}/${runs}`);
  }
}
const summary = routes.map(route => {
  const rows = samples.filter(s => s.route === route);
  const stats = key => {
    const values = rows.map(s => s[key]).filter(v => v !== null).sort((a, b) => a - b);
    return { median: values[Math.floor(values.length / 2)], min: values[0], max: values.at(-1) };
  };
  return { route, lcp: stats('lcp'), cls: stats('cls'), tbt: stats('tbt'), transfer: stats('transfer'),js:stats('js'),fonts:stats('fonts'),images:stats('images'),
    performance: stats('performance'), accessibility: stats('accessibility') };
});
writeFileSync(resolve(output, 'summary.json'), JSON.stringify({ label, base, runs, samples, summary }, null, 2));
console.log(JSON.stringify(summary, null, 2));
