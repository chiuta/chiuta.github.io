#!/usr/bin/env node
// feed — generează feed.xml (Atom), sitemap-apps.xml și llms.txt din cardurile catalogului (index.html). Fără rețea, fără dependențe.
//   node tools/feed.mjs [--check]
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const html = fs.readFileSync(new URL('index.html', root), 'utf8');
const x = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cards = html.split('<div class="app-card"').slice(1).map((c) => ({
  name: (c.match(/data-c="apps\|([^|"]+)\|line"/) || [])[1],
  line: (c.match(/data-c="apps\|[^|"]+\|line"[^>]*>([^<]*)</) || [])[1] || '',
  url: (c.match(/href="(https:\/\/(?:chiuta\.github\.io\/[^"#]+|[a-z0-9-]+\.(?:chiuta\.ro|philosai\.net)\/?|chiuta\.ro\/[A-Za-z0-9-]+\/))"/) || [])[1],
  date: (c.match(/(20\d\d-\d\d-\d\d)/) || [])[1],
})).filter((c) => c.name && c.url);
// excepții: aplicații al căror <link rel="canonical"> nu e subdomeniul <nume>.chiuta.ro
const EXC = {FreeDetect: 'https://alexio.tf/freedetect/', AcademiSearch: 'https://chiuta.github.io/AcademiSearch/', PrintreInteligente: 'https://alexio.tf/', NumeroLogIA: 'https://numerologia.chiuta.ro/'};
for (const c of cards) c.url = EXC[c.name] || c.url.replace(/^https:\/\/chiuta\.github\.io\/([^/]+)\/.*$/, (m, n) => `https://${n.toLowerCase().replace(/[._]/g, '-')}.chiuta.ro/`);
const canon = (u) => u;
const dated = cards.filter((c) => c.date).sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name));
// pagini statice pe secțiuni (s/<id>.html): intrări pentru căutare, fără JavaScript
const page = (title, desc, url, body) => `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self' data:; base-uri 'self'; form-action 'none'">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../demo/demo.css">
</head>
<body>
<header><div class="wrap"><a class="brand" href="../">chiuta.ro</a></div></header>
<main class="wrap">
${body}
</main>
</body>
</html>
`;
const sections = {};
for (const part of html.split('<div class="sec-head" id="').slice(1)) {
  const id = part.slice(0, part.indexOf('"'));
  const title = (part.match(/class="sec-title"[^>]*>([^<]*)</) || [])[1] || id;
  const intro = (part.match(/class="sec-intro"[^>]*>([^<]*)</) || [])[1] || title;
  const names = new Set([...part.matchAll(/data-c="apps\|([^|"]+)\|line"/g)].map((m) => m[1]));
  const list = cards.filter((c) => names.has(c.name));
  if (!list.length) continue;
  const url = `https://chiuta.ro/s/${id}.html`;
  sections[url] = page(`${title} — chiuta.ro`, intro.replace(/"/g, '&quot;'), url, `<h1>${title}</h1>\n<p>${intro}</p>\n<ul>\n${list.map((c) => `<li><a href="${c.url}">${c.name}</a> — ${c.line}</li>`).join('\n')}\n</ul>`);
}
// sitemap separat pentru subdomenii: trimiterea încrucișată cere o proprietate de tip „Domeniu” în Search Console
const subs = [...new Set([...cards.map((c) => c.url), ...Object.keys(sections)].filter((u) => /^https:\/\/([a-z0-9-]+\.)?chiuta\.ro\//.test(u)))].sort();
const out = {
  'sitemap-apps.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${subs.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`,
  'feed.xml': `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="ro">
<title>chiuta.ro — aplicații actualizate</title>
<id>https://chiuta.ro/</id><link href="https://chiuta.ro/"/><link rel="self" href="https://chiuta.ro/feed.xml"/>
<author><name>Alexio</name></author>
<updated>${dated[0].date}T00:00:00Z</updated>
${dated.slice(0, 40).map((c) => `<entry><title>${x(c.name)} (${c.date})</title><id>${canon(c.url)}#${c.date}</id><link href="${canon(c.url)}"/><updated>${c.date}T00:00:00Z</updated><summary>${x(c.line)}</summary></entry>`).join('\n')}
</feed>
`,
  'llms.txt': `# chiuta.ro\n\n> Aplicații „fără frontiere” într-un singur fișier HTML și programe instalabile: gratuite, Apache-2.0, fără cont, fără telemetrie.\n\n## Aplicații\n\n${cards.map((c) => `- [${c.name}](${canon(c.url)}): ${c.line}`).join('\n')}\n`,
};
for (const [u, s] of Object.entries(sections)) out[u.replace('https://chiuta.ro/', '')] = s;
if (!process.argv.includes('--check')) fs.mkdirSync(new URL('s/', root), {recursive: true});
let stale = 0;
for (const [f, s] of Object.entries(out)) {
  const p = new URL(f, root), cur = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
  if (cur === s) continue;
  stale++; if (!process.argv.includes('--check')) fs.writeFileSync(p, s);
}
console.log(`feed: ${cards.length} carduri · ${dated.length} cu dată · ${stale} fișiere ${process.argv.includes('--check') ? 'învechite' : 'scrise'}`);
process.exit(process.argv.includes('--check') && stale ? 1 : 0);
