// Builds the Veliven Studio website into the repository root (GitHub Pages serves branch main, folder /).
// Run: node src/build.mjs          Change SITE when the site gets its own domain (this also writes CNAME).
import { mkdirSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { DARK, LIGHT, iconSvg, markInline, markSvg, stackedSvg, wordInline } from "./logo.mjs";

const SITE = "https://henkiedetankie421.github.io/veliven-studio/";
const EMAIL = "support@panisto.app";
// Same details as BUSINESS in lib/legal.ts of the Panisto app. Only what the law asks for; never the D-U-N-S number.
const BIZ = { name: "Veliven Studio", street: "Goudenstein 4", city: "6714 DB Ede", kvk: "76281442" };
const OUT = new URL("../", import.meta.url).pathname;

const T = {
  en: {
    other: ["nl", "Nederlands"], title: "Veliven Studio | Apps for everyday life",
    desc: "Veliven Studio is an independent app studio in Ede, the Netherlands, and the maker of Panisto.",
    skip: "Skip to content", nav: [["app", "Our app"], ["company", "Contact"]],
    h1: "Apps that make everyday life easier.",
    lead: "Veliven Studio is an independent app studio in the Netherlands. We design, build and look after our own apps.",
    see: "See our app", contact: "Contact us",
    appBig: "One place for your household's recipes, meals and groceries.",
    appTxt: "Plan the week's dinners together, share one shopping list that everyone can tick off, and cook with every allergy and diet at the table in mind.",
    visit: "Go to panisto.app", open: "Open in your browser", home: "", status: "Android app in testing, coming to Google Play.",
    alt: ["The Today screen in Panisto, with tonight's dinner", "A shared shopping list in Panisto, sorted by aisle"],
    waysH: "How we work",
    ways: [["Easy to pick up", "We design for busy moments, when you have one hand free and little time to read."],
      ["Careful with your data", "We ask for what an app needs to work, explain in plain words what happens to it, and let you delete it."],
      ["Looked after", "We keep improving what we release, and questions and ideas come straight to the studio."]],
    coH: "Contact", coP: "A question about one of our apps, or about the studio? Send us an email.",
    dl: ["Company", "Address", "Chamber of Commerce (KvK)"], country: "The Netherlands",
    privacy: "Privacy", updated: "Last updated: 22 December 2026",
    priv: [["This website", "This website sets no cookies, has no analytics and loads nothing from other companies' servers. It is hosted on GitHub Pages. GitHub receives your IP address when you open a page and may keep it in its logs for security."],
      ["When you email us", "We use your email address and message only to answer you."],
      ["Our apps", `Panisto has its own <a href="https://panisto.app/privacy/">privacy policy</a>.`],
      ["Who is responsible", `Veliven Studio is responsible for this website. For questions, or to see, correct or delete your data, write to <a href="mailto:${EMAIL}">${EMAIL}</a>. You can also complain to the Dutch data protection authority (Autoriteit Persoonsgegevens).`]],
    nf: ["Page not found", "This page does not exist or has moved.", "Go to the home page"],
  },
  nl: {
    other: ["en", "English"], title: "Veliven Studio | Apps voor het dagelijks leven",
    desc: "Veliven Studio is een onafhankelijke appstudio in Ede en de maker van Panisto.",
    skip: "Naar de inhoud", nav: [["app", "Onze app"], ["company", "Contact"]],
    h1: "Apps die het dagelijks leven makkelijker maken.",
    lead: "Veliven Studio is een onafhankelijke Nederlandse appstudio. We ontwerpen, bouwen en onderhouden onze eigen apps.",
    see: "Bekijk onze app", contact: "Neem contact op",
    appBig: "Eén plek voor de recepten, maaltijden en boodschappen van je huishouden.",
    appTxt: "Plan samen het avondeten voor de week, deel één boodschappenlijst die iedereen kan afvinken en kook met alle allergieën en diëten aan tafel in gedachten.",
    visit: "Naar panisto.app", open: "Open in je browser", home: "nl/", status: "De Android-app wordt getest en komt naar Google Play.",
    alt: ["Het scherm Vandaag in Panisto, met het avondeten van vandaag", "Een gedeelde boodschappenlijst in Panisto, gesorteerd per schap"],
    waysH: "Zo werken we",
    ways: [["Meteen te gebruiken", "We ontwerpen voor drukke momenten, als je één hand vrij hebt en weinig tijd om te lezen."],
      ["Zorgvuldig met je gegevens", "We vragen wat een app nodig heeft om te werken, leggen in gewone taal uit wat ermee gebeurt en laten je alles verwijderen."],
      ["Goed onderhouden", "We blijven verbeteren wat we uitbrengen, en vragen en ideeën komen direct bij de studio terecht."]],
    coH: "Contact", coP: "Een vraag over een van onze apps of over de studio? Stuur ons een e-mail.",
    dl: ["Bedrijf", "Adres", "KvK-nummer"], country: "Nederland",
    privacy: "Privacy", updated: "Laatst bijgewerkt: 22 december 2026",
    priv: [["Deze website", "Deze website plaatst geen cookies, houdt geen statistieken bij en laadt niets van servers van andere bedrijven. De site staat op GitHub Pages. GitHub ontvangt je IP-adres als je een pagina opent en kan het voor de beveiliging in logbestanden bewaren."],
      ["Als je ons mailt", "We gebruiken je e-mailadres en bericht alleen om je te antwoorden."],
      ["Onze apps", `Panisto heeft een eigen <a href="https://panisto.app/nl/privacy/">privacybeleid</a>.`],
      ["Wie is verantwoordelijk", `Veliven Studio is verantwoordelijk voor deze website. Heb je vragen, of wil je je gegevens inzien, verbeteren of verwijderen? Mail naar <a href="mailto:${EMAIL}">${EMAIL}</a>. Je kunt ook een klacht indienen bij de Autoriteit Persoonsgegevens.`]],
    nf: ["Pagina niet gevonden", "Deze pagina bestaat niet of is verplaatst.", "Naar de startpagina"],
  },
};
const base = (l) => (l === "en" ? "" : `${l}/`);

// r = path from this page back to the site root, so the site works on a project address and on its own domain.
function page(l, sub, r, title, desc, body, { index = true, ld = "" } = {}) {
  const t = T[l], [o, oName] = t.other, url = (x) => SITE + base(x) + sub, home = `${r}${base(l)}` || "./";
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${title}</title>
<meta name="description" content="${desc}">
${index ? `<link rel="canonical" href="${url(l)}">
<link rel="alternate" hreflang="en" href="${url("en")}">
<link rel="alternate" hreflang="nl" href="${url("nl")}">
<link rel="alternate" hreflang="x-default" href="${url("en")}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url(l)}">
<meta property="og:image" content="${SITE}assets/og.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BIZ.name}">
<meta name="twitter:card" content="summary_large_image">` : `<meta name="robots" content="noindex">`}
<meta name="theme-color" content="#F5F7FA" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#161D29" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${r}assets/mark.svg" type="image/svg+xml">
<link rel="icon" href="${r}assets/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="${r}assets/icon-180.png">
<link rel="preload" href="${r}assets/montserrat.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/style.css">${ld}
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><div class="wrap">
  <a class="brand" href="${home}" aria-label="${BIZ.name}">${markInline()}${wordInline()}</a>
  <nav>${t.nav.map(([id, n]) => `<a href="${sub || !index ? home : ""}#${id}">${n}</a>`).join("")}</nav>
  <a class="lang" href="${`${r}${base(o)}${sub}` || "./"}" lang="${o}" hreflang="${o}">${oName}</a>
</div></header>
<main id="main">
${body}
</main>
<footer><div class="wrap"><span>© 2026 ${BIZ.name}</span><a href="${sub || !index ? home : ""}#company">${t.coH}</a><a href="${r}${base(l)}privacy/">${t.privacy}</a><a href="https://panisto.app/${t.home}">Panisto</a></div></footer>
</body>
</html>
`;
}

const homeBody = (l, r) => { const t = T[l]; return `<section class="hero"><div class="wrap">
  <div><h1>${t.h1}</h1><p class="lead">${t.lead}</p>
  <div class="ctas"><a class="btn" href="#app">${t.see}</a><a class="plain" href="#company">${t.contact}</a></div></div>
  ${markInline("big")}
</div></section>
<section class="app" id="app"><div class="wrap">
  <div class="app-copy">
    <div class="app-name"><img src="${r}assets/panisto.svg" alt="" width="64" height="64"><h2>Panisto</h2></div>
    <p class="big">${t.appBig}</p>
    <p class="txt">${t.appTxt}</p>
    <div class="ctas"><a class="btn" href="https://panisto.app/${t.home}">${t.visit}</a><a class="plain" href="https://panisto.app/app/">${t.open}</a></div>
    <p class="status">${t.status}</p>
  </div>
  <div class="phones"><img src="${r}assets/panisto-today-${l}.webp" alt="${t.alt[0]}" width="1080" height="2340"><img src="${r}assets/panisto-list-${l}.webp" alt="${t.alt[1]}" width="1080" height="2340"></div>
</div></section>
<section class="ways"><div class="wrap">
  <h2>${t.waysH}</h2>
  <ul>${t.ways.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("")}</ul>
</div></section>
<section class="company" id="company"><div class="wrap">
  <div><h2>${t.coH}</h2><p>${t.coP}</p><a class="mail" href="mailto:${EMAIL}">${EMAIL}</a></div>
  <dl><div><dt>${t.dl[0]}</dt><dd>${BIZ.name}</dd></div><div><dt>${t.dl[1]}</dt><dd>${BIZ.street}<br>${BIZ.city}<br>${t.country}</dd></div><div><dt>${t.dl[2]}</dt><dd>${BIZ.kvk}</dd></div></dl>
</div></section>`; };

const LD = `\n<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: BIZ.name, url: SITE, logo: `${SITE}assets/icon-512.png`, email: EMAIL,
  address: { "@type": "PostalAddress", streetAddress: BIZ.street, postalCode: BIZ.city.slice(0, 7), addressLocality: BIZ.city.slice(8), addressCountry: "NL" },
  identifier: { "@type": "PropertyValue", propertyID: "KvK", value: BIZ.kvk }, brand: { "@type": "Brand", name: "Panisto", url: "https://panisto.app/" } })}</script>`;
const write = (f, s) => { mkdirSync(OUT + f.replace(/[^/]*$/, ""), { recursive: true }); writeFileSync(OUT + f, s); };

for (const l of ["en", "nl"]) {
  const t = T[l], r = l === "en" ? "" : "../";
  write(`${base(l)}index.html`, page(l, "", r, t.title, t.desc, homeBody(l, r), { ld: LD }));
  write(`${base(l)}privacy/index.html`, page(l, "privacy/", `${r}../`, `${t.privacy} | ${BIZ.name}`, t.priv[0][1].split(". ")[0] + ".",
    `<div class="wrap"><div class="text"><h1>${t.privacy}</h1><p>${t.updated}</p>${t.priv.map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join("")}</div></div>`));
}
// The 404 page can be shown at any depth, so its links are absolute from the site's path.
const root = new URL(SITE).pathname, nf = (l) => T[l].nf;
write("404.html", page("en", "", root, `${nf("en")[0]} | ${BIZ.name}`, nf("en")[1],
  `<div class="wrap"><div class="text"><h1>${nf("en")[0]}</h1><p>${nf("en")[1]}</p><p><a href="${root}">${nf("en")[2]}</a></p><div lang="nl"><h2>${nf("nl")[0]}</h2><p>${nf("nl")[1]} <a href="${root}nl/">${nf("nl")[2]}</a></p></div></div></div>`, { index: false }));
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", "nl/", "privacy/", "nl/privacy/"].map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join("\n")}\n</urlset>\n`);
const host = new URL(SITE).hostname;
if (host.endsWith("github.io")) rmSync(`${OUT}CNAME`, { force: true }); else write("CNAME", `${host}\n`);
copyFileSync(new URL("./style.css", import.meta.url), `${OUT}assets/style.css`);
write("assets/mark.svg", markSvg(LIGHT, DARK)); // browser tab icon, follows dark mode
write("assets/logo.svg", stackedSvg(LIGHT));
write("assets/logo-dark.svg", stackedSvg(DARK));
write("assets/icon.svg", iconSvg());
