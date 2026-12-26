// Preview on your own computer, refreshing as you save. Run with: npm run dev
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { watch } from "node:fs";
import path from "node:path";
import { build } from "./build.mjs";
import { ROOT } from "./content.mjs";

const PORT = Number(process.env.PORT) || 3000, dist = path.join(ROOT, "dist");
const types = { ".html": "text/html; charset=utf-8", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain" };
const open = new Set();

let busy = Promise.resolve();
const rebuild = () => (busy = busy.then(once)); // one at a time, however fast files are saved
async function once() {
  try { await build(); console.log("Updated."); for (const r of open) r.write("data: reload\n\n"); }
  catch (e) { console.error(e.message); }
}
await rebuild();
let timer;
for (const dir of ["content", "src", "public"])
  watch(path.join(ROOT, dir), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(rebuild, 120); });

createServer(async (req, res) => {
  let url, name;
  try { url = new URL(req.url, "http://localhost"); name = decodeURIComponent(url.pathname); }
  catch { res.writeHead(400).end("Bad address"); return; }
  await busy;
  if (url.pathname === "/__reload") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
    open.add(res); req.on("close", () => open.delete(res)); return;
  }
  const file = path.join(dist, name === "/" ? "/index.html" : name);
  if (!file.startsWith(dist + path.sep)) { res.writeHead(403).end(); return; }
  let status = 200, body, ext = path.extname(file);
  try { body = await readFile(file); } catch { status = 404; ext = ".html"; body = await readFile(path.join(dist, "404.html")).catch(() => ""); }
  if (ext === ".html") body = String(body).replace("</body>", `<script>new EventSource("/__reload").onmessage=()=>location.reload()</script></body>`);
  res.writeHead(status, { "Content-Type": types[ext] ?? "application/octet-stream", "Cache-Control": "no-store" }).end(body);
}).listen(PORT, () => console.log(`Preview: http://localhost:${PORT}  (Ctrl+C to stop)`));
