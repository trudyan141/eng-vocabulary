import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const directory = resolve(process.argv[2] || '.local/performance/release-local');
let warnings = 0;
for (const file of readdirSync(directory).filter(name => name.endsWith('.json') && name !== 'summary.json')) {
  const report = JSON.parse(readFileSync(resolve(directory, file), 'utf8'));
  if (report.runtimeError) throw new Error(`Invalid Lighthouse run: ${file}`);
  const origin = new URL(report.finalDisplayedUrl || report.requestedUrl).origin;
  const scripts = report.audits['network-requests'].details.items
    .filter(item => item.resourceType === 'Script' && new URL(item.url).origin === origin)
    .reduce((total, item) => total + item.transferSize, 0);
  const budgets = [
    ['first-party JS bytes', scripts, 300_000],
    ['total transfer bytes', report.audits['total-byte-weight'].numericValue, 600_000],
    ['critical font bytes',report.audits['resource-summary'].details.items.find(r=>r.resourceType==='font')?.transferSize||0,100_000],
    ['LCP ms',report.audits['largest-contentful-paint'].numericValue,2500],
    ['TBT ms', report.audits['total-blocking-time'].numericValue, 200],
    ['CLS', report.audits['cumulative-layout-shift'].numericValue, new URL(report.requestedUrl).pathname==='/skills/training'?0.05:0.1],
  ];
  for (const [label, actual, limit] of budgets) {
    if (typeof actual !== 'number' || actual > limit) {
      warnings++;
      const message = `${new URL(report.requestedUrl).pathname}: ${label} ${actual} exceeds ${limit} (${file})`;
      console.warn(process.env.GITHUB_ACTIONS ? `::warning::${message}` : `WARNING: ${message}`);
    }
  }
}
console.log(`Performance lab guardrails: ${warnings} warnings. Compare full reports on equivalent hardware; this is not field CWV certification.`);
