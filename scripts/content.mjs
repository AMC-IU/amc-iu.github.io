// Loads /content and checks it, with messages written for people who don't code.
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { graphics } from "../src/graphics.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const FILES = ["settings", "application", "results", "program", "tracks", "team", "past-boards", "testimonials", "story"];

export async function loadContent(dir = path.join(ROOT, "content")) {
  const content = {};
  for (const name of FILES) {
    let text;
    try { text = await readFile(path.join(dir, name + ".json"), "utf8"); }
    catch { throw new Error(`content/${name}.json is missing. Restore it from the GitHub history.`); }
    try { content[name] = JSON.parse(text); }
    catch (e) {
      throw new Error(`content/${name}.json has a typing mistake, usually a missing comma or quotation mark.\n    ${e.message}`);
    }
  }
  return content;
}

const isDate = (s) => /^\d{4}-\d\d-\d\d$/.test(s ?? "") && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
const isUrl = (s) => { try { return new URL(s).protocol === "https:"; } catch { return false; } };

// Returns { errors, notes }. Errors stop the build. Notes are only advice.
export async function checkContent(c, root = ROOT) {
  const errors = [], notes = [];
  const bad = (file, msg) => errors.push(`content/${file}.json: ${msg}`);
  const need = (file, obj, keys, where = "") => {
    for (const k of keys) {
      const v = obj?.[k];
      if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) bad(file, `${where}"${k}" is empty.`);
    }
  };

  need("settings", c.settings, ["name", "shortName", "school", "url", "email", "address", "intro", "searchDescription"]);
  if (!isUrl(c.settings.url) || c.settings.url?.endsWith("/")) bad("settings", `"url" must start with https:// and have no slash at the end.`);

  const a = c.application;
  need("application", a, ["cohort", "opens", "closes", "formUrl", "text"]);
  for (const k of ["opens", "closes"]) if (!isDate(a[k])) bad("application", `"${k}" must be a real date written like 2027-01-25. It is "${a[k]}".`);
  if (isDate(a.opens) && isDate(a.closes) && a.opens >= a.closes) bad("application", `the closing date (${a.closes}) must be after the opening date (${a.opens}).`);
  if (!isUrl(a.formUrl)) bad("application", `"formUrl" must be a full link starting with https://.`);

  need("results", c.results, ["heading", "source", "items"]);
  for (const r of c.results.items ?? []) {
    if (!["percent", "count"].includes(r.kind)) bad("results", `"${r.label}" needs a kind of "percent" or "count".`);
    if (!Number.isInteger(r.value) || r.value < 0) bad("results", `the value for "${r.label}" must be a whole number.`);
    else if (r.kind === "percent" && r.value > 100) bad("results", `"${r.label}" is ${r.value}%, which is over 100.`);
  }

  need("program", c.program, ["heading", "phases", "pillarsHeading", "pillars"]);
  for (const p of c.program.phases ?? []) need("program", p, ["title", "when", "text"], `phase "${p.title}": `);
  need("tracks", c.tracks, ["heading", "tracks"]);
  for (const t of c.tracks.tracks ?? []) {
    need("tracks", t, ["title", "text"], `track "${t.title}": `);
    if (!(t.graphic in graphics)) bad("tracks", `"${t.title}" uses the drawing "${t.graphic}". Choose one of: ${Object.keys(graphics).join(", ")}.`);
  }
  for (const q of c.testimonials.quotes ?? []) need("testimonials", q, ["text", "from"], "a quote: ");
  need("story", c.story, ["heading", "paragraphs", "founders"]);

  const noLink = [];
  const person = (file, p, current) => {
    if (!p.name?.trim()) return bad(file, "someone on the list has no name.");
    if (p.linkedin && !/^https:\/\/(www\.)?linkedin\.com\/in\/[^\s/]+\/?$/.test(p.linkedin))
      bad(file, `${p.name}'s LinkedIn link should look like https://www.linkedin.com/in/their-name/ or be left blank.`);
    if (p.phone && p.phone.replace(/\D/g, "").length < 10) bad(file, `${p.name}'s phone number is missing digits. Write it like (812) 555-0100, or leave it blank.`);
    if (!p.linkedin && current && p.name !== "To be announced") noLink.push(p.name);
  };
  need("team", c.team, ["year", "presidents", "groups"]);
  for (const p of c.team.presidents ?? []) {
    person("team", p, true);
    if (p.photo) {
      const info = await stat(path.join(root, "public", p.photo)).catch(() => null);
      if (!/\.(jpe?g|png|webp|avif)$/i.test(p.photo)) bad("team", `${p.name}'s photo must be a JPG, PNG or WebP. iPhone photos (HEIC) need converting first.`);
      else if (!info) bad("team", `${p.name}'s photo was not found at public${p.photo}.`);
      else if (info.size > 600_000) notes.push(`${p.name}'s photo is ${Math.round(info.size / 1024)} KB. Resize it to about 800 by 800 pixels so the page stays fast.`);
    }
  }
  for (const g of c.team.groups ?? []) { need("team", g, ["title"], "a group: "); for (const p of g.members ?? []) person("team", p, true); }
  for (const b of c["past-boards"].boards ?? []) for (const g of b.groups ?? []) for (const p of g.members ?? []) person("past-boards", p, false);
  for (const p of c.story.founders ?? []) person("story", p, false);
  if (noLink.length) notes.push(`No LinkedIn link for: ${noLink.join(", ")}. Their names show without a link.`);
  return { errors, notes };
}

export async function report(c) {
  const { errors, notes } = await checkContent(c);
  for (const n of notes) console.log("Note: " + n);
  if (errors.length) {
    console.error(`\n${errors.length} thing${errors.length > 1 ? "s" : ""} to fix before the site can update:\n`);
    for (const e of errors) console.error("  - " + e);
    console.error("");
  }
  return errors.length === 0;
}
