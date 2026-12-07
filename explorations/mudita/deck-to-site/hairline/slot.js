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

const LW = 92, LD = 48, SX0 = 50, SY0 = 6, SX1 = 86, SY1 = 42, TW = 22, TD = 17, TY = 62;
const N = 5, TRY = [3, 0, 2];
/** five abstract images, each its own pattern, drawn on a face in its own units */
const ART = [
  (F, w, d) => F.ring(w / 2, d / 2, d * 0.38, 28) + F.ring(w / 2, d / 2, d * 0.24, 24) + F.ring(w / 2, d / 2, d * 0.1, 16),
  (F, w, d) => F.hatch(1.5, 1.5, w - 1.5, d - 1.5, Math.max(2, d / 6), 35),
  (F, w, d) => { let s = ""; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s += F.ring(w * (0.18 + i * 0.21), d * (0.25 + j * 0.25), d * 0.06, 10); return s; },
  (F, w, d) => F.rect(w * 0.12, d * 0.18, w * 0.52, d * 0.82, 1) + F.ring(w * 0.72, d * 0.38, d * 0.2, 22) + F.line(w * 0.56, d * 0.82, w * 0.9, d * 0.82),
  (F, w, d) => { let s = ""; for (let k = 0; k < 5; k++) { const v = d * (0.2 + k * 0.15); s += F.line(w * 0.1, v, w * (0.35 + 0.1 * (k % 3)), v); } return s + F.rect(w * 0.6, d * 0.2, w * 0.9, d * 0.8, 1); },
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.0);
  fit(C, [[0, 0, 0], [LW, LD, 0], [LW, 0, 0], [0, TY + TD, 0], [N * (TW + 4), TY + TD, 0], [SX0, SY0, 22]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const lay = solid(g);
  slab(P, front, lay, 0, 0, LW, LD, 0, 2, 4);
  const L = boxFaces(P, 0, 0, 0, LW, LD, 2).top;
  mk("path", { class: "fine", d: L.line(6, 9, 38, 9) + L.line(6, 14, 32, 14) + L.line(6, 22, 40, 22) + L.line(6, 26, 36, 26) + L.line(6, 30, 30, 30) + L.rect(6, 36, 22, 41, 2.4) }, g);
  mk("path", { class: "dash nf", d: poly([P(SX0, SY0, 2), P(SX1, SY0, 2), P(SX1, SY1, 2), P(SX0, SY1, 2)]) }, g);
  const tiles = [];
  for (let i = 0; i < N; i++) tiles.push({ el: solid(g), f: mk("path", { class: "fine" }, g) });

  let pace = value, t = 0, over = false;
  const REST = 0.8, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    // three tries: in and out, in and out, in and stays
    const go = (a, b) => E(clamp((f - a) / (b - a), 0, 1));
    const pos = [go(0.04, 0.18) * (1 - go(0.28, 0.4)), go(0.4, 0.52) * (1 - go(0.6, 0.7)), go(0.7, 0.84) * (1 - go(0.92, 1))];
    let inSlot = -1, fly = -1;
    tiles.forEach((tl, i) => {
      const k = TRY.indexOf(i), p = k < 0 ? 0 : pos[k];
      const x0 = i * (TW + 4), box = [x0, TY, x0 + TW, TY + TD].map((v, j) => lerp(v, [SX0, SY0, SX1, SY1][j], p));
      const z = 2 + Math.sin(Math.PI * p) * 14 + p * 0.4;
      if (p > 0.98) inSlot = i;
      if (p > 0.01 && p < 0.98) fly = i;
      slab(P, front, tl.el, box[0], box[1], box[2], box[3], k < 0 || p < 0.01 ? 0 : z - 1.4, k < 0 || p < 0.01 ? 1.4 : z, 1.6);
      tl.f.setAttribute("d", ART[i](boxFaces(P, box[0], box[1], 0, box[2], box[3], k < 0 || p < 0.01 ? 1.4 : z).top, box[2] - box[0], box[3] - box[1]));
      tl.el.sil.classList.toggle("hi", i === inSlot && f > 0.8);
    });
    [inSlot, fly].forEach((i) => { if (i >= 0) { g.appendChild(tiles[i].el.g); g.appendChild(tiles[i].f); } });
    if (over) read.textContent = inSlot < 0 ? "choosing" : f > 0.8 ? "fits" : "trying " + (inSlot + 1);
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
  name: "slot",
  means: "A layout with its copy set and one image slot open; image options are tried in the slot one after another until one fits.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
