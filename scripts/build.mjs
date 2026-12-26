// Builds the finished site into /dist. Run with: npm run build
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, loadContent, report } from "./content.mjs";
import { todayInBloomington } from "../src/application-status.mjs";

// Until the club's domain is connected, link previews and search engines need the free
// github.io address, which GitHub passes in. After that, the address in settings.json is used.
export function siteUrl(settingsUrl, pagesUrl = process.env.PAGES_URL) {
  return pagesUrl && new URL(pagesUrl).hostname.endsWith(".github.io") ? pagesUrl.replace(/\/$/, "") : settingsUrl;
}

export async function build({ out = path.join(ROOT, "dist"), today = todayInBloomington(), contentDir } = {}) {
  const fresh = "?t=" + Date.now(); // so "npm run dev" picks up template edits
  const { renderPage, renderNotFound } = await import("../src/template.mjs" + fresh);
  const { favicon } = await import("../src/logo.mjs" + fresh);
  const content = await loadContent(contentDir);
  if (!(await report(content))) throw new Error("The content needs fixing. See the list above.");

  content.settings.url = siteUrl(content.settings.url);

  const read = (f) => readFile(path.join(ROOT, "src", f), "utf8");
  // Comments stay in the source files; visitors don't need to download them
  const css = (await read("styles.css")).replace(/\/\*[\s\S]*?\*\/\n?/g, "");
  const code = (await read("application-status.mjs")).replace(/^export /gm, "") + (await read("metal-bull.js")) + (await read("main.js"));
  const js = code.replace(/^\s*\/\/.*\n/gm, "");

  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  await cp(path.join(ROOT, "public"), out, { recursive: true });
  const html = renderPage(content, { today, css, js });
  const url = content.settings.url;
  await Promise.all([
    writeFile(path.join(out, "index.html"), html),
    writeFile(path.join(out, "404.html"), renderNotFound(content, css)),
    writeFile(path.join(out, "favicon.svg"), favicon()),
    writeFile(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${url}/sitemap.xml\n`),
    writeFile(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}/</loc><lastmod>${today}</lastmod></url></urlset>\n`),
  ]);
  return { html, out };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    const { html } = await build();
    console.log(`Built the site into dist/ (page is ${Math.round(html.length / 1024)} KB).`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
