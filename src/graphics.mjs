// The small drawings on the Tracks section. Each track in content/tracks.json
// names one of these in its "graphic" field.

const line = (d, cls = "") => `<path class="draw ${cls}" pathLength="1" d="${d}"/>`;

const candles = [[62, 40, 74, 30], [50, 30, 66, 20], [56, 44, 78, 36], [40, 34, 62, 24], [30, 38, 58, 18], [44, 28, 66, 34], [26, 36, 54, 14], [18, 30, 44, 8]];
const skyline = [[8, 58, 26], [38, 34, 30], [72, 70, 22], [98, 14, 34], [136, 46, 26], [166, 26, 30], [200, 62, 30]];

export const graphics = {
  merger: `<rect class="tint fade" x="88" y="26" width="64" height="44"/><g class="slide-right"><rect x="26" y="10" width="126" height="60"/></g><g class="slide-left"><rect x="88" y="26" width="126" height="66"/></g>`,
  forecast: line("M6 82 30 70 48 76 72 50 92 58 118 36 140 42") + `<path class="dash fade" d="M140 42 232 12M140 42 232 52"/><path class="tint fade" d="M140 42 232 12V52Z"/>`,
  candles: candles.map((row, i) => {
    const [y, h, low, high] = row.map((n) => +(n * 0.74).toFixed(1));
    const x = 14 + i * 28, up = i % 3 !== 2;
    return `<g class="rise" style="--i:${i}"><path d="M${x + 7} ${high}V${y}M${x + 7} ${(y + h).toFixed(1)}V${Math.max(low + 14, y + h + 6).toFixed(1)}"/><rect class="${up ? "solid" : ""}" x="${x}" y="${y}" width="14" height="${h}"/></g>`;
  }).join(""),
  allocation: [[0, 0.42, "solid-stroke"], [0.44, 0.24, "tint-stroke"], [0.7, 0.17, "mid-stroke"], [0.89, 0.09, "tint-stroke"]]
    .map(([start, len, cls], i) => `<circle class="ring ${cls}" style="--i:${i};--len:${len}" cx="120" cy="48" r="33" pathLength="1" transform="rotate(${-90 + start * 360} 120 48)"/>`).join(""),
  skyline: skyline.map(([x, y, w], i) => {
    let windows = "";
    for (let wy = y + 9; wy < 82; wy += 11) windows += `M${x + 6} ${wy}H${x + w - 6}`;
    return `<g class="rise" style="--i:${i}"><rect class="${i === 3 ? "solid" : ""}" x="${x}" y="${y}" width="${w}" height="${92 - y}"/><path class="${i === 3 ? "on-solid" : "faint"}" d="${windows}"/></g>`;
  }).join(""),
  growth: Array.from({ length: 11 }, (_, i) => {
    const h = 6 * Math.pow(1.27, i);
    return `<rect class="rise tint" style="--i:${i}" x="${8 + i * 20.6}" y="${(92 - h).toFixed(1)}" width="14" height="${h.toFixed(1)}"/>`;
  }).join("") + line("M15 80C90 76 170 62 224 14"),
};

export const graphic = (name) =>
  `<svg class="glyph" viewBox="0 0 240 96" aria-hidden="true">${graphics[name] ?? graphics.growth}<path class="ground" d="M0 92.5H240"/></svg>`;

// The market line behind "How it works". Always the same shape, climbing overall.
export function marketLine(points = 150) {
  let seed = 11, drift = 0;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ys = Array.from({ length: points }, (_, i) => {
    const t = i / (points - 1);
    drift = drift * 0.86 + (random() - 0.5) * 13;
    return +(86 - 74 * Math.pow(t, 1.25) + drift * (1 - t * 0.4) + Math.sin(t * 13) * 3.2).toFixed(2);
  }).map((y) => Math.min(96, Math.max(4, y)));
  const d = ys.map((y, i) => `${i ? "L" : "M"}${((i / (points - 1)) * 1000).toFixed(1)} ${y}`).join("");
  const svg = (inner) => `<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
  return `<div class="market" data-line="${ys.join(" ")}">${svg(`<path d="${d}"/>`)}<div class="market-lit">${svg(`<linearGradient id="market-fade" x2="0" y2="1"><stop stop-color="#c4203a" stop-opacity=".42"/><stop offset="1" stop-color="#c4203a" stop-opacity="0"/></linearGradient><path class="market-fill" fill="url(#market-fade)" d="${d}V100H0Z"/><path d="${d}"/>`)}</div><i class="market-head"></i></div>`;
}
