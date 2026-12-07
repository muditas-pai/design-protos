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

const W = 110, D = 64;
const TREND = [[8, 54], [22, 50], [34, 52], [48, 44], [62, 40], [76, 30], [90, 24], [102, 14]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.05);
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [70, 8, 22]], 200, 170);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const card = solid(g);
  slab(P, front, card, 0, 0, W, D, 0, 2, 5);
  const T = boxFaces(P, 0, 0, 0, W, D, 2).top;
  mk("path", { class: "dash nf", d: T.line(6, 60, W - 6, 60) }, g);
  const quote = mk("path", { class: "fine" }, g), mark = solid(g), stat = solid(g), sf = mk("path", { class: "fine" }, g), trend = mk("path", { class: "fine nf hi" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.8, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.88) / 0.12, 0, 1));
    const q = clamp((f - 0.04) / 0.28, 0, 1) * (1 - back), lines = [[18, 9, 56], [18, 15, 50], [18, 21, 44]];
    quote.setAttribute("d", lines.map(([u, v, e], i) => { const s = clamp(q * 3 - i, 0, 1); return s > 0 ? T.line(u, v, u + (e - u) * s, v) : ""; }).join("") + (q > 0 ? T.line(18, 28, 32, 28) : ""));
    const m = E(clamp(f / 0.12, 0, 1)) * (1 - back);
    slab(P, front, mark, 6, 7, 14, 15, 2, 2 + m * 3, 2);
    const s = E(clamp((f - 0.3) / 0.22, 0, 1)) * (1 - back);
    slab(P, front, stat, 66, 6, 102, 30, 2, 2 + s * 14, 4);
    const F = boxFaces(P, 66, 6, 2, 102, 30, 2 + s * 14);
    sf.setAttribute("d", s > 0.5 ? F.top.rect(6, 6, 22, 12, 1.4) + F.top.line(6, 17, 28, 17) : "");
    const tr = clamp((f - 0.52) / 0.3, 0, 1) * (1 - back), n = Math.max(1, tr * (TREND.length - 1));
    const pts = TREND.slice(0, Math.floor(n) + 1).map((p) => T.at(p[0], p[1]));
    if (n % 1 && Math.floor(n) + 1 < TREND.length) { const a = TREND[Math.floor(n)], b = TREND[Math.floor(n) + 1], k = n % 1; pts.push(T.at(lerp(a[0], b[0], k), lerp(a[1], b[1], k))); }
    trend.setAttribute("d", tr > 0.01 ? "M" + pts.map((p) => p.map((v) => v.toFixed(2)).join(" ")).join("L") : "");
    if (over) read.textContent = f < 0.3 ? "quote" : f < 0.52 ? "result" : "trend";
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
  name: "proof",
  means: "A case study card: the quote writes itself, a headline number rises beside it, and a trend line draws underneath.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
