// Everything that moves. The page reads fine with this file removed.
const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (n) => Math.min(1, Math.max(0, n));
const wide = matchMedia("(min-width: 901px) and (min-height: 560px)");

// Each bull is only set up when it is about to be seen
{
  const near = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { near.unobserve(e.target); metalBull(e.target).catch(() => e.target.classList.add("plain")); }
  }, { rootMargin: "80%" });
  for (const el of $$("[data-metal]")) near.observe(el);
}

// Application status: worked out for today's date on every visit, and again when someone
// comes back to a tab they left open, so nobody sees yesterday's answer.
// Add ?preview-date=2027-01-10 to the address to see another day.
{
  const box = $("[data-application]");
  const app = JSON.parse(box.dataset.application);
  const asked = new URLSearchParams(location.search).get("preview-date");
  const preview = /^\d{4}-\d\d-\d\d$/.test(asked) && Date.parse(asked) ? asked : "";
  let shown = "";
  const show = () => {
    const today = preview || todayInBloomington();
    if (today === shown) return;
    shown = today;
    const st = applicationStatus(app, today);
    for (const el of $$("[data-app]")) {
      el.textContent = st[el.dataset.app];
      el.hidden = !el.textContent;
    }
    for (const el of $$("[data-app-link]")) {
      const hero = el.dataset.appLink === "hero";
      const href = hero ? st.href : st.applyHref;
      el.textContent = hero ? st.button : st.applyButton;
      el.hidden = !el.textContent;
      el.href = href || "#apply";
      if (/^https/.test(href)) { el.target = "_blank"; el.rel = "noopener"; } else el.removeAttribute("target");
    }
    $(".window").style.setProperty("--t", st.progress);
    $("[data-year]").textContent = todayInBloomington().slice(0, 4); // the footer
  };
  show();
  document.addEventListener("visibilitychange", () => document.hidden || show());
  addEventListener("pageshow", show);
}

// Printing shows everything, including what has not been scrolled to yet
addEventListener("beforeprint", () => {
  for (const el of $$("[data-watch]")) el.classList.add("in");
  for (const el of $$(".phase")) el.classList.add("reached");
});

// Phone menu
{
  const button = $(".menu-button"), root = document.documentElement;
  const set = (open) => { button.setAttribute("aria-expanded", open); root.classList.toggle("menu-open", open); $("main").inert = $(".site-footer").inert = open; };
  matchMedia("(min-width: 1001px)").addEventListener("change", (e) => e.matches && set(false));
  button.addEventListener("click", () => set(button.getAttribute("aria-expanded") !== "true"));
  $("#site-nav").addEventListener("click", (e) => e.target.closest("a") && set(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("menu-open")) { set(false); button.focus(); } });
}

// Entrances play once, the first time something is seen
{
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
  }, { threshold: 0.25, rootMargin: "0px 0px -8% 0px" });
  for (const el of $$("[data-watch]")) seen.observe(el);
}

// Everything tied to scrolling runs from this one loop, and it stops when nothing moves
{
  const root = document.documentElement, header = $(".site-header");
  const stage = $(".hero-stage"), bull = $(".bull", stage), lit = $(".market-lit"), words = $(".fill-words");
  const program = $(".program"), view = $(".program-view"), run = $(".program-run"), market = $(".market"), dot = $(".market-head");
  const phases = $$(".phase"), line = market.dataset.line.split(" ").map(Number), count = phases.length;
  const tones = $$("[data-tone]"), links = $$("#site-nav a");
  // Pairs of sections where the first is pinned while the next slides over it, like the opening
  const stacks = $$(".stack").map((s) => [$(".under", s), s.lastElementChild]).filter(([a, b]) => a && a !== b);
  const measure = new ResizeObserver((entries) => { for (const e of entries) e.target.style.setProperty("--h", e.target.offsetHeight + "px"); });
  for (const [a] of stacks) measure.observe(a);
  // Tabbing back to something in a pinned section must not leave it hidden under the next one
  for (const [a, b] of [...stacks, [$(".hero"), $(".sheet")]]) a.addEventListener("focusin", ({ target }) => {
    const spot = target.getBoundingClientRect();
    if (!target.matches(":focus-visible") || b.getBoundingClientRect().top > spot.bottom) return;
    const start = a.parentElement.getBoundingClientRect().top + scrollY;
    const down = Math.min(spot.top - a.getBoundingClientRect().top - innerHeight * 0.5, a.offsetHeight - innerHeight);
    scrollTo({ top: start + Math.max(0, down), behavior: "instant" });
  });
  let queued = false, last = scrollY, tone = "", here = "", out = 0, track = null, sideways = false, current = null, then = 0;

  // The sideways run is only used when every word of it fits on the screen.
  // Otherwise (short windows, large text, phones) the phases stack and scroll normally.
  const arrange = () => {
    const roomy = !calm && innerWidth > 900;
    if (roomy) root.classList.add("sideways");
    sideways = roomy && view.scrollHeight <= innerHeight + 1
      && phases.every((p) => p.getBoundingClientRect().bottom - view.getBoundingClientRect().top <= innerHeight - 20);
    root.classList.toggle("sideways", sideways);
    current = null;
    if (sideways) {
      track = { width: run.offsetWidth, max: run.offsetWidth - innerWidth, left: phases.map((p) => p.offsetLeft), span: phases.map((p) => p.offsetWidth), tall: market.offsetHeight };
    } else run.style.transform = "";
  };

  // Scrolling moves in stretches: glide to a phase, hold still while it is read, glide on.
  const ease = (t) => t * t * (3 - 2 * t);
  const steps = (s) => {
    const at = s * count, i = Math.min(count - 1, Math.floor(at)), t = at - i;
    const glide = i ? ease(clamp(t / 0.45)) : 1;
    const from = i ? i - 1 : 0, { width, max, left, span } = track;
    const stop = (n) => Math.min(max, left[n]);
    const head = (n, f) => (left[n] + f * span[n]) / width;
    const rest = i === count - 1 ? 1 : 0.72;
    return {
      shift: stop(from) + (stop(i) - stop(from)) * glide,
      p: i ? head(i - 1, 0.72) + (head(i, 0.3) - head(i - 1, 0.72)) * glide + (head(i, rest) - head(i, 0.3)) * clamp((t - 0.45) / 0.55)
           : head(0, 0.72 * clamp(t)),
      active: i && glide < 0.5 ? i - 1 : i,
    };
  };

  const update = (now = performance.now()) => {
    queued = false;
    const beat = Math.min(now - then, 50); then = now;
    const vh = innerHeight, y = scrollY;
    // Measure everything first and change things after, so the browser lays the page out only once
    const top = (el) => el.getBoundingClientRect().top;
    const tops = tones.map(top), nexts = calm ? [] : stacks.map(([, b]) => top(b));
    const w = words.getBoundingClientRect(), box = program.getBoundingClientRect();
    const stacked = !sideways && box.top < vh && box.bottom > 0 && { run: run.getBoundingClientRect(), phases: phases.map(top) };

    // Header: takes the colour of the section beneath it, leaves on the way down
    const under = tones[tops.findLastIndex((top) => top <= 40)]?.dataset.tone ?? "black";
    if (under !== tone) header.dataset.on = tone = under;
    // and underlines the section being read
    const reading = tones[tops.findLastIndex((top) => top <= vh * 0.45)]?.dataset.nav ?? "";
    if (reading !== here) { here = reading; for (const a of links) a.toggleAttribute("data-current", a.hash === "#" + here); }
    if (Math.abs(y - last) > 6) { header.classList.toggle("away", y > last && y > vh * 0.5); last = y; }

    // Opening: the bull recedes while the next sheet slides over it
    if (!calm && (y < vh * 1.2 || out < 1)) {
      const next = clamp(y / vh);
      if (next !== out) {
        out = next;
        stage.style.opacity = (1 - out * 0.75).toFixed(3);
        bull.style.transform = `translate3d(0,${(out * 60).toFixed(1)}px,0) scale(${(1 + out * 0.1).toFixed(4)})`;
      }
    }

    nexts.forEach((next, i) => {
      if (next > -vh && next < vh * 1.2) stacks[i][0].style.opacity = (1 - clamp((vh - next) / vh) * 0.65).toFixed(3);
    });

    // The statement fills in word by word
    if (w.top < vh && w.bottom > 0) words.style.setProperty("--s", calm ? 1 : clamp((vh * 0.86 - w.top) / (vh * 0.5)).toFixed(3));

    if (box.top < vh && box.bottom > 0) {
      if (sideways) {
        const goal = steps(clamp(-box.top / (box.height - vh)));
        // Follow the scroll with a little weight, so a mouse wheel feels as smooth as a trackpad
        current ??= { shift: goal.shift, p: goal.p };
        const k = 1 - Math.pow(0.84, Math.max(beat, 4) / 16.7);
        current.shift += (goal.shift - current.shift) * k; current.p += (goal.p - current.p) * k;
        if (Math.abs(goal.shift - current.shift) < 0.3 && Math.abs(goal.p - current.p) < 0.0002) Object.assign(current, { shift: goal.shift, p: goal.p });
        else queue();
        const { shift, p } = current, at = p * (line.length - 1), i = Math.min(line.length - 2, Math.floor(at));
        lit.style.setProperty("--p", p.toFixed(4));
        run.style.transform = `translate3d(${-shift}px,0,0)`;
        dot.style.transform = `translate3d(${p * track.width}px,${((line[i] + (line[i + 1] - line[i]) * (at - i)) / 100) * track.tall}px,0)`;
        phases.forEach((el, n) => el.classList.toggle("reached", n <= goal.active));
      } else {
        const { run: r, phases: at } = stacked, p = calm ? 1 : clamp((vh * 0.7 - r.top) / r.height);
        run.style.setProperty("--p", p.toFixed(4)); lit.style.setProperty("--p", p.toFixed(4));
        phases.forEach((el, n) => el.classList.toggle("reached", calm || at[n] < vh * 0.82));
      }
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true });
  let size = "";
  // On phones the height changes whenever the address bar hides, so only the width counts there
  const refit = () => { const now = innerWidth > 900 ? innerWidth + "x" + innerHeight : innerWidth + ""; if (now !== size) { size = now; arrange(); } queue(); };
  addEventListener("resize", refit);
  document.fonts?.ready.then(() => { size = ""; refit(); });
  // Keyboard users: bring the header back when something in it gets focus
  header.addEventListener("focusin", () => header.classList.remove("away"));
  refit();
}

// Tracks: point at one, or tap it. The red marker slides to whichever is open.
{
  const items = $$(".tracks li"), marker = $(".marker");
  const mark = () => {
    const li = $(".tracks li.open");
    if (!li || !wide.matches) return;
    const b = $("button", li);
    marker.style.transform = `translateY(${li.offsetTop}px)`;
    marker.style.height = b.offsetHeight + "px";
  };
  const open = (item) => {
    for (const li of items) {
      li.classList.toggle("open", li === item);
      $("button", li).setAttribute("aria-expanded", li === item);
    }
    mark();
  };
  for (const li of items) {
    const button = $("button", li);
    button.addEventListener("click", () => open(!wide.matches && li.classList.contains("open") ? null : li));
    button.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && wide.matches) open(li); });
    button.addEventListener("focus", () => { if (wide.matches) open(li); });
  }
  new ResizeObserver(() => { if (wide.matches && !$(".tracks li.open")) open(items[0]); mark(); }).observe($(".track-list"));
}

// Quotes
{
  const strip = $(".quotes");
  if (strip) {
    const buttons = $$("[data-step]");
    const quotes = [...strip.children], bar = $(".voices-bar i");
    bar.style.width = 100 / quotes.length + "%";
    const sync = () => {
      const left = strip.scrollLeft, end = strip.scrollWidth - strip.clientWidth, middle = left + strip.clientWidth * 0.4;
      const near = quotes.map((f) => f.offsetLeft <= middle && f.offsetLeft + f.offsetWidth > middle);
      buttons[0].disabled = left < 8;
      buttons[1].disabled = left > end - 8;
      quotes.forEach((f, i) => f.classList.toggle("near", near[i]));
      bar.style.transform = `translateX(${(left / (end || 1)) * (quotes.length - 1) * 100}%)`;
    };
    const step = (n) => {
      const [a, b] = strip.children;
      const size = b ? b.offsetLeft - a.offsetLeft : strip.clientWidth;
      strip.scrollTo({ left: (Math.round(strip.scrollLeft / size) + n) * size, behavior: calm ? "auto" : "smooth" });
    };
    for (const b of buttons) b.addEventListener("click", () => step(Number(b.dataset.step)));
    strip.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); }
    });
    // Drag with a mouse, the way it already works by touch
    let grab = null, release = 0;
    strip.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && e.button === 0) grab = { x: e.clientX, left: strip.scrollLeft, id: e.pointerId, moved: false }; });
    strip.addEventListener("pointermove", (e) => {
      if (!grab) return;
      if (!grab.moved && Math.abs(e.clientX - grab.x) > 6) { grab.moved = true; clearTimeout(release); getSelection()?.removeAllRanges(); strip.setPointerCapture(grab.id); strip.classList.add("dragging"); }
      if (grab.moved) strip.scrollLeft = grab.left - (e.clientX - grab.x);
    });
    const drop = (e) => {
      if (!grab) return;
      const { moved, x } = grab; grab = null;
      if (!moved) return;
      const [a, b] = strip.children, width = b ? b.offsetLeft - a.offsetLeft : strip.clientWidth, at = strip.scrollLeft / width;
      const to = e.clientX < x - 40 ? Math.ceil(at) : e.clientX > x + 40 ? Math.floor(at) : Math.round(at);
      strip.scrollTo({ left: to * width, behavior: calm ? "auto" : "smooth" });
      release = setTimeout(() => strip.classList.remove("dragging"), 500);
    };
    strip.addEventListener("pointerup", drop); strip.addEventListener("pointercancel", drop);
    strip.addEventListener("scroll", sync, { passive: true });
    addEventListener("resize", sync);
    sync();
  }
}
