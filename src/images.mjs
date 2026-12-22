// Renders the PNGs from the vector logo. Needed only after a logo change. Run: node src/images.mjs (needs Playwright)
import { createRequire } from "node:module";
import { iconSvg, stackedSvg, LIGHT } from "./logo.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = new URL("../assets/", import.meta.url).pathname;
const b = await chromium.launch(), p = await b.newPage();
const shot = async (name, w, h, html) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>*{margin:0}body{background:#F5F7FA}svg{display:block}</style>${html}`); await p.screenshot({ path: out + name }); };
for (const s of [180, 192, 512]) await shot(`icon-${s}.png`, s, s, iconSvg());
await shot("logo.png", 1024, 1024, `<div style="width:560px;margin:214px auto">${stackedSvg(LIGHT)}</div>`);
await shot("og.png", 1200, 630, `<div style="width:380px;margin:113px auto">${stackedSvg(LIGHT)}</div>`);
// Share pictures for the Panisto page: name, one line and two real screens.
const { readFileSync } = await import("node:fs");
const { T } = await import("./texts.mjs");
const css = readFileSync(new URL("style.css", import.meta.url), "utf8"); // same phone frame as on the pages
const data = (f, type) => `data:${type};base64,${readFileSync(out + f).toString("base64")}`;
for (const l of Object.keys(T)) await shot(`og-panisto-${l}.png`, 1200, 630, `<style>@font-face{font-family:M;font-weight:100 900;src:url(${data("montserrat.woff2", "font/woff2")})}
body{background:#0A3D2E;color:#F4EBD6;font-family:M;overflow:hidden}.t{position:absolute;left:72px;top:120px;width:560px}.t img{width:104px;border-radius:26px;box-shadow:0 0 0 2px rgb(244 235 214/.2)}.t b{display:block;font-size:76px;margin:22px 0 14px;letter-spacing:-.02em}.t p{font-size:36px;font-weight:600;line-height:1.25;color:#C9D3C6}
${css.slice(css.indexOf(".phone {"), css.indexOf(".phone img")).trim()} .phone{--w:262px;position:absolute;box-shadow:0 24px 60px -16px rgb(0 0 0/.6)}.phone img{width:100%;display:block;border-radius:calc(var(--w)*.087)}</style>
<div class="t"><img src="${data("panisto.svg", "image/svg+xml")}"><b>Panisto</b><p>${T[l].appBig}</p></div><div class="phone" style="left:640px;top:70px"><img src="${data(`panisto-plan-${l}.webp`, "image/webp")}"></div><div class="phone" style="left:918px;top:150px"><img src="${data(`panisto-list-${l}.webp`, "image/webp")}"></div>`);
await b.close();
