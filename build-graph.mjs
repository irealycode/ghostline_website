// Rebuild the website's sign-in animation from the app: node website/build-graph.mjs
import { build } from "esbuild";
import { copyFile, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const site = import.meta.dirname;
const root = resolve(site, "..");
const assets = join(site, "assets");
const appCss = await readFile(join(root, "src/signin-art.css"), "utf8");

await build({
  stdin: {
    contents: 'export { mountArt } from "../src/signin-art.ts";',
    resolveDir: site,
  },
  outfile: join(assets, "signin-graph.js"),
  bundle: true,
  format: "iife",
  globalName: "GhostlineGraph",
  banner: { js: "// Generated from src/signin-art.ts by website/build-graph.mjs." },
});

await Promise.all([
  writeFile(join(assets, "signin-graph.css"), "/* Generated from src/signin-art.css. The website supplies the surrounding palette. */\n" +
    appCss.slice(appCss.indexOf(".gl-graph"))),
  copyFile(join(root, "node_modules/@fontsource-variable/quicksand/files/quicksand-latin-wght-normal.woff2"), join(assets, "quicksand-latin-wght-normal.woff2")),
  copyFile(join(root, "node_modules/@fontsource-variable/quicksand/LICENSE"), join(assets, "quicksand-LICENSE.txt")),
  copyFile(join(root, "public/saira-500.woff2"), join(assets, "saira-500.woff2")),
  copyFile(join(root, "node_modules/@fontsource/saira/LICENSE"), join(assets, "saira-LICENSE.txt")),
]);
