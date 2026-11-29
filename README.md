# Online Toolbox

99 free browser-based tools (Next.js, Tailwind). All six phases are built: converters, calculators, text, image, dev and media tools.

## Run locally
    npm install
    npm run dev        # http://localhost:3000
    npm run build      # static export into ./out

## Deploy to GitHub Pages
1. Create a public GitHub repo and push this folder to its `main` branch.
2. Repo Settings > Pages > Source: **GitHub Actions**.
3. Each push to `main` runs .github/workflows/deploy.yml and publishes the site
   at https://<user>.github.io/<repo>/ (BASE_PATH is set automatically).

## Structure
- lib/toolsConfig.ts: registry of all 99 tools (search, routing and metadata read from it)
- components/tools/index.tsx: maps each tool id to its component
- components/TextTool.tsx, CalcTool.tsx, GenTool.tsx: shared workspaces
- lib/*.ts: plain TypeScript logic (conversion, formatting, parsing) with no React

## Dependencies beyond Next.js
chart.js (Chart Maker), tesseract.js (OCR), qrcode and jsqr (QR tools). Everything else is written in-house.
