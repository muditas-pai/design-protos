const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, lerp, EASE_LIFT, seg, poly,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces,
} = HL;

/** A rounded slab from (x0, y0, z0) to (x1, y1, z1), written into a solid. */
const slab = (P, front, el, x0, y0, x1, y1, z0, z1, r = 2) => {
  const b = Math.max(0.3, Math.min(0.9, (x1 - x0) / 2 - 0.2, (y1 - y0) / 2 - 0.2));
  const [o, i] = rings(x0, y0, x1, y1, r, b);
  put(el, prism(P, front, o, i, z0, Math.max(z1, z0 + 0.3)));
};

const CW = 62, CD = 42, TX = 72, N = 5, SW = 9.2, SG = 1.6;
const TONE = [0, 4.6, 3.2, 2.2, 1.4];
/** the specimen's strokes, in the type card's own units: a capital A, a crossbar, and a lowercase a */
const ring = (cx, cy, r, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * (k / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const STROKES = [[[5, 34], [13.5, 8], [22, 34]], [[8.6, 25], [18.4, 25]], ring(31, 28.5, 5.6, -Math.PI * 0.15, Math.PI * 1.85), [[36.6, 21], [36.6, 34]]];
const len = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
function part(pts, s) {
  let left = s * len(pts);
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left >= l) { out.push(b); left -= l; continue; }
    out.push([lerp(a[0], b[0], l ? left / l : 0), lerp(a[1], b[1], l ? left / l : 0)]);
    break;
  }
  return out;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.45);
  fit(C, [[0, 0, 0], [TX + 58, CD, 0], [TX + 58, 0, 0], [0, CD, 0], [0, 0, 10]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  // two cards: the palette, then the type
  const pc = solid(g), tc = solid(g);
  slab(P, front, pc, 0, 0, CW, CD, 0, 2, 4);
  slab(P, front, tc, TX, 0, TX + 58, CD, 0, 2, 4);
  const swatches = [];
  for (let i = 0; i < N; i++) swatches.push({ el: solid(g), h: mk("path", { class: "hatch" }, g) });
  const spec = mk("path", { class: "fine nf" }, g);
  const bars = [0, 1, 2].map(() => solid(g));
  const TF = boxFaces(P, TX, 0, 0, TX + 58, CD, 2).top;

  let pace = value, t = 0, over = false;
  const REST = 0.8, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.88) / 0.12, 0, 1));
    swatches.forEach((s, i) => {
      const p = E(clamp((f - 0.04 - i * 0.05) / 0.2, 0, 1)) * (1 - back);
      const x0 = 5 + i * (SW + SG), h = 2 + p * (3 + i * 0.6);
      slab(P, front, s.el, x0, 7, x0 + SW, CD - 7, 2, h, 2);
      const F = boxFaces(P, x0, 7, 2, x0 + SW, CD - 7, h).top;
      s.h.setAttribute("d", TONE[i] && p > 0.4 ? F.hatch(1, 1, SW - 1, CD - 15, TONE[i], 45) : "");
      s.el.sil.classList.toggle("hi", i === 3);
    });
    const w = clamp((f - 0.3) / 0.28, 0, 1) * (1 - back), total = STROKES.reduce((a, s) => a + len(s), 0);
    let left = w * total, d = "";
    STROKES.forEach((s) => { const l = len(s); if (left > 0) { const q = part(s, clamp(left / l, 0, 1)); d += "M" + q.map((p) => TF.at(p[0], p[1]).map((v) => v.toFixed(2)).join(" ")).join("L"); } left -= l; });
    spec.setAttribute("d", d);
    bars.forEach((b, i) => {
      const p = E(clamp((f - 0.56 - i * 0.06) / 0.2, 0, 1)) * (1 - back), y0 = 9 + i * 9, bw = [14, 11, 8][i];
      slab(P, front, b, TX + 42, y0, TX + 42 + bw, y0 + [5, 4, 3][i], 2, 2 + p * [4, 2.6, 1.4][i], 1.4);
    });
    if (over) read.textContent = f < 0.3 ? "palette" : f < 0.56 ? "specimen" : f < 0.88 ? "type scale" : "reset";
  }
  const B = register(stage, (dt) => {
    if (reducedMotion()) { t = REST; draw(); return false; }
    stepS(rate, dt);
    t += dt * pace * rate.x;
    draw();
    return true;
  });
  bag.add(B.unregister);
  bag.add(pointer(stage, {
    move: () => { over = true; rate.t = 0.3; B.wake(); },
    leave: () => { over = false; rate.t = 1; read.textContent = "rest"; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { pace = v; B.wake(); }, destroy: bag.dispose };
}

hairline({
  name: "palette",
  means: "A brand's palette and its type: five swatches rise from light to dark, a specimen draws itself, and a type scale steps down.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
