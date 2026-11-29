const base = process.env.BASE_PATH || "";
module.exports = {
  output: "export",        // build plain HTML/JS/CSS into the "out" folder
  trailingSlash: true,     // makes direct links to /tools/... work on GitHub Pages
  images: { unoptimized: true },
  basePath: base,
  assetPrefix: base,
};
