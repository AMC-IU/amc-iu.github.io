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

// Application status: recalculated for today's date on every visit.
// Add ?preview-date=2027-01-10 to the address to see another day.
{
  const box = $("[data-application]");
  const app = JSON.parse(box.dataset.application);
  const asked = new URLSearchParams(location.search).get("preview-date");
  const today = /^\d{4}-\d\d-\d\d$/.test(asked ?? "") ? asked : todayInBloomington();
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
}

// The year in the footer stays right without a rebuild
$("[data-year]").textContent = todayInBloomington().slice(0, 4);

// Printing shows everything, including what has not been scrolled to yet
addEventListener("beforeprint", () => {
  for (const el of $$("[data-watch]")) el.classList.add("in");
  for (const el of $$(".phase")) el.classList.add("reached");
});

// Phone menu
{
  const button = $(".menu-button"), root = document.documentElement;
  const set = (open) => { button.setAttribute("aria-expanded", open); root.classList.toggle("menu-open", open); $("main").inert = $(".site-footer").inert = open; };
  matchMedia("(min-width: 821px)").addEventListener("change", (e) => e.matches && set(false));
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
  const stage = $(".hero-stage"), words = $(".fill-words");
  const program = $(".program"), view = $(".program-view"), run = $(".program-run"), market = $(".market"), dot = $(".market-head");
  const phases = $$(".phase"), line = market.dataset.line.split(" ").map(Number), count = phases.length;
  const tones = $$("[data-tone]"), dusk = $(".dusk");
  for (const done of ["animationend", "transitionend"]) dusk.addEventListener(done, () => dusk.remove());
  let queued = false, last = scrollY, tone = "", sideways = false, current = null, then = 0;

  // The sideways run is only used when every word of it fits on the screen.
  // Otherwise (short windows, large text, phones) the phases stack and scroll normally.
  const arrange = () => {
    const roomy = !calm && innerWidth > 900;
    if (roomy) root.classList.add("sideways");
    sideways = roomy && view.scrollHeight <= innerHeight + 1
      && phases.every((p) => p.getBoundingClientRect().bottom - view.getBoundingClientRect().top <= innerHeight - 20);
    root.classList.toggle("sideways", sideways);
    current = null;
    if (!sideways) run.style.transform = "";
  };

  // Scrolling moves in stretches: glide to a phase, hold still while it is read, glide on.
  const ease = (t) => t * t * (3 - 2 * t);
  const steps = (s) => {
    const at = s * count, i = Math.min(count - 1, Math.floor(at)), t = at - i;
    const glide = i ? ease(clamp(t / 0.45)) : 1;
    const from = i ? i - 1 : 0, width = run.offsetWidth, max = width - innerWidth;
    const stop = (n) => Math.min(max, (n * width) / count);
    const head = (n, f) => (n + f) / count;
    const rest = i === count - 1 ? 1 : 0.72;
    return {
      shift: stop(from) + (stop(i) - stop(from)) * glide,
      p: i ? head(i - 1, 0.72) + (head(i, 0.3) - head(i - 1, 0.72)) * glide + (rest - 0.3) / count * clamp((t - 0.45) / 0.55)
           : head(0, 0.72 * clamp(t)),
      active: i && glide < 0.5 ? i - 1 : i,
    };
  };

  const update = (now = performance.now()) => {
    queued = false;
    const beat = Math.min(now - then, 50); then = now;
    const vh = innerHeight, y = scrollY;

    // Header: takes the colour of the section beneath it, leaves on the way down
    const under = tones.findLast((el) => el.getBoundingClientRect().top <= 40)?.dataset.tone ?? "black";
    if (under !== tone) header.dataset.on = tone = under;
    if (Math.abs(y - last) > 6) { header.classList.toggle("away", y > last && y > vh * 0.5); last = y; }

    // Opening: the bull recedes while the next sheet slides over it
    if (y < vh * 1.2 && !calm) stage.style.setProperty("--out", clamp(y / vh).toFixed(3));

    // The low light belongs to the opening screen only, so it lifts as soon as you scroll
    if (dusk.isConnected) dusk.style.opacity = clamp(1 - y / (vh * 0.2)).toFixed(3);

    // The statement fills in word by word
    const w = words.getBoundingClientRect();
    if (w.top < vh && w.bottom > 0) words.style.setProperty("--s", calm ? 1 : clamp((vh * 0.86 - w.top) / (vh * 0.5)).toFixed(3));

    const box = program.getBoundingClientRect();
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
        program.style.setProperty("--p", p.toFixed(4));
        run.style.transform = `translate3d(${-shift}px,0,0)`;
        dot.style.transform = `translate3d(${p * market.offsetWidth}px,${((line[i] + (line[i + 1] - line[i]) * (at - i)) / 100) * market.offsetHeight}px,0)`;
        phases.forEach((el, n) => el.classList.toggle("reached", n <= goal.active));
      } else {
        const r = run.getBoundingClientRect(), p = calm ? 1 : clamp((vh * 0.7 - r.top) / r.height);
        program.style.setProperty("--p", p.toFixed(4));
        phases.forEach((el) => el.classList.toggle("reached", calm || el.getBoundingClientRect().top < vh * 0.82));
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

// A soft light follows the pointer across the dark sections, and buttons lean toward it
if (!calm && matchMedia("(hover: hover)").matches) {
  for (const section of $$(".program-view, .tracks, .voices, .apply")) {
    const glow = document.createElement("i");
    glow.className = "glow"; glow.setAttribute("aria-hidden", "true");
    section.prepend(glow);
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0;
    const move = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      glow.style.transform = `translate3d(${x}px,${y}px,0)`;
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(move) : 0;
    };
    section.addEventListener("pointermove", (e) => {
      const r = section.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!glow.classList.contains("on")) { x = tx; y = ty; glow.classList.add("on"); }
      if (!frame) frame = requestAnimationFrame(move);
    }, { passive: true });
    section.addEventListener("pointerleave", () => glow.classList.remove("on"));
  }
  for (const b of $$(".button, .nav-apply")) {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${((e.clientX - r.left) / r.width - 0.5) * 10}px ${((e.clientY - r.top) / r.height - 0.5) * 8}px`;
    }, { passive: true });
    b.addEventListener("pointerleave", () => { b.style.translate = ""; });
  }
}

// Quotes
{
  const strip = $(".quotes");
  if (strip) {
    const buttons = $$("[data-step]");
    const sync = () => {
      buttons[0].disabled = strip.scrollLeft < 8;
      buttons[1].disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 8;
      const middle = strip.scrollLeft + strip.clientWidth * 0.4;
      for (const f of strip.children) f.classList.toggle("near", f.offsetLeft <= middle && f.offsetLeft + f.offsetWidth > middle);
      const n = strip.children.length, at = strip.scrollLeft / (strip.scrollWidth - strip.clientWidth || 1);
      $(".voices-bar i").style.transform = `translateX(${at * (n - 1) * 100}%)`;
      $(".voices-bar i").style.width = 100 / n + "%";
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

// Marks the current section in the header
{
  const links = new Map($$("#site-nav a").map((a) => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) links.get(e.target.id)?.toggleAttribute("data-current", e.isIntersecting);
  }, { rootMargin: "-45% 0px -54% 0px" });
  for (const id of links.keys()) { const el = document.getElementById(id); if (el) spy.observe(el); }
}
