// Builds the Veliven Studio website into the repository root (GitHub Pages serves branch main, folder /).
// Run: node src/build.mjs. Texts are in src/texts.mjs.
import { mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { DARK, LIGHT, iconSvg, markInline, markSvg, stackedSvg, wordInline } from "./logo.mjs";
import { APP_EMAIL, EMAIL, T } from "./texts.mjs";

const SITE = "https://veliven.eu/"; // another address: change this; CNAME follows
const APP = "https://panisto.app/";
const UPDATED = "2026-12-22"; // sitemap lastmod: change when the texts change
// Same details as BUSINESS in lib/legal.ts of the Panisto app. Only what the law asks for; never the D-U-N-S number.
const BIZ = { name: "Veliven Studio", street: "Goudenstein 4", postcode: "6714 DB", place: "Ede", kvk: "76281442", vat: "NL003064327B73" };
const OUT = new URL("../", import.meta.url).pathname;
const LANGS = Object.keys(T);
const base = (l) => (l === "en" ? "" : `${l}/`);
const css = readFileSync(new URL("./style.css", import.meta.url));
const V = createHash("sha256").update(css).digest("hex").slice(0, 8); // new address per version, so browsers never show old styles

// ---- structured data: the studio, this site and the app are one connected story for search engines
const ORG = { "@type": "Organization", "@id": `${SITE}#org`, name: BIZ.name, url: SITE, logo: `${SITE}assets/icon-512.png`, email: EMAIL,
  address: { "@type": "PostalAddress", streetAddress: BIZ.street, postalCode: BIZ.postcode, addressLocality: BIZ.place, addressCountry: "NL" },
  identifier: { "@type": "PropertyValue", propertyID: "KvK", value: BIZ.kvk }, vatID: BIZ.vat, brand: { "@type": "Brand", name: "Panisto", url: APP } };
const appLd = (l) => ({ "@type": "MobileApplication", "@id": `${APP}#app`, name: "Panisto", url: APP + base(l), applicationCategory: "LifestyleApplication", operatingSystem: "Android, Web",
  description: T[l].app.desc, image: `${APP}assets/icon-512.png`, inLanguage: ["en", "nl", "de", "es", "fr"], creator: { "@id": `${SITE}#org` }, publisher: { "@id": `${SITE}#org` },
  screenshot: T[l].app.rows.map(([s]) => `${SITE}assets/panisto-${s}-${l}.webp`) });
const graph = (l, sub, title, desc, about, extra = []) => ({ "@context": "https://schema.org", "@graph": [ORG,
  { "@type": "WebSite", "@id": `${SITE}#website`, name: BIZ.name, url: SITE, inLanguage: LANGS, publisher: { "@id": `${SITE}#org` } },
  { "@type": "WebPage", "@id": `${SITE}${base(l)}${sub}#page`, url: SITE + base(l) + sub, name: title, description: desc, inLanguage: l, isPartOf: { "@id": `${SITE}#website` }, about: { "@id": about } }, ...extra] });

const attr = (s) => s.replace(/&(?!\w+;)/g, "&amp;").replace(/"/g, "&quot;");

/** One page. `r` is the path back to the site root. `noindex` is for the 404 page. */
function page(l, sub, { title, desc, body, ld, og = "og", ogAlt, r = "../".repeat((base(l) + sub).split("/").length - 1), noindex = false }) {
  const t = T[l], [o, oName] = t.other, url = (x) => SITE + base(x) + sub, home = `${r}${base(l)}` || "./", isHome = !sub && !noindex;
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${attr(title)}</title>
<meta name="description" content="${attr(desc)}">
${noindex ? `<meta name="robots" content="noindex">` : `<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${url(l)}">
${LANGS.map((x) => `<link rel="alternate" hreflang="${x}" href="${url(x)}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${url("en")}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(desc)}">
<meta property="og:url" content="${url(l)}">
<meta property="og:image" content="${SITE}assets/${og}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${attr(ogAlt || t.ogAlt)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BIZ.name}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:locale:alternate" content="${T[o].locale}">
<meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#F5F7FA" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#161D29" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${r}favicon.ico" sizes="48x48">
<link rel="icon" href="${r}assets/mark.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${r}assets/icon-180.png">
<link rel="preload" href="${r}assets/montserrat.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r}assets/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/style.css?v=${V}">${ld ? `\n<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><div class="wrap">
  <a class="brand" href="${home}" aria-label="${BIZ.name}">${markInline()}${wordInline()}</a>
  <nav aria-label="${t.navLabel}"><a href="${r}${base(l)}panisto/"${sub === "panisto/" ? ' aria-current="page"' : ""}>Panisto</a><a class="wide" href="${isHome ? "" : home}#contact">${t.contact}</a><a class="lang" href="${r}${base(o)}${sub}" lang="${o}" hreflang="${o}" aria-label="${oName}"><span class="full">${oName}</span><span class="short">${o.toUpperCase()}</span></a></nav>
</div></header>
<main id="main">
${body}
</main>
<footer><div class="wrap">
  <div class="foot-brand"><a class="brand" href="${home}" aria-label="${BIZ.name}">${markInline()}${wordInline()}</a><p>© 2026 ${BIZ.name}<br>KvK ${BIZ.kvk}</p></div>
  <nav aria-label="Panisto"><h2>Panisto</h2><a href="${r}${base(l)}panisto/">${t.more}</a><a href="${APP}${base(l)}">panisto.app</a><a href="${APP}app/">${t.open}</a></nav>
  <nav aria-label="${t.company}"><h2>${t.company}</h2><a href="${isHome ? "" : home}#contact">${t.contact}</a><a href="${r}${base(l)}privacy/">${t.privacy}</a><a href="${r}${base(o)}${sub}" lang="${o}" hreflang="${o}">${oName}</a></nav>
</div></footer>
</body>
</html>
`.replace(/href=""/g, 'href="./"');
}

const phone = (r, s, l, alt, lazy = true) => `<figure class="phone"><img src="${r}assets/panisto-${s}-${l}-720.webp" srcset="${r}assets/panisto-${s}-${l}-720.webp 720w, ${r}assets/panisto-${s}-${l}.webp 1440w" sizes="(max-width: 48rem) 14rem, 17rem" alt="${attr(alt)}" width="1440" height="3120"${lazy ? ' loading="lazy" decoding="async"' : ""}></figure>`;
const appName = (r, tag, text = "Panisto") => `<div class="app-name"><img src="${r}assets/panisto.svg" alt="" width="64" height="64"><${tag}>${text}</${tag}></div>`;

const homeBody = (l, r) => { const t = T[l], alt = Object.fromEntries(t.app.rows.map(([s, , , a]) => [s, a])); return `<section class="hero"><div class="wrap">
  <div><h1>${t.h1}</h1><p class="lead">${t.lead}</p>
  <div class="ctas"><a class="btn" href="panisto/">${t.see}</a><a class="plain" href="#contact">${t.contactUs}</a></div></div>
  ${markInline("big")}
</div></section>
<section class="app"><div class="wrap">
  <div class="app-copy">
    ${appName(r, "h2")}
    <p class="big">${t.appBig}</p>
    <p class="txt">${t.appTxt}</p>
    <div class="ctas"><a class="btn" href="panisto/">${t.more}</a><a class="plain" href="${APP}${base(l)}">${t.visit}</a></div>
    <p class="status">${t.status}</p>
  </div>
  <div class="phones">${phone(r, "recipe", l, alt.recipe)}${phone(r, "list", l, alt.list)}</div>
</div></section>
<section class="ways"><div class="wrap">
  <h2>${t.waysH}</h2>
  <ul>${t.ways.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("")}</ul>
</div></section>
<section class="company" id="contact"><div class="wrap">
  <div><h2>${t.contact}</h2>
    <h3>${t.coStudio}</h3><a class="mail" href="mailto:${EMAIL}">${EMAIL}</a>
    <h3>${t.coApp}</h3><a class="mail" href="mailto:${APP_EMAIL}">${APP_EMAIL}</a></div>
  <dl><div><dt>${t.dl[0]}</dt><dd>${BIZ.name}</dd></div><div><dt>${t.dl[1]}</dt><dd>${BIZ.street}<br>${BIZ.postcode} ${BIZ.place}<br>${t.country}</dd></div><div><dt>${t.dl[2]}</dt><dd>${BIZ.kvk}</dd></div><div><dt>${t.dl[3]}</dt><dd>${BIZ.vat}</dd></div></dl>
</div></section>`; };

const appBody = (l, r) => { const t = T[l], a = t.app, home = `${r}${base(l)}`; return `<section class="app app-hero"><div class="wrap">
  <div class="app-copy">
    ${appName(r, "p")}
    <h1>${a.h1}</h1>
    <p class="txt">${a.lead}</p>
    <div class="ctas"><a class="btn" href="${APP}${base(l)}">${t.visit}</a><a class="plain" href="${APP}app/">${t.open}</a></div>
    <p class="status">${t.status}</p>
  </div>
  <div class="phones">${phone(r, "plan", l, a.rows[1][3], false)}${phone(r, "list", l, a.rows[2][3], false)}</div>
</div></section>
<section class="rows"><div class="wrap"><h2>${a.rowsH}</h2>
<div class="panels">
${a.rows.map(([s, h, p, alt, more]) => `<div class="panel"><div class="copy"><h3>${h}</h3><p>${p}</p>${more ? `<a href="${APP}${base(l)}${more[0]}">${more[1]}</a>` : ""}</div><div class="cut">${phone(r, s, l, alt)}</div></div>`).join("\n")}
</div></div></section>
<section class="safe"><div class="wrap"><div><h2>${a.safeH}</h2><p>${a.safe}</p><a href="${APP}${base(l)}${a.safeLink[0]}">${a.safeLink[1]}</a></div><div class="cut">${phone(r, "allergy", l, a.safeAlt)}</div></div></section>
<section class="facts"><div class="wrap"><h2>${a.factsH}</h2>
  <div><dl>${a.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
  <p class="made">${a.made} <a href="${home}">${BIZ.name}</a>.</p></div>
</div></section>`; };

const write = (f, s) => { mkdirSync(OUT + f.replace(/[^/]*$/, ""), { recursive: true }); writeFileSync(OUT + f, s); };

for (const l of LANGS) {
  const t = T[l], up = l === "en" ? "" : "../", crumb = (name, sub) => ({ "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: BIZ.name, item: SITE + base(l) }, { "@type": "ListItem", position: 2, name, item: SITE + base(l) + sub }] });
  write(`${base(l)}index.html`, page(l, "", { title: t.title, desc: t.desc, body: homeBody(l, up), ld: graph(l, "", t.title, t.desc, `${SITE}#org`, [appLd(l)]) }));
  write(`${base(l)}panisto/index.html`, page(l, "panisto/", { title: t.app.title, desc: t.app.desc, body: appBody(l, `${up}../`), og: `og-panisto-${l}`, ogAlt: t.ogAppAlt,
    ld: graph(l, "panisto/", t.app.title, t.app.desc, `${APP}#app`, [appLd(l), crumb("Panisto", "panisto/")]) }));
  const pt = `${t.privacy} | ${BIZ.name}`;
  write(`${base(l)}privacy/index.html`, page(l, "privacy/", { title: pt, desc: t.privDesc, ld: graph(l, "privacy/", pt, t.privDesc, `${SITE}#org`),
    body: `<div class="wrap"><div class="text"><h1>${t.privacy}</h1><p>${t.updated}</p>${t.priv.map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join("")}</div></div>` }));
}
// The 404 page can be shown at any depth, so its links start at the site's root.
const root = new URL(SITE).pathname, [en, nl] = [T.en.nf, T.nl.nf];
write("404.html", page("en", "", { r: root, noindex: true, title: `${en[0]} | ${BIZ.name}`, desc: en[1],
  body: `<div class="wrap"><div class="text"><h1>${en[0]}</h1><p>${en[1]}</p><p><a href="${root}">${en[2]}</a></p><div lang="nl"><h2>${nl[0]}</h2><p>${nl[1]} <a href="${root}nl/">${nl[2]}</a></p></div></div></div>` }));
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${["", "panisto/", "privacy/"].flatMap((p) => LANGS.map((l) => `  <url><loc>${SITE}${base(l)}${p}</loc><lastmod>${UPDATED}</lastmod>${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${SITE}${base(x)}${p}"/>`).join("")}</url>`)).join("\n")}\n</urlset>\n`);
const host = new URL(SITE).hostname;
if (host.endsWith("github.io")) rmSync(`${OUT}CNAME`, { force: true }); else write("CNAME", `${host}\n`);
copyFileSync(new URL("./style.css", import.meta.url), `${OUT}assets/style.css`);
write("assets/mark.svg", markSvg(LIGHT, DARK)); // browser tab icon, follows dark mode
write("assets/logo.svg", stackedSvg(LIGHT));
write("assets/logo-dark.svg", stackedSvg(DARK));
write("assets/icon.svg", iconSvg());
