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
await b.close();
