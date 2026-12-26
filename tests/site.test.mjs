import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { ROOT, FILES, checkContent, loadContent } from "../scripts/content.mjs";
import { build, siteUrl } from "../scripts/build.mjs";
import { esc, renderNotFound, renderPage } from "../src/template.mjs";
import { rollOver } from "../scripts/new-year.mjs";
import { applicationStatus, todayInBloomington } from "../src/application-status.mjs";

const app = { cohortNote: "Cohorts later.", opens: "2027-01-01", closes: "2027-01-25", formUrl: "https://example.com/form" };

test("applications switch on the right days", () => {
  const state = (d) => applicationStatus(app, d).state;
  assert.equal(state("2026-12-31"), "upcoming");
  assert.equal(state("2027-01-01"), "open");
  assert.equal(state("2027-01-25"), "open");
  assert.equal(state("2027-01-26"), "closed");
  assert.equal(applicationStatus(app, "2026-12-31").applyHref, "");
  assert.equal(applicationStatus(app, "2027-01-10").applyHref, app.formUrl);
  for (const day of ["2026-12-31", "2027-01-10", "2027-01-26"]) {
    assert.match(applicationStatus(app, day).headline, /^Club applications/);
    assert.match(applicationStatus(app, day).note, /Cohorts later\.$/);
  }
});

test("the day changes at midnight in Bloomington, not in London", () => {
  assert.equal(todayInBloomington(new Date("2027-01-01T04:59:00Z")), "2026-12-31");
  assert.equal(todayInBloomington(new Date("2027-01-01T05:00:00Z")), "2027-01-01");
});

test("the site uses the free github.io address until the club's domain is connected", async () => {
  const club = "https://www.assetmanagementclubiu.com";
  assert.equal(siteUrl(club, "https://amc-iu.github.io/"), "https://amc-iu.github.io");
  assert.equal(siteUrl(club, "https://amc-iu.github.io/AMC-Website"), "https://amc-iu.github.io/AMC-Website");
  assert.equal(siteUrl(club, club), club);
  assert.equal(siteUrl(club, ""), club);

  const content = await loadContent();
  assert.match(renderNotFound(content, "url(fonts/a)"), /href="\/".*home page/s);
  content.settings.url = "https://amc-iu.github.io/AMC-Website";
  const page = renderNotFound(content, "url(fonts/a)");
  for (const link of ['href="/AMC-Website/"', 'href="/AMC-Website/favicon.svg"', "url(/AMC-Website/fonts/a)"]) assert.ok(page.includes(link), link);
});

test("the current content passes every check", async () => {
  assert.deepEqual((await checkContent(await loadContent())).errors, []);
});

test("common mistakes are caught", async () => {
  const c = structuredClone(await loadContent());
  c.application.closes = "2027-02-30";
  c.results.items[0].value = 140;
  c.tracks.tracks[0].graphic = "rocket";
  c.team.groups[0].members[0].linkedin = "linkedin.com/nick";
  c.team.presidents[0].photo = "/images/team/nobody.jpg";
  const { errors } = await checkContent(c);
  for (const hint of ["real date", "over 100", "rocket", "LinkedIn link", "not found"])
    assert.ok(errors.some((e) => e.includes(hint)), `expected an error about: ${hint}`);
});

test("a missing setting is explained, not a crash", async () => {
  const c = structuredClone(await loadContent());
  delete c.settings.url;
  assert.ok((await checkContent(c)).errors.some((e) => e.includes('"url"')));
});

test("the built page is complete", async () => {
  const out = path.join(await mkdtemp(path.join(os.tmpdir(), "amc-")), "dist");
  const { html } = await build({ out, today: "2026-12-26" });
  const c = await loadContent();
  for (const g of c.team.groups) for (const p of g.members) assert.ok(html.includes(p.name), p.name);
  assert.ok(!/undefined|\[object Object\]|NaN/.test(html), "a value is missing from the page");
  const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `link to missing section #${id}`);
  for (const [, src] of html.matchAll(/(?:<img src|<link [^>]*href)="((?!https?:)[^"]+)"/g)) await stat(path.join(out, src));
  // The hero is pinned while scrolling, so a "#top" link must point at the block around it
  assert.match(html, /class="opening" id="top"/);
  assert.ok(html.length < 150_000, "the page has grown past 150 KB");
  await stat(path.join(out, "404.html"));
});

test("text from the content files cannot inject code", async () => {
  const c = structuredClone(await loadContent());
  c.team.groups[0].members[0].name = `<img src=x onerror="alert(1)">`;
  c.application.text = `'><script>alert(1)</script>`;
  const html = renderPage(c, { today: "2027-01-01", css: "", js: "" });
  assert.ok(!html.includes("<img src=x") && !html.includes("<script>alert"));
});

test("new-year archives the old board and keeps the groups", async () => {
  const c = await loadContent();
  const next = rollOver(c.team, c["past-boards"], "2027-2028");
  assert.equal(next.team.year, "2027–2028");
  assert.equal(next.team.groups.length, c.team.groups.length);
  assert.ok(next.team.groups.every((g) => g.members.length === 0));
  assert.equal(next.past.boards[0].year, c.team.year);
  assert.equal(next.past.boards.length, c["past-boards"].boards.length + 1);
  assert.ok(!JSON.stringify(next.past).includes("To be announced"));
  assert.deepEqual((await checkContent({ ...c, team: next.team, "past-boards": next.past })).errors, []);
  assert.throws(() => rollOver(c.team, c["past-boards"], "2027-2029"));
});

test("every content file can be edited in the online editor", async () => {
  const yml = await readFile(path.join(ROOT, ".pages.yml"), "utf8");
  for (const f of FILES) {
    assert.ok(yml.includes(`path: content/${f}.json`), f);
    const walk = (v) => {
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) {
        assert.match(yml, new RegExp(`name: ${k}\\b`), `${f}.json has "${k}", which .pages.yml does not list`);
        walk(x);
      }
    };
    walk(JSON.parse(await readFile(path.join(ROOT, "content", f + ".json"), "utf8")));
  }
});

test("typed apostrophes come out as proper ones", () => {
  assert.equal(esc("Cohort '28 isn't full"), "Cohort ’28 isn’t full");
  assert.equal(esc("<b>"), "&lt;b&gt;");
});

test("lists left empty in the edit forms don't break the page", async () => {
  const c = await loadContent();
  delete c.testimonials.quotes; delete c["past-boards"].boards; delete c.team.groups[0].members;
  const page = renderPage(c, { today: "2027-01-10", css: "", js: "" });
  assert.ok(!page.includes("undefined"));
  assert.ok(!page.includes("data-step"));
  assert.ok(rollOver(c.team, { boards: [] }, "2030-2031").past.boards.length);
});

test("an iPhone photo in the wrong format is explained", async () => {
  const c = await loadContent();
  c.team.presidents[0].photo = "/images/team/me.HEIC";
  assert.match((await checkContent(c)).errors.join(), /JPG, PNG or WebP/);
});

test("a board member's phone number shows as a link, and is dropped from past boards", async () => {
  const c = await loadContent();
  c.team.groups[1].members[0].phone = "(812) 555-0100";
  assert.match(renderPage(c, { today: "2027-01-10", css: "", js: "" }), /href="tel:\+18125550100">\(812\) 555-0100</);
  assert.ok(!JSON.stringify(rollOver(c.team, c["past-boards"], "2030-2031").past).includes("555-0100"));
  c.team.groups[1].members[0].phone = "555-01";
  assert.match((await checkContent(c)).errors.join(), /missing digits/);
});
