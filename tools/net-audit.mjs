#!/usr/bin/env node
// net-audit — încarcă fiecare adresă din sitemap-apps.xml și notează cererile către alte gazde (doar la încărcare, fără interacțiune).
// Folosire: FFF_NODE_TOOLS=<package.json cu playwright> node tools/net-audit.mjs [limită]
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {chromium} = createRequire(process.env.FFF_NODE_TOOLS || import.meta.url)('playwright');
const urls = [...fs.readFileSync(new URL('../sitemap-apps.xml', import.meta.url), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).slice(0, +process.argv[2] || Infinity);
const launch = () => chromium.launch(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {});
let browser = await launch();
const rows = [];
for (const url of urls) {
  if (!browser.isConnected()) browser = await launch();
  const hosts = new Set(), own = new URL(url).host;
  let error = '', ctx;
  try {
  ctx = await browser.newContext();
  const page = await ctx.newPage();
  ctx.on('request', (r) => { const u = new URL(r.url()); if (/^(https?|wss?):$/.test(u.protocol) && u.host !== own) hosts.add(u.host); });
  const res = await page.goto(url, {waitUntil: 'load', timeout: 45000}); if (!res.ok()) error = 'HTTP ' + res.status(); await page.waitForTimeout(3000);
  } catch (e) { error = e.message.split('\n')[0]; }
  rows.push({url, hosts: [...hosts].sort(), error});
  await ctx?.close().catch(() => {});
}
await browser.close().catch(() => {});
const bad = rows.filter((r) => r.hosts.length || r.error);
const md = `# Cereri către alte gazde la încărcare\n\n${rows.length} pagini verificate, ${bad.length} de cercetat.\n\n${bad.map((r) => `- ${r.url}: ${r.hosts.join(', ') || r.error}`).join('\n')}\n`;
fs.writeFileSync('net-audit.json', JSON.stringify(rows, null, 1));
console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
process.exit(rows.every((r) => r.error) ? 1 : 0);
