# Online Toolbox

101 free browser-based tools (Next.js, Tailwind) at https://onlinetoolbox.in. All six phases are built: converters, calculators, text, image, dev and media tools. The site is an installable PWA that works offline after the first visit.

## Run locally
    npm install
    npm run dev        # http://localhost:3000 (the service worker is off in dev)
    npm run build      # static export into ./out

## Deploy to GitHub Pages with the custom domain
1. Push this folder to the `main` branch of your GitHub repository.
2. Repo Settings > Pages > Source: **GitHub Actions**.
3. At your domain registrar add these DNS records for `onlinetoolbox.in`:
   - A records for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - AAAA records for `@`: 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153
   - CNAME record for `www`: `<your-github-username>.github.io`
4. Settings > Pages > Custom domain: enter `onlinetoolbox.in`, Save, wait for the DNS check, then tick **Enforce HTTPS**.
5. Each push to `main` rebuilds and publishes the site (.github/workflows/deploy.yml).

The workflow detects the right base path by itself: the site is built for the root while `onlinetoolbox.in` is saved under Settings > Pages > Custom domain, and for `https://<user>.github.io/<repo>/` otherwise. After you add or remove the custom domain, run the workflow again.

## Showing ads (Google AdSense)
After AdSense approves the site, open `lib/site.ts`, set `ADSENSE_CLIENT` to your publisher ID (`ca-pub-...`) and the two numbers in `AD_SLOTS` to your ad unit IDs, then push. The ad code, the `ads.txt` file, the verification tag and the privacy page text all switch on from that one value. Leave `ADSENSE_CLIENT` empty to show no ads.

## Structure
- lib/toolsConfig.ts: registry of every tool (search, routing, sitemap and offline caching read from it)
- lib/site.ts: site URL, name and contact email (used by the privacy page)
- components/tools/index.tsx: maps each tool id to its component
- public/sw.js: service worker (offline support); app/manifest.ts: install manifest
- app/privacy: privacy policy page
- lib/*.ts: plain TypeScript logic with no React

## Dependencies beyond Next.js
chart.js (Chart Maker), tesseract.js (OCR), qrcode and jsqr (QR tools). Everything else is written in-house.

## Licence

All rights reserved. See the [LICENSE](LICENSE) file. Copying this code or content to build another website is not permitted without written permission.
