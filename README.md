# Veliven Studio website

Static site in English (`/`) and Dutch (`/nl/`), served by GitHub Pages from branch `main`, folder `/`.
No cookies, no analytics, no external requests.

- Texts, business details and pages: `src/build.mjs`. Styles: `src/style.css`. Logo: `src/logo.mjs`.
- Build after every change: `node src/build.mjs` (writes the HTML in the root). Do not edit the HTML by hand.
- Logo PNGs: `node src/images.mjs` (only after a logo change, needs Playwright).
- Own domain: change `SITE` in `src/build.mjs`, build, push, and set the DNS records. The build writes `CNAME`.
