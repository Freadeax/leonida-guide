// Read-only browser environment preflight. Does not install, publish or replace the full checks.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

let pw;
try { pw = await import('playwright'); }
catch {
  try { pw = createRequire(import.meta.url)(join(execFileSync('npm', ['root', '-g'], {encoding:'utf8'}).trim(), 'playwright')); }
  catch { throw new Error('Playwright unavailable: npm ci, then npx playwright install --with-deps chromium webkit'); }
}
const report = { node: process.version, browsers: [] };
for (const engine of ['chromium', 'webkit']) {
  let browser;
  try {
    const options = engine === 'chromium' && process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {};
    browser = await pw[engine].launch(options);
    const page = await browser.newPage();
    await page.setContent('<!doctype html><title>Leonida preflight</title>');
    if (await page.title() !== 'Leonida preflight') throw new Error('Browser smoke check failed');
    report.browsers.push({engine,version:browser.version(),result:'pass'});
  } catch (error) {
    report.browsers.push({engine,result:'fail',error:error.message});
  } finally { if (browser) await browser.close(); }
}
console.log(JSON.stringify(report,null,2));
if (report.browsers.some(b=>b.result!=='pass')) process.exitCode=1;
