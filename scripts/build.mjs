// Builds the static site into dist/. Preview builds are noindex unless NOINDEX=0.
// SITE_URL sets canonical links and the sitemap (default https://openolder.pages.dev).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RELEASES } from '../src/lib/prproj.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const src = path.join(root, 'src');
const NOINDEX = process.env.NOINDEX !== '0';
const SITE = (process.env.SITE_URL || 'https://openolder.pages.dev').replace(/\/$/, '');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const url = (slug) => `${SITE}/${slug ? slug + '/' : ''}`;
// title/description are already HTML-escaped
const og = (title, desc, href) => `<meta property="og:title" content="${title}">${desc ? `<meta property="og:description" content="${desc}">` : ''}<meta property="og:type" content="website"><meta property="og:url" content="${href}"><meta property="og:site_name" content="OpenOlder">`;
// Search results cut titles at about 60 characters: drop the brand suffix when it would not fit anyway.
const fitTitle = (t) => (t.length > 60 ? t.replace(/ \| OpenOlder$/, '') : t);
const rich = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
// Date the content last really changed (per page: "updated" in pages.json). Not the build date:
// a sitemap whose lastmod changes on every deploy gets ignored by search engines.
const CONTENT_UPDATED = '2026-11-13';
const ROBOTS = NOINDEX ? '<meta name="robots" content="noindex, nofollow">' : '';
// Last real content change of the hand-written pages that have no entry in TOOLS (for the sitemap).
const STATIC_UPDATED = { 'ableton-12-to-11': '2026-12-26', about: '2026-12-12', changelog: '2026-12-12' };
// Usage proof shown under the converter ("1,500+ conversions since November 2026").
// Source: D1 database "site-events", sum of convert_ok for openolder.com = 1,632 on 2026-12-12 (counting
// started 2026-11-21). Rounded down on purpose. Raise it only after checking the real total again.
const CONVERSIONS_SHOWN = 1500;
// Voluntary payment link shown after a successful Premiere conversion ("Leave a tip"). Empty = nothing is
// shown. Paste the payment link here (https://...) to switch it on. Never shown on the Ableton page,
// which does not use this template and must stay free of payments.
const VIDEO_EMBED = true; // see the demo video note in render()
const TIP_URL = 'https://ko-fi.com/jiayi0607'; // Jiayi's Ko-fi page (12-14). Creem was dropped: it does not allow donations.

fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(src, dist, { recursive: true, filter: (p) => !/(template\.html|pages\.json|[\\/]i18n)$/.test(p) });
fs.cpSync(path.join(root, 'public'), dist, { recursive: true });
fs.mkdirSync(path.join(dist, 'vendor'), { recursive: true });
fs.copyFileSync(path.join(root, 'node_modules/fflate/esm/browser.js'), path.join(dist, 'vendor/fflate.js'));
for (const f of ['lib/prproj.js', 'lib/als.js']) {
  const p = path.join(dist, f);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace("from 'fflate'", "from '../vendor/fflate.js'"));
}

// Hand-written tool pages (src/<slug>/index.html) besides the Premiere converter pages.
const TOOLS = [
  { slug: 'prproj-viewer', name: 'PRPROJ file viewer', updated: '2026-11-28', about: 'see which Premiere version saved a .prproj, its sequences, bins and the media files it links to, without Premiere.' },
  { slug: 'fcpxml-to-xml', name: 'FCPXML to Premiere XML', updated: '2026-12-01', about: 'convert a Final Cut Pro .fcpxml timeline to Premiere Pro XML; keeps tracks, cuts and media links.' },
  { slug: 'xml-to-fcpxml', name: 'Premiere XML to FCPXML', updated: '2026-12-01', about: 'convert a Premiere Pro XML export to .fcpxml for Final Cut Pro or DaVinci Resolve; keeps tracks, cuts and media links.' },
];

// Groups for the footer (all English pages) and the related links at the bottom of the Premiere pages.
const NAV = [
  ['Premiere versions', [['premiere-27-to-2026', '27 to 2026'], ['premiere-2026-to-2025', '2026 to 2025'], ['premiere-2026-to-2024', '2026 to 2024'], ['premiere-2026-to-2023', '2026 to 2023 or older'], ['premiere-production-downgrade', 'Whole Productions']]],
  ['Errors and guides', [['project-saved-in-newer-version', 'Saved in a newer version'], ['project-could-not-be-loaded-damaged', 'Project may be damaged'], ['open-premiere-project-in-older-version', 'Three ways to open it']]],
  ['Other tools', [['prproj-to-xml', 'PRPROJ to XML'], ...TOOLS.map((t) => [t.slug, t.name]), ['ableton-12-to-11', 'Ableton Live 12 to 11']]],
  ['OpenOlder', [['about', 'About'], ['changelog', 'Changelog'], ['licenses', 'Open-source licenses']]],
];
// tip: true adds the Ko-fi link. Never on the Ableton page (non-commercial licence).
const footerNav = (tip) => `<div class="footer-nav">${NAV.map(([h, links]) => `<div><p class="footer-h">${esc(h)}</p>${links.map(([s, t]) => `<a href="/${s}/">${esc(t)}</a>`).join('')}${h === 'OpenOlder' && tip && TIP_URL ? `<a href="${TIP_URL}" target="_blank" rel="noopener">Support on Ko-fi</a>` : ''}</div>`).join('')}</div>`;
const OLD_FOOTER = /<div class="footer-links">.*?<\/div>/;

// Breadcrumb on English inner pages: Home > page, plus the matching structured data.
const SHORT = Object.fromEntries(NAV.flatMap(([h, links]) => links.map(([s, t]) => [s, h === 'Premiere versions' && /^\d/.test(t) ? `Premiere ${t}` : t])));
// The Premiere pages name the home page by what it is; other pages say Home.
const rootName = (slug) => (pages.some((q) => q.slug === slug) ? 'Premiere Pro downgrader' : 'Home');
const crumbs = (slug) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">${rootName(slug)}</a> <span aria-hidden="true">›</span> <span aria-current="page">${esc(SHORT[slug])}</span></nav>`;
const crumbsLd = (slug) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: rootName(slug), item: url('') }, { '@type': 'ListItem', position: 2, name: SHORT[slug], item: url(slug) }] })}</script>`;

// Premiere pages from the template
const pages = JSON.parse(fs.readFileSync(path.join(src, 'pages.json'), 'utf8'));
const tpl = fs.readFileSync(path.join(src, 'template.html'), 'utf8');
// Template UI text (English default). Translations: src/i18n/<lang>.json "ui"; "app" overrides src/app.js messages.
const EN_UI = {
  navLicenses: 'Licenses', navTools: 'More tools', pillOlder: 'older Premiere', dropAria: 'Choose a .prproj file', choose: 'Choose projects',
  dropHint: 'or drop .prproj files, a Production folder or a .zip here ·', pickFolder: 'choose a folder',
  dropMeta: 'Your originals are not changed. New copies are downloaded.', thFile: 'File', thSaved: 'Saved with', openIn: 'Open in',
  batchHint: 'Checking many projects? Drop them all at once to see which Premiere version saved each one, without converting anything.', csv: 'Download this list as CSV',
  convert: 'Convert & download', reportPre: "A project that won't open or convert?", reportLink: 'Tell us', trust1: 'Files stay on your device', trust2: 'Free, no sign-up', trust3: 'Batch & whole Productions', trust4: 'Back to any version since CS4',
  proof: '{n}+ conversions since November 2026 · Tested in real Premiere Pro (27 → 2026, 2026 → 2025)',
  afterQ: 'Once you have tried it: did the converted project open in Premiere?', afterYes: 'Yes, it opened', afterNo: 'No',
  afterShare: 'Bookmark this page for the next project, or send it to an editor who needs it:', copyLink: 'Copy link',
  tipText: 'OpenOlder is free. If it saved your project, you can support it:', tipLink: 'Buy me a coffee on Ko-fi',
  howTo: 'How to use it',
  comparison: 'Comparison', whyH2: 'Why 2026 projects need more than a version change',
  whyP: 'The old trick was to unzip the .prproj, lower the version number and zip it again. Premiere Pro 2026 saves projects in a more compact form that leaves out fields older versions require, so that trick now gives a "project is damaged" error. This tool adds those fields back and then sets the version.',
  faq: 'FAQ', otherPages: 'Other pages', about: 'About', oss: 'Open-source licenses',
  legal: 'OpenOlder is an independent tool, not affiliated with or endorsed by Adobe. Adobe and Premiere Pro are trademarks of Adobe. Conversion logic based on prem-down by Luis Gómez Gutiérrez (MIT).',
  language: 'Language',
};
const escText = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
// Translated pages (pilot): each language translates a few slugs; those slugs get hreflang alternates in every language.
const LANGS = fs.readdirSync(path.join(src, 'i18n')).filter((f) => f.endsWith('.json')).sort()
  .map((f) => JSON.parse(fs.readFileSync(path.join(src, 'i18n', f), 'utf8')));
const locSlug = (l, slug) => (l ? (slug ? `${l.path}/${slug}` : l.path) : slug);
const langsFor = (slug) => LANGS.filter((l) => l.pages[slug]);
const alternates = (slug) => {
  const ls = langsFor(slug);
  if (!ls.length) return [];
  return [['en', url(slug)], ...ls.map((l) => [l.hreflang, url(locSlug(l, slug))]), ['x-default', url(slug)]];
};

// Table of Premiere releases and their project version numbers, newest first, built from RELEASES
// (src/lib/prproj.js) so it never drifts from what the converter knows. opts: { from, head, names }.
function releasesTable({ from = 0, head = ['Premiere Pro release', 'Project version'], names = {} }) {
  const rows = RELEASES.filter((r) => r.version >= from).reverse();
  return `<div class="table-wrap"><table class="spec"><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><th>${esc(names[r.name] || r.name)}</th><td>${r.version}</td></tr>`).join('')}</tbody></table></div>`;
}

function render(p, l) {
  const ui = { ...EN_UI, ...(l ? l.ui : {}), ...(p.pill ? { pillOlder: p.pill } : {}) };
  const slug = locSlug(l, p.slug);
  const home = l ? `/${l.path}/` : '/';
  const faq = p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n');
  const steps = p.steps.map((s) => `<li>${esc(s)}</li>`).join('');
  const related = (l
    ? [...Object.entries(l.pages).filter(([s]) => s !== p.slug).map(([s, o]) => [`/${locSlug(l, s)}/`, o.h1.replace(/"/g, '')]), ['/', ui.moreEnglish], ['/ableton-12-to-11/', 'Ableton Live 12 → 11']]
    : []).map(([href, t]) => `<a href="${href}">${esc(t)}</a>`).join('');
  // English pages: version pages and guides in groups; the other tools are in the strip, the home block and the footer.
  const relatedHtml = l ? `<section><h2>${escText(ui.otherPages)}</h2><div class="linkgrid">${related}</div></section>`
    : NAV.slice(0, 2).map(([h, links]) => `<section><h2>${esc(h)}</h2><div class="linkgrid">${[...(p.slug && h === 'Premiere versions' ? [['', 'Premiere Pro downgrader: any version, back to CS4']] : []), ...links].filter(([x]) => x !== p.slug || !p.slug).map(([x]) => { const o = pages.find((q) => q.slug === x); return `<a href="${x ? `/${x}/` : '/'}">${esc(x ? o.h1.replace(/"/g, '') : 'Premiere Pro downgrader: any version, back to CS4')}</a>`; }).join('')}</div></section>`).join('\n  ');
  // Home page only: every tool with one line on what it does. The "More tools" menu item points here.
  const toolBlock = p.slug || l ? '' : `<section id="more-tools"><h2>More free tools</h2><ul class="toolcards">${[['prproj-to-xml', 'PRPROJ to XML', "get Premiere's own project XML out of a .prproj file."], ...TOOLS.map((t) => [t.slug, t.name, t.about]), ['ableton-12-to-11', 'Ableton Live 12 to 11', 'see what is inside a Live set, and convert a Live 12 set so Live 11 can open it.']].map(([x, n, d]) => `<li><a href="/${x}/">${esc(n)}</a><span>${esc(d[0].toUpperCase() + d.slice(1))}</span></li>`).join('')}</ul></section>`;
  let compare = '';
  if (p.compare) {
    const [head, ...rows] = p.compare;
    compare = `<section><h2>${escText(ui.comparison)}</h2><div class="table-wrap"><table class="spec compare"><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td data-label="${esc(head[i])}">${esc(c)}</td>` : `<th>${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  }
  const body = (p.body || []).map((s) => `<section><h2>${esc(s.h2)}</h2>${(s.p || []).map((t) => `<p>${rich(t)}</p>`).join('')}${s.list ? `<ul>${s.list.map((t) => `<li>${rich(t)}</li>`).join('')}</ul>` : ''}${s.releasesTable ? releasesTable(s.releasesTable) : ''}</section>`).join('\n  ');
  const jsonld = JSON.stringify([
    { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'OpenOlder Premiere Pro Project Downgrader', applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any (web browser)', url: url(slug), description: p.description, ...(l ? { inLanguage: l.lang } : {}), offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@id': `${SITE}/#org` } },
    ...(p.slug || l ? [] : [
      { '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE}/#org`, name: 'OpenOlder', url: `${SITE}/`, logo: `${SITE}/favicon.svg`, email: 'hello@openolder.com' },
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'OpenOlder', url: `${SITE}/`, publisher: { '@id': `${SITE}/#org` } },
    ]),
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'HowTo', name: p.h1, step: p.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s })) },
  ]).replace(/</g, '\\u003c');
  // Demo video (English pages only). VIDEO_EMBED false: a link that opens the video on YouTube in a new tab.
  // VIDEO_EMBED true: a play button that loads the YouTube player inside the page when clicked (src/app.js).
  // It is false since 2026-12-12: on the live site the embedded player showed "Video unavailable" in the cloud
  // browser used for checking. Set it to true only after the player has been seen working on openolder.com in an ordinary browser.
  const vInner = p.video ? `<span class="video-icon" aria-hidden="true">▶</span><span>${esc(p.video.label)}</span>` : '';
  const video = !p.video || l ? '' : VIDEO_EMBED
    ? `<section><h2>${esc(p.video.h2)}</h2><div class="video"><button type="button" class="video-play" data-yt="${esc(p.video.id)}" data-title="${esc(p.video.title)}">${vInner}</button></div><p class="small muted">Playing the video loads it from YouTube. <a href="https://youtu.be/${esc(p.video.id)}" rel="noopener">Watch it on YouTube instead</a></p></section>`
    : `<section><h2>${esc(p.video.h2)}</h2><div class="video"><a class="video-play" data-ytlink href="https://youtu.be/${esc(p.video.id)}" target="_blank" rel="noopener" title="${esc(p.video.title)}">${vInner}</a></div><p class="small muted">The video opens on YouTube in a new tab.</p></section>`;
  const alts = alternates(p.slug);
  const altLinks = alts.map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${u}">`).join('');
  const cur = l ? l.hreflang : 'en';
  const langs = alts.length ? `<nav class="langs" aria-label="${esc(ui.language)}">${[['en', 'English', `/${p.slug ? p.slug + '/' : ''}`], ...langsFor(p.slug).map((o) => [o.hreflang, o.name, `/${locSlug(o, p.slug)}/`])]
    .map(([h, n, href]) => (h === cur ? `<span aria-current="page" lang="${h}">${esc(n)}</span>` : `<a href="${href}" hreflang="${h}" lang="${h}">${esc(n)}</a>`)).join('')}</nav>` : '';
  return tpl
    .replace('<!--ROBOTS-->', ROBOTS + og(esc(fitTitle(p.title)), esc(p.description), url(slug)))
    .replace('{{lang}}', l ? l.lang : 'en')
    .replace('{{alternates}}', altLinks)
    .replace('{{langs}}', langs)
    .replaceAll('{{home}}', home)
    .replace(/\{\{t\.(\w+)\}\}/g, (_, k) => (k === 'dropAria' ? esc(ui[k]) : escText(ui[k]).replace('{n}', CONVERSIONS_SHOWN.toLocaleString(l ? l.lang : 'en'))))
    .replaceAll('{{title}}', esc(fitTitle(p.title)))
    .replace('{{body}}', body + (p.sources && !l ? `\n  <section><h2>${esc(p.sourcesTitle || 'Sources')}</h2><ul>${p.sources.map(([claim, label, url]) => `<li>${esc(claim)}: <a href="${esc(url)}" rel="noopener">${esc(label)}</a></li>`).join('')}</ul></section>` : ''))
    .replace('{{video}}', video)
    .replaceAll('{{description}}', esc(p.description))
    .replace('{{canonical}}', url(slug))
    .replace('{{jsonld}}', jsonld)
    .replace('{{h1}}', esc(p.h1))
    .replace('{{subtitle}}', esc(p.subtitle))
    .replace('{{lead}}', esc(p.lead))
    .replace('{{steps}}', steps)
    .replace('{{compare}}', compare)
    .replace('{{faq}}', faq)
    .replace('{{related}}', relatedHtml)
    .replace('{{toolblock}}', toolBlock)
    .replace('{{crumbs}}', p.slug && !l ? crumbs(p.slug) : '')
    .replace('</head>', p.slug && !l ? `${crumbsLd(p.slug)}\n</head>` : '</head>')
    .replace('{{facts}}', p.facts && !l ? `<section class="facts"><h2>At a glance</h2><dl>${p.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>` : '')
    .replace('{{footernav}}', l ? `<div class="footer-links"><a href="/about/">${esc(ui.about)}</a><a href="/licenses/">${esc(ui.oss)}</a></div>` : footerNav(true))
    .replace('{{moretools}}', l ? '' : `<p class="moretools">More free tools: ${[...TOOLS.map((t) => [`/${t.slug}/`, t.name]), ['/ableton-12-to-11/', 'Ableton Live 12 to 11']].map(([href, t]) => `<a href="${href}">${esc(t)}</a>`).join(' · ')}</p>`)
    .replace('{{config}}', JSON.stringify({ defaultTarget: p.defaultTarget, ...(p.xmlExtract ? { xmlExtract: true } : {}), ...(TIP_URL ? { tipUrl: TIP_URL } : {}) }))
    .replace('{{i18nscript}}', l ? `<script>window.OPENOLDER_I18N = ${JSON.stringify(l.app).replace(/</g, '\\u003c')};</script>` : '');
}

const translated = [];
for (const p of pages) {
  fs.mkdirSync(path.join(dist, p.slug), { recursive: true });
  fs.writeFileSync(path.join(dist, p.slug, 'index.html'), render(p, null));
  for (const l of langsFor(p.slug)) {
    const s = locSlug(l, p.slug);
    // translated fields over the English page (keeps defaultTarget etc.)
    fs.mkdirSync(path.join(dist, s), { recursive: true });
    fs.writeFileSync(path.join(dist, s, 'index.html'), render({ ...p, ...l.pages[p.slug] }, l));
    translated.push({ slug: s, en: p.slug, updated: l.pages[p.slug].updated });
  }
}

// hand-written pages: add robots, canonical and share-preview tags
const STATIC = ['licenses', 'ableton-12-to-11', 'about', 'changelog', ...TOOLS.map((t) => t.slug)];
for (const slug of STATIC) {
  const p = path.join(dist, slug, 'index.html');
  let html = fs.readFileSync(p, 'utf8');
  if (!OLD_FOOTER.test(html)) throw new Error(`footer links not found: ${slug}`);
  html = html.replace(OLD_FOOTER, () => footerNav(false)).replace('<h1', () => `${crumbs(slug)}<h1`).replace('</head>', () => `${crumbsLd(slug)}</head>`);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || 'OpenOlder';
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const head = `${ROBOTS}<link rel="canonical" href="${url(slug)}">${og(title, desc, url(slug))}`;
  fs.writeFileSync(p, html.replace('<!--ROBOTS-->', head));
}

const slugs = [...pages.map((p) => p.slug), ...TOOLS.map((t) => t.slug), 'ableton-12-to-11', 'about', 'changelog'];
const updated = Object.fromEntries([...pages.map((p) => [p.slug, p.updated]), ...translated.map((t) => [t.slug, t.updated]), ...TOOLS.map((t) => [t.slug, t.updated]), ...Object.entries(STATIC_UPDATED)]);
const xalt = (slug) => alternates(slug).map(([h, u]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${u}"/>`).join('');
const smEntries = [...slugs.map((s) => [s, s]), ...translated.map((t) => [t.slug, t.en])];
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${smEntries.map(([s, en]) => `  <url><loc>${url(s)}</loc><lastmod>${updated[s] || CONTENT_UPDATED}</lastmod>${pages.some((p) => p.slug === en) ? xalt(en) : ''}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(dist, 'llms.txt'), `# OpenOlder\n\n> Free browser tools that let older software open newer project files. Files are processed in the browser and never uploaded.\n\n## Premiere Pro\n${pages.map((p) => `- [${p.h1.replace(/"/g, '')}](${url(p.slug)}): ${p.description}`).join('\n')}\n\n## More video project tools\n${TOOLS.map((t) => `- [${t.name}](${url(t.slug)}): ${t.about}`).join('\n')}\n\n## Ableton Live\n- [Ableton Live 12 to 11](${url('ableton-12-to-11')}): inspect a Live set and convert a Live 12 set for Live 11.\n\n## About\n- [About OpenOlder](${url('about')}): who makes it, how it works, contact\n`);
// dist/404.html comes from src/404.html (a real "page not found" page, copied with the rest of src above).
console.log(`Built ${pages.length + translated.length + STATIC.length} pages into dist/ for ${SITE}${NOINDEX ? ' (noindex preview)' : ''}`);
