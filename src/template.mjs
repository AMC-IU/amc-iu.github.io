// Turns the content files into the page. The words themselves live in /content.
import { logo, logoShape } from "./logo.mjs";
import { graphic, marketLine } from "./graphics.mjs";
import { applicationStatus, longDate } from "./application-status.mjs";

// Makes text safe to put in the page, and turns typed apostrophes (it's, '27) into proper ones
export const esc = (s = "") =>
  String(s).replace(/(\w)'(?=\w)|(^|[\s("])'(?=\d\d)/g, "$1$2’").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// Headings that wipe up from behind an edge, word by word.
const line = (s) => s.split(" ").map((w, i) => `<span class="word"><span style="--i:${i}">${esc(w)}</span></span>`).join(" ");
const each = (list, fn) => (list ?? []).map(fn).join("");
const rel = (p) => esc(p.replace(/^\//, ""));
const external = `target="_blank" rel="noopener"`;
const hasMembers = (g) => g.members?.length > 0;

// Board names all have the same red line under them, with or without a LinkedIn link
const personName = (p) => p.linkedin
  ? `<a class="person-link" href="${esc(p.linkedin)}" ${external}>${esc(p.name)}<span class="sr"> on LinkedIn</span></a>`
  : p.name === "To be announced" ? esc(p.name) : `<span class="person-name">${esc(p.name)}</span>`;

const dial = (n) => n.replace(/[^\d+]/g, "").replace(/^(?=\d{10}$)/, "+1");
const phone = (p) => p.phone ? `<a class="phone" href="tel:${esc(dial(p.phone))}">${esc(p.phone)}</a>` : "";
const person = (p, i = 0) => `<li style="--i:${i}"><strong>${personName(p)}</strong>${[p.role, p.detail].filter(Boolean).map((s) => `<span>${esc(s)}</span>`).join("")}${phone(p)}</li>`;
const group = (g, i = 0) => `
  <section class="group${g.wide ? " wide" : ""}" style="--g:${i}"${g.wide ? " data-watch" : ""}>
    <h3>${esc(g.title)}${g.role ? `<span>${esc(g.role)}</span>` : ""}</h3>
    <ul style="--count:${g.members.length}">${each(g.members, person)}</ul>
  </section>`;

// The board, centred and evenly spaced. Groups marked "wide" run across the full
// width; the ones between them (the tracks) sit together in a grid of equal blocks.
function directory(groups) {
  let html = "", block = [];
  const flush = () => { if (block.length) html += `<div class="blocks" data-watch>${block.map(group).join("")}</div>`; block = []; };
  for (const g of (groups ?? []).filter(hasMembers)) {
    if (g.wide) { flush(); html += group(g); } else block.push(g);
  }
  flush();
  return `<div class="directory">${html}</div>`;
}

const nav = [["About", "about"], ["Program", "program"], ["Tracks", "tracks"], ["Results", "results"], ["Team", "team"], ["Story", "story"]];

// Numbers that roll into place, one strip of 0-9 per digit.
function rollingNumber(item) {
  const digits = [...String(item.value)].map((d, i) =>
    `<span class="digit"><em>${d}</em><span style="--d:${d};--i:${i}">${Array.from({ length: 10 }, (_, n) => `<i style="--n:${n}">${n}</i>`).join("")}</span></span>`).join("");
  const unit = item.kind === "percent" ? "%" : "";
  return `<span class="sr">${item.value}${unit}</span><span class="roll" aria-hidden="true">${digits}${unit && `<span class="unit">${unit}</span>`}</span>`;
}

export function renderPage(c, { today, css, js }) {
  const { settings: s, application: a, results, program, tracks, team, testimonials, story } = c;
  const st = applicationStatus(a, today);
  const link = (key) => {
    const href = st[key === "hero" ? "href" : "applyHref"], text = st[key === "hero" ? "button" : "applyButton"];
    return `<a class="button" data-app-link="${key}" href="${esc(href || "#apply")}"${/^https/.test(href) ? " " + external : ""}${text ? "" : " hidden"}>${esc(text)}</a>`;
  };
  const past = c["past-boards"].boards;
  const org = {
    "@context": "https://schema.org", "@type": "Organization", name: s.name, url: s.url, email: s.email,
    parentOrganization: { "@type": "CollegeOrUniversity", name: s.school },
  };
  const title = `${s.name} at ${s.school}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(s.searchDescription)}">
<meta name="theme-color" content="#000000">
<link rel="canonical" href="${esc(s.url)}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(s.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(s.searchDescription)}">
<meta property="og:url" content="${esc(s.url)}/">
<meta property="og:image" content="${esc(s.url)}/images/share.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(s.name)} logo: a bull charging up a rising chart">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="images/icon.png">
<link rel="preload" href="fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="images/bull-metal.webp" as="fetch" type="image/webp" crossorigin fetchpriority="low">
<script>document.documentElement.classList.add("js")</script>
<style>
${css}</style>
<script type="application/ld+json">${JSON.stringify(org).replace(/</g, "\\u003c")}</script>
</head>
<body>
${logoShape}
<a class="skip" href="#main">Skip to content</a>

<header class="site-header" data-on="black">
  <a class="brand" href="#top" aria-label="${esc(s.name)}, back to top">${logo()}<span>${esc(s.name)}</span></a>
  <button type="button" class="menu-button" aria-expanded="false" aria-controls="site-nav"><span class="sr">Menu</span><i></i><i></i></button>
  <nav id="site-nav" aria-label="Main">
    ${each(nav, ([t, id], i) => `<a href="#${id}" style="--i:${i}">${t}</a>`)}
    <a class="nav-apply" href="#apply" style="--i:${nav.length}">Apply</a>
  </nav>
</header>

<main id="main">
<div class="opening" id="top">
<section class="hero" data-tone="black">
  <div class="hero-stage">
    <div class="bull" data-metal="images/bull-metal.webp">${logo(`${esc(s.name)} logo: a bull charging up a rising chart`)}</div>
    <div class="hero-text">
      <h1>${each(s.name.split(" "), (w, i) => `<span class="word"><span style="--i:${i}">${esc(w)}</span></span> `)}</h1>
      <p>${esc(s.intro)}</p>
    </div>
    <div class="status" data-application='${esc(JSON.stringify(a))}' aria-label="Application status" role="group">
      <p class="status-headline" data-app="headline">${esc(st.headline)}</p>
      <p data-app="note">${esc(st.note)}</p>
      ${link("hero")}
    </div>
  </div>
</section>

<div class="sheet">
<section class="about" id="about" data-nav="about" data-tone="light">
  <h2 class="fill-words" style="--n:${program.pillarsHeading.split(" ").length}">${each(program.pillarsHeading.split(" "), (w, i) => `<span style="--i:${i}">${esc(w)}</span> `)}</h2>
  <dl>${each(program.pillars, (p, i) => `<div data-watch style="--i:${i}"><dt>${esc(p.title)}</dt><dd>${esc(p.text)}</dd></div>`)}</dl>
</section>
</div>
</div>

<section class="program" id="program" data-nav="program" data-tone="coal" style="--phases:${program.phases.length}">
  <div class="program-view">
    <div class="program-head">
      <h2 data-watch>${line(program.heading)}</h2>
      <div class="program-skips"><a class="skip-ahead skip-up" href="#about" aria-label="Skip up, past the program section" title="Skip up"><span>Up</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5m-7 7 7-7 7 7"/></svg></a><a class="skip-ahead" href="#tracks">Skip to tracks<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15m-7-7 7 7 7-7"/></svg></a></div>
    </div>
    <div class="program-run">
      ${marketLine()}
      <ol class="phases">${each(program.phases, (p) => `
        <li class="phase"><p class="when">${esc(p.when)}</p><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`)}
      </ol>
    </div>
  </div>
</section>

<div class="stack" id="tracks">
<section class="tracks under" data-nav="tracks" data-tone="black">
  <h2 data-watch>${line(tracks.heading)}</h2>
  <div class="track-list"><i class="marker" aria-hidden="true"></i><ul>${each(tracks.tracks, (t, i) => `
    <li class="${i ? "" : "open"}"><h3><button type="button" id="track-${i}" aria-expanded="${!i}" aria-controls="track-panel-${i}">${esc(t.title)}</button></h3>
      <div class="panel" id="track-panel-${i}"><div>${graphic(t.graphic)}<p>${esc(t.text)}</p></div></div></li>`)}
  </ul></div>
</section>

<div class="sheet">
<section class="results" id="results" data-nav="results" data-tone="light">
  <div class="section-head" data-watch><h2>${line(results.heading)}</h2><p>${esc(results.source)}</p></div>
  <ul class="numbers" style="--rows:${results.items.length - 1}">${each(results.items, (r) => `
    <li data-watch><b>${rollingNumber(r)}</b><span>${esc(r.label)}</span></li>`)}</ul>
</section>

<section class="team" id="team" data-nav="team" data-tone="light">
  <div class="section-head centred" data-watch><h2>${line("Executive board")}</h2><p>${esc(team.year)}</p></div>
  <ul class="presidents">${each(team.presidents, (p, i) => `
    <li data-watch style="--i:${i}">${p.photo ? `<div class="portrait"><img src="${rel(p.photo)}" alt="" width="800" height="800" loading="lazy" decoding="async"></div>` : ""}
      <div class="president"><h3>${personName(p)}</h3><p><strong>${esc(p.role)}</strong>${p.detail ? `<br>${esc(p.detail)}` : ""}</p></div></li>`)}
  </ul>
  ${directory(team.groups)}
  ${each(past, (b) => `<details class="past"><summary><span>${esc(b.year)} executive board</span><i aria-hidden="true"></i></summary>${directory(b.groups)}</details>`)}
</section>
</div>
</div>

<div class="stack">
${testimonials.quotes?.length ? `<section class="voices under" aria-labelledby="voices-title" data-tone="coal">
  <div class="voices-head"><h2 id="voices-title">${esc(testimonials.heading)}</h2>
    <div class="voices-nav"><button type="button" data-step="-1" aria-label="Previous quote"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></button><button type="button" data-step="1" aria-label="Next quote"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button></div></div>
  <div class="quotes" tabindex="0" role="group" aria-label="Member quotes">${each(testimonials.quotes, (q) => `
    <figure><blockquote>${esc(q.text)}</blockquote><figcaption>${esc(q.from)}</figcaption></figure>`)}
  </div>
  <div class="voices-bar" aria-hidden="true"><i></i></div>
</section>` : ""}

<section class="story" id="story" data-nav="story" data-tone="light">
  <div class="story-body"><h2 data-watch>${line(story.heading)}</h2>
  <div class="letter">${each(story.paragraphs, (p) => `<p>${esc(p)}</p>`)}<p class="signoff">${esc(story.signoff)}</p></div></div>
  <div class="directory"><section class="group founders" data-watch><h3>Founders</h3><ul style="--count:4">${each(story.founders, person)}</ul></section></div>
</section>
</div>

<section class="apply" id="apply" data-nav="apply" data-tone="black">
  <div class="apply-bull" aria-hidden="true"><div class="bull" data-metal="images/bull-metal.webp" data-light=".9">${logo()}</div></div>
  <h2 data-watch>${line("Apply to the club")}</h2>
  <p class="apply-text">${esc([a.text, a.cohortNote].filter(Boolean).join(" "))}</p>
  <div class="window" data-watch style="--t:${st.progress}">
    <div><span>Opens</span><time datetime="${esc(a.opens)}">${longDate(a.opens)}</time></div>
    <div class="window-line"><i></i></div>
    <div><span>Closes</span><time datetime="${esc(a.closes)}">${longDate(a.closes)}</time></div>
  </div>
  <div class="apply-action"><p data-app="applyNote"${st.applyNote ? "" : " hidden"}>${esc(st.applyNote)}</p>${link("apply")}</div>
</section>
</main>

<footer class="site-footer" id="contact" data-tone="black">
  <div class="footer-main">
    <div><h2>Contact</h2><address><a href="mailto:${esc(s.email)}">${esc(s.email)}</a>${s.phone ? `<a href="tel:${esc(dial(s.phone))}">${esc(s.phone)}</a>` : ""}</address></div>
    <a class="footer-brand" href="#top">${logo()}<strong>${esc(s.name)}</strong><span>${esc(s.school)}</span></a>
    <div class="footer-place"><h2>Location</h2><p>${s.address.map(esc).join("<br>")}</p></div>
  </div>
  <div class="footer-bar">
    <p>© <span data-year>${today.slice(0, 4)}</span> ${esc(s.name)}</p>
    <ul>${each([...nav, ["Apply", "apply"]], ([label, id]) => `<li><a href="#${id}">${label}</a></li>`)}</ul>
    <a href="#top">Back to top</a>
  </div>
</footer>
<script type="module">
${js}</script>
</body>
</html>
`;
}

// Shown at any mistyped address, so its links start from the top of the site
export const renderNotFound = (c, css, root = new URL(c.settings.url + "/").pathname) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Page not found</title><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="${root}favicon.svg"><style>
${css.replaceAll("url(fonts/", `url(${root}fonts/`)}</style></head><body>${logoShape}<main class="not-found">${logo()}<h1>This page doesn’t exist</h1><p>The link may be old or mistyped.</p><a class="button" href="${root}">Go to the ${esc(c.settings.shortName)} home page</a></main></body></html>
`;
