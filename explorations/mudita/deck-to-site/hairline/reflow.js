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

/** blocks: [wide x0, y0, x1, y1] and [narrow x0, y0, x1, y1] */
const WIDE = [[6, 6, 114, 14], [6, 20, 58, 50], [62, 20, 114, 50], [6, 56, 40, 76], [44, 56, 78, 76], [82, 56, 114, 76]];
const NARROW = [[6, 6, 40, 12], [6, 16, 40, 34], [6, 38, 40, 56], [6, 60, 40, 72], [6, 76, 40, 88], [6, 92, 40, 104]];
const HGT = [1.6, 3, 4, 2.4, 2.4, 2.4];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.7);
  fit(C, [[0, 0, 0], [120, 82, 0], [120, 0, 0], [0, 110, 0], [46, 110, 0], [0, 0, 8]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const frame = solid(g), blocks = WIDE.map(() => solid(g));

  let pace = value, t = 0, over = false;
  const REST = 0.55, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    const m = f < 0.12 ? 0 : f < 0.44 ? E((f - 0.12) / 0.32) : f < 0.76 ? 1 : 1 - E((f - 0.76) / 0.22);
    slab(P, front, frame, 0, 0, lerp(120, 46, m), lerp(82, 110, m), 0, 2, lerp(5, 8, m));
    blocks.forEach((b, i) => {
      const d = clamp(m * 1.6 - i * 0.12, 0, 1), q = E(d), a = WIDE[i], n = NARROW[i];
      const box = a.map((v, j) => lerp(v, n[j], m < 1 && m > 0 ? q : m));
      slab(P, front, b, box[0], box[1], box[2], box[3], 2, 2 + HGT[i], 2);
      b.sil.classList.toggle("hi", i === 1);
    });
    frame.sil.classList.remove("hi");
    if (over) read.textContent = m > 0.98 ? "phone" : m < 0.02 ? "desktop" : "reflowing";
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
  name: "reflow",
  means: "A page's blocks reflowing as it narrows: a wide layout folds into a single phone column, then opens out again.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
