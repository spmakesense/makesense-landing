// Builds the calculator for a MoneyFlow FlowPages "code design".
// FlowPages rules: one HTML file, RTL Hebrew, scripts/styles only from a short CDN list (cdn.jsdelivr.net is one),
// no fetch, images only from a short host list, a plain <form> with name/phone/email for leads,
// data-mf-* action buttons, no fixed top menu.
//
// The calculator (same components and engine as the app) is bundled into two committed files,
//   flowpages/public/calculator.js and flowpages/public/calculator.css,
// which jsDelivr serves from this public repository at a pinned commit. The page itself stays small:
// the lead form, the booking calendar slot and two tags pointing at those files.
//
// Usage (after `npm run build`, which produces the compiled Tailwind CSS):
//   node scripts/build-flowpages.mjs                 → bundle + flowpages/dist/page.local.html (relative paths, for testing)
//   node scripts/build-flowpages.mjs --sha=<commit>  → also flowpages/dist/page.html pointing at jsDelivr @<commit>
import { build } from "esbuild";
import { readFileSync, readdirSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const pub = join(root, "flowpages", "public");
const dist = join(root, "flowpages", "dist");
mkdirSync(pub, { recursive: true });
mkdirSync(dist, { recursive: true });
const sha = process.argv.find((a) => a.startsWith("--sha="))?.slice(6);

// 1. Brand images as data URIs inside the bundle (FlowPages blocks other image hosts).
const assetsDir = join(root, "flowpages", "assets");
const dataUri = (file, type) => `data:${type};base64,${readFileSync(join(assetsDir, file)).toString("base64")}`;
const assetsModule = join(dist, "assets.generated.ts");
writeFileSync(
  assetsModule,
  `export const ASSET = ${JSON.stringify({
    portrait: dataUri("advisor-portrait.jpg", "image/jpeg"),
    logoMarkBlue: dataUri("logo-mark-blue.png", "image/png"),
    logoMarkWhite: dataUri("logo-mark-white.png", "image/png"),
    logoFullBlue: dataUri("logo-full-blue.png", "image/png"),
  })};\n`,
);

// 2. JavaScript.
await build({
  entryPoints: [join(root, "src", "flowpages", "entry.tsx")],
  outfile: join(pub, "calculator.js"),
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2020"],
  jsx: "automatic",
  legalComments: "none",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: {
    "@/lib/runtime": join(root, "src", "flowpages", "runtime.ts"),
    "@/lib/assets": assetsModule,
  },
  tsconfig: join(root, "tsconfig.json"),
});

// 3. CSS: the app's compiled Tailwind output without the self-hosted @font-face rules (Rubik comes from
//    Google Fonts), plus the styles of the static consultation section.
const cssDir = join(root, ".next", "static", "css");
if (!existsSync(cssDir)) throw new Error("Run `npm run build` first: the compiled CSS is taken from .next/static/css.");
const css =
  readdirSync(cssDir)
    .filter((f) => f.endsWith(".css"))
    .sort()
    .map((f) => readFileSync(join(cssDir, f), "utf8"))
    .join("\n")
    .replace(/@font-face\{[^}]*\}/g, "") +
  "\n" +
  readFileSync(join(root, "flowpages", "src", "page.css"), "utf8");
writeFileSync(join(pub, "calculator.css"), css);

// 4. The page.
const template = readFileSync(join(root, "flowpages", "src", "page.html"), "utf8");
const page = (base) => template.replaceAll("{{BASE}}", base);
writeFileSync(join(dist, "page.local.html"), page("../public"));
if (sha) {
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error("--sha must be a full 40-character commit id");
  writeFileSync(join(dist, "page.html"), page(`https://cdn.jsdelivr.net/gh/spmakesense/makesense-landing@${sha}/apps/smart-apartment/flowpages/public`));
}
const kb = (f) => (readFileSync(f).length / 1024).toFixed(0);
console.log(`calculator.js ${kb(join(pub, "calculator.js"))} KB · calculator.css ${kb(join(pub, "calculator.css"))} KB · page ${kb(join(dist, "page.local.html"))} KB${sha ? ` · page.html @${sha.slice(0, 7)}` : ""}`);
