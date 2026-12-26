// The metal bull. The picture bull-metal.webp stores the logo's sculpted surface
// (which way each point faces), and this lights it live on the graphics card.
// If anything here isn't supported, the plain logo underneath stays visible.
const ARRIVAL_WAIT = 700; // milliseconds of calm after everything has loaded
const ARRIVAL_TIME = 1900; // how long the light takes to run out and settle

let bullPicture;
const loadBull = (url) => bullPicture ??= fetch(url).then((r) => {
  if (!r.ok) throw new Error("bull-metal.webp is missing");
  return r.blob();
}).then((blob) => createImageBitmap(blob));

// Phones sometimes take the graphics card back from a page left in the background.
// The plain logo stands in, then the bull is set up again when the visitor returns.
async function metalBull(box, tries = 0) {
  const room = box.closest(".hero-stage");
  const plain = () => { box.classList.remove("ready"); box.classList.add("plain"); room?.classList.add("lit"); };
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return plain();
  let image;
  try { image = await loadBull(box.dataset.metal); } catch { return plain(); }
  if (image.height > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return plain();

  const vertex = `attribute vec2 p; varying vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
  const fragment = `precision highp float;
  varying vec2 uv; uniform sampler2D map; uniform vec2 aim; uniform vec2 spot, origin; uniform float sweep, lit, near, wave, dark;
  // The picture holds four panels stacked: left-right tilt, up-down tilt, outline, material.
  float panel(vec2 q, float i){ return texture2D(map, vec2(q.x, (clamp(q.y,.002,.998)+i)*.25)).r; }
  float box(float v, float a, float b, float s){ return smoothstep(a-s,a+s,v)*(1.-smoothstep(b-s,b+s,v)); }
  vec2 tilt(vec2 q){                       // averaged, so broad curves stay silky
    vec2 e = vec2(1.6/1092., 1.6/850.);
    vec2 t = vec2(panel(q,0.),panel(q,1.))*2.;
    t += vec2(panel(q+vec2(e.x,0.),0.),panel(q+vec2(e.x,0.),1.)) + vec2(panel(q-vec2(e.x,0.),0.),panel(q-vec2(e.x,0.),1.));
    t += vec2(panel(q+vec2(0.,e.y),0.),panel(q+vec2(0.,e.y),1.)) + vec2(panel(q-vec2(0.,e.y),0.),panel(q-vec2(0.,e.y),1.));
    return t/6.*2.-1.;
  }
  // The room the metal reflects: a silver ceiling, a dark horizon, a red light low on the right.
  float room(vec3 r){
    float g = .05 + .60*smoothstep(-.55,.60,r.y + r.x*.12);
    g *= 1. - .62*box(r.y + r.x*.20, .30, .44, .06);
    g += .62*box(r.y + r.x*.20, .50, .86, .07);
    g += .55*box(r.x + r.y*.35 - sweep, -.09, .09, .07);
    return g;
  }
  vec4 metal(vec2 q){
    if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) return vec4(0.);
    vec2 h = vec2(.35/1092.,.35/850.);
    float a = .25*(panel(q+h,2.)+panel(q-h,2.)+panel(q+vec2(h.x,-h.y),2.)+panel(q+vec2(-h.x,h.y),2.));
    a = smoothstep(.12,.88,a);
    if(a<.004) return vec4(0.);
    float bull = smoothstep(.4,.6,panel(q,3.));
    vec2 t = tilt(q);
    vec3 n = normalize(vec3(t + aim*.30, sqrt(max(.03,1.-dot(t,t)))));
    vec3 r = reflect(vec3((q-.5)*vec2(.5,-.5),-1.), n);
    float g = room(r), edge = max(0.,1.-n.z), rim = edge*edge*edge;
    vec3 silver = vec3(g)*vec3(.98,.99,1.) + rim*.10;
    silver += vec3(.80,.05,.11)*(.95*box(r.x - r.y*.55, .62, 1.25, .16)*(1.-smoothstep(.1,.6,r.y)));
    vec3 red = vec3(.80,.075,.15)*(.30 + g*1.25) + vec3(1.,.82,.84)*pow(g,3.)*.35;
    vec3 c = mix(red, silver, bull);
    // The visitor's own light, held just in front of the metal
    vec2 to = (spot-q)*vec2(1.,-.78); float far = dot(to,to);
    float glint = pow(max(0.,dot(n,normalize(vec3(to,.26)))),6.) * exp(-far*7.) * near;
    c += glint*mix(vec3(1.,.42,.45), vec3(1.,.96,.95), bull)*.85;
    // A ring of light that runs out from a click or tap
    float gone = length((origin-q)*vec2(1.,-.78)), front = (gone-wave*1.5)*11.;
    float ring = exp(-front*front) * (1.-smoothstep(.15,1.,wave)) * step(.0001,wave);
    // On arrival the metal waits in the dark, and the ring lights it as it passes:
    // a white-hot front with red close behind.
    float shown = mix(1., 1.-smoothstep(wave*1.5-.12, wave*1.5+.03, gone), dark);
    float trail = exp(-(front+1.7)*(front+1.7)*.45) * (1.-smoothstep(.2,1.,wave)) * step(.0001,wave) * dark;
    c *= mix(1., .15+.85*shown, dark);
    c += ring*(.25+.75*edge)*mix(vec3(1.,.22,.28)*1.5, vec3(1.,.93,.92)*2.3, dark);
    c += trail*(.30+.70*edge)*vec3(1.,.10,.17)*1.5;
    c = c/(1.+c*.16);
    return vec4(c*lit*a, a);
  }
  void main(){
    float y = (1.-uv.y)*1.24;              // the bottom fifth of the canvas is the floor
    if(y<=.988){ gl_FragColor = metal(vec2(uv.x,y)); return; }
    float d = (y-.988)/.24; vec4 s = vec4(0.);
    for(int i=-2;i<=2;i++) s += metal(vec2(uv.x+float(i)*.0035*(.3+d*2.),.976-(y-.988)));
    s *= .2*.30*pow(max(0.,1.-d),2.2); gl_FragColor = s;
  }`;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  // Let the graphics driver compile in the background, so scrolling never waits for it
  const compiling = gl.getExtension("KHR_parallel_shader_compile");
  if (compiling) while (!gl.isContextLost() && !gl.getProgramParameter(program, compiling.COMPLETION_STATUS_KHR)) await new Promise(requestAnimationFrame);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return plain();
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, image);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const at = (n) => gl.getUniformLocation(program, n);
  const uAim = at("aim"), uSweep = at("sweep"), uLit = at("lit"), uSpot = at("spot"), uNear = at("near"), uWave = at("wave"), uOrigin = at("origin"), uDark = at("dark");
  const strength = Number(box.dataset.light) || 1, opening = !!box.closest(".hero");

  const origin = { x: 0.52, y: 0.44 }; // the middle of the bull
  const aim = { x: 0, y: 0, tx: 0, ty: 0 }, spot = { x: 0.5, y: 0.4, tx: 0.5, ty: 0.4, near: 0, tnear: 0 };
  let visible = false, frame = 0, start = 0, waveAt = 0, wave = 0, rested = 0, loaded = false, arriving = opening && !calm && !tries, quality = 1, last = 0, spent = 0, counted = 0, before = 0, settled = false;
  // The opening bull stays pinned under the next sheet, so stop drawing once it is covered
  const over = new AbortController(), { signal } = over;
  const live = () => visible && !signal.aborted && !(opening && scrollY > innerHeight * 1.02);
  // The arrival waits for the page, its fonts and its pictures, then for a quiet moment
  Promise.all([document.fonts?.ready, document.readyState === "complete" || new Promise((r) => addEventListener("load", r, { once: true }))]).then(() => { loaded = true; });
  const size = () => {
    // Small screens draw a little larger than needed, which keeps thin edges smooth
    const scale = quality * Math.max(Math.min(devicePixelRatio || 1, 1.75), Math.min(2.5, 900 / (canvas.clientWidth || 900))), r = canvas.getBoundingClientRect();
    const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
    if (r.width && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  };
  const draw = (now) => {
    frame = 0;
    if (!start && (live() || calm)) start = now;
    // If a device can't keep up, draw fewer pixels rather than drop frames
    const gap = now - last; last = now;
    const beat = Math.min(gap, 50), toward = (k) => 1 - Math.pow(1 - k, beat / 16.7); // same speed on 60 and 120 Hz screens
    // If fewer pixels don't help (some phones cap the frame rate to save power), go back to full detail.
    if (!settled && loaded && gap < 200 && now - start > 1500) {
      spent += gap;
      if (++counted === 60) {
        const average = spent / 60;
        if (before && average > before * 0.85) { quality = Math.min(1, quality / 0.75); settled = true; size(); }
        else if (average > 24 && quality > 0.5) { before = average; quality *= 0.75; size(); }
        else settled = average <= 24;
        counted = spent = 0;
      }
    }
    const t = start ? (now - start) / 1000 : 0;
    let scroll = Math.min(1, scrollY / innerHeight);
    if (!opening) { const r = canvas.getBoundingClientRect(); scroll = (innerHeight * 0.5 - (r.top + r.height / 2)) / innerHeight; }
    aim.x += (aim.tx - aim.x) * toward(0.06); aim.y += (aim.ty - aim.y) * toward(0.06);
    for (const k of ["x", "y"]) spot[k] += (spot["t" + k] - spot[k]) * toward(0.11);
    spot.near += (spot.tnear - spot.near) * toward(0.07);
    gl.uniform2f(uSpot, spot.x, spot.y); gl.uniform1f(uNear, spot.near);
    // Arrival: one ring of light from the middle of the bull. Clicks send one from the pointer.
    // The arrival counts drawn frames, not the clock, so a stutter can never skip part of it.
    if (arriving) {
      if (gap > 250 || !loaded || scrollY > innerHeight * 0.4) { if (!wave) rested = 0; } else rested += beat;
      if (rested > ARRIVAL_WAIT) { wave = Math.min(1, (rested - ARRIVAL_WAIT) / ARRIVAL_TIME); room.classList.add("lit"); }
    } else wave = waveAt ? Math.min(1, (now - waveAt) / 1500) : 0;
    gl.uniform1f(uDark, arriving ? 1 : 0);
    gl.uniform1f(uWave, wave);
    gl.uniform2f(uOrigin, origin.x, origin.y);
    if (wave === 1) { arriving = false; waveAt = wave = 0; }
    gl.uniform2f(uAim, aim.x + scroll * 0.9 + (calm ? 0 : Math.sin(t * 0.45) * 0.16), aim.y + scroll * 0.3);
    gl.uniform1f(uSweep, calm ? 0.3 : 1.6 - ((t * 0.55) % 5.5));
    gl.uniform1f(uLit, strength * (calm || opening ? 1 : 1 - Math.pow(1 - Math.min(1, t / 1.8), 3)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (live() && !calm) frame = requestAnimationFrame(draw);
  };
  const go = () => { if (!frame && !signal.aborted) frame = requestAnimationFrame(draw); };
  box.append(canvas);
  size();
  const sizes = new ResizeObserver(() => { size(); go(); }), views = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (live()) go(); });
  sizes.observe(canvas); views.observe(box);
  addEventListener("scroll", () => { if (!calm && live()) go(); }, { passive: true, signal });
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    spot.tx = (e.clientX - r.left) / r.width; spot.ty = ((e.clientY - r.top) / r.height) * 1.24;
    spot.tnear = 1;
  };
  addEventListener("pointerdown", (e) => {
    if (!live() || calm || (arriving && wave < 0.6) || e.target.closest("a, button")) return;
    const r = canvas.getBoundingClientRect();
    if (e.clientY < r.top - 80 || e.clientY > r.bottom + 80) return;
    point(e); spot.x = origin.x = spot.tx; spot.y = origin.y = spot.ty; waveAt = performance.now(); arriving = false;
  }, { passive: true, signal });
  document.documentElement.addEventListener("pointerleave", () => { spot.tnear = 0; aim.tx = aim.ty = 0; }, { signal });
  addEventListener("pointermove", (e) => {
    if (!live()) return;
    point(e);
    if (e.pointerType === "touch") return;
    aim.tx = (e.clientX / innerWidth - 0.5) * 1.5; aim.ty = (0.5 - e.clientY / innerHeight) * 1.1;
  }, { passive: true, signal });
  canvas.addEventListener("webglcontextlost", () => {
    over.abort(); sizes.disconnect(); views.disconnect(); cancelAnimationFrame(frame);
    canvas.remove(); plain();
    if (tries === 3) return;
    const again = () => { if (document.hidden) return; document.removeEventListener("visibilitychange", again); setTimeout(() => metalBull(box, tries + 1).catch(plain), 600); };
    document.addEventListener("visibilitychange", again); again();
  });
  box.classList.remove("plain");
  box.classList.add("ready");
}
