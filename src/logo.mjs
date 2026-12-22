// The Veliven Studio mark, redrawn as vectors from the original picture. Everything sits on a 60-degree grid,
// so the points are computed instead of traced.
import { readFileSync } from "node:fs";
const word = JSON.parse(readFileSync(new URL("./wordmark.json", import.meta.url), "utf8"));

const S = 1 / Math.sqrt(3); // horizontal step per unit down
const W = 1108, BAR = 136, NOTCH = 391;
const H = W / 2 / S;
const left = (y) => y * S; // outer left edge
const inner = (y) => 232 + (y - BAR) * S; // inner left edge
const slim = (y) => 316 + (y - BAR) * S; // left edge of the small V
const pt = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const poly = (...p) => `M${p.map((q) => pt(...q)).join("L")}Z`;
const meet = (W - NOTCH - 316 + BAR * S) / (2 * S); // where the two arms of the small V overlap

export const PIECES = {
  ink: poly([0, 0], [NOTCH, 0], [NOTCH + BAR * S, BAR], [232, BAR], [inner(403), 403], [left(533), 533])
    + poly([inner(475), 475], [left(605), 605], [W / 2, H], [inner(826), 826]),
  shade: poly([316, BAR], [NOTCH + BAR * S, BAR], [W / 2, (W / 2 - NOTCH) / S], [slim(meet), meet]),
  dusk: poly([W - NOTCH, 0], [W, 0], [W - 232, BAR], [W - 316, BAR], [W / 2, BAR + (W / 2 - 316) / S], [slim(meet), meet]),
  sage: poly([W, 0], [W - 232, BAR], [W / 2, BAR + (W / 2 - 232) / S], [inner(826), 826]),
};
export const LIGHT = { ink: "#243247", shade: "#535F8C", dusk: "#707CAD", sage: "#92BBB7" };
export const DARK = { ink: "#E4E9F1", shade: "#7480B0", dusk: "#939FCE", sage: "#8FBDB8" };

// Drawn from back to front. The two back pieces get a hairline stroke, so no light seam shows where pieces touch.
const ORDER = ["shade", "sage", "ink", "dusk"], BACK = new Set(["shade", "sage"]);
const paths = (c) => ORDER.map((k) => `<path fill="${c[k]}"${BACK.has(k) ? ` stroke="${c[k]}" stroke-width="3" stroke-linejoin="round"` : ""} d="${PIECES[k]}"/>`).join("");
/** Mark whose colours follow the page (CSS variables --m-ink etc.). */
export const markInline = (cls = "") => `<svg class="mark ${cls}" viewBox="0 0 ${W} ${H.toFixed(0)}" aria-hidden="true">${ORDER.map((k) => `<path class="m-${k}" d="${PIECES[k]}"/>`).join("")}</svg>`;
export const markSvg = (c = LIGHT, dark = null) => {
  const css = dark ? `<style>@media (prefers-color-scheme:dark){${ORDER.map((k) => `[fill="${c[k]}"]{fill:${dark[k]};${BACK.has(k) ? `stroke:${dark[k]}` : ""}}`).join("")}}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H.toFixed(0)}">${css}${paths(c)}</svg>`;
};
/** Square icon with a background, for app icons and Play. */
export const iconSvg = (bg = "#F5F7FA", c = LIGHT, scale = 0.6) => {
  const s = (1024 * scale) / W;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="${bg}"/><g transform="translate(${512 - (W * s) / 2} ${512 - (H * s) / 2 + 22}) scale(${s})">${paths(c)}</g></svg>`;
};
/** Stacked logo, as in the original picture. */
export const stackedSvg = (c = LIGHT) => {
  const k = 1408 / word.veliven.w, w = 1408, sx = (w - word.studio.w * k) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 1500"><g transform="translate(${(w - W) / 2} 0)">${paths(c)}</g><g fill="${c.ink}"><path transform="translate(0 1310) scale(${k})" d="${word.veliven.d}"/><path transform="translate(${sx} 1480) scale(${k})" d="${word.studio.d}"/></g></svg>`;
};
/** One-line wordmark for the header. */
export const wordInline = () => `<svg class="word" viewBox="0 -74 ${word.veliven.w} 144" aria-hidden="true"><path d="${word.veliven.d}"/><path transform="translate(1 66)" d="${word.studio.d}"/></svg>`;
