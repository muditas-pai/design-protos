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

const N = 7, W = 30, D = 17, GX = 6, GY = 6, LX = 84, LW = 52, LD = 5, LG = 3.2;
const CELL = (i) => [(i % 2) * (W + GX), Math.floor(i / 2) * (D + GY)];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.0);
  fit(C, [[0, 0, 0], [2 * W + GX, 4 * D + 3 * GY, 0], [LX + LW, 0, 0], [LX, N * (LD + LG), 0], [30, 30, 14]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  // the outline's guide: a spine and its row ticks, dashed, before anything lands on it
  let guide = seg(P(LX - 6, 0, 0), P(LX - 6, N * (LD + LG) - LG, 0));
  for (let i = 0; i < N; i++) guide += seg(P(LX - 6, i * (LD + LG) + LD / 2, 0), P(LX - 2, i * (LD + LG) + LD / 2, 0));
  mk("path", { class: "dash nf", d: guide }, g);
  const items = [];
  for (let i = 0; i < N; i++) items.push({ el: solid(g), f: mk("path", { class: "fine" }, g) });

  let pace = value, t = 0, over = false;
  const REST = 0.55, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.86) / 0.14, 0, 1));
    let n = 0, cur = -1;
    items.forEach((it, i) => {
      const p = E(clamp((f - 0.03 - i * 0.11) / 0.16, 0, 1)) * (1 - back);
      if (p > 0.5) n++;
      if (p > 0.001 && p < 0.999 && !back) cur = i;
      const [cx, cy] = CELL(i), tx = LX, ty = i * (LD + LG);
      const x = lerp(cx, tx, p), y = lerp(cy, ty, p), w = lerp(W, i === 0 ? LW : LW - 10 - (i % 3) * 6, p), d = lerp(D, LD, p);
      const z = Math.sin(Math.PI * p) * 12;
      slab(P, front, it.el, x, y, x + w, y + d, z, z + 1.4, lerp(2, 2.4, p));
      const F = boxFaces(P, x, y, z, x + w, y + d, z + 1.4).top;
      it.f.setAttribute("d", p < 0.5 ? F.line(3, 4, 15, 4) + F.line(3, 7.5, 11, 7.5) + F.rect(17, 3, W - 3, D - 3, 0.8) : F.ring(2.6, d / 2, 1, 8));
      it.el.sil.classList.toggle("hi", i === cur);
    });
    if (cur >= 0) { g.appendChild(items[cur].el.g); g.appendChild(items[cur].f); }
    if (over) read.textContent = n + " of " + N;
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
  name: "outline",
  means: "Seven slide tiles in a grid; one at a time each folds into a line of an outline beside them.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
