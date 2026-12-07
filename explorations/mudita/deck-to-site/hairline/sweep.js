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

const W = 110, D = 70;
/** elements on the card: [x0, y0, x1, y1, height themed, radius plain, radius themed] */
const EL = [
  [8, 8, 22, 22, 3, 1, 7], [28, 10, 70, 14, 1.6, 0.5, 2], [28, 17, 56, 20, 1.6, 0.5, 1.5],
  [8, 30, 102, 44, 2.2, 1, 3], [8, 50, 42, 62, 4, 1, 6], [48, 50, 82, 62, 2.4, 1, 6],
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.05);
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [W / 2, D / 2, 12]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const card = solid(g);
  slab(P, front, card, 0, 0, W, D, 0, 2, 5);
  const els = EL.map(() => solid(g));
  const line = mk("path", { class: "fine nf hi" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.7, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    const sx = E(clamp((f - 0.06) / 0.6, 0, 1)) * (W + 20) - 10, back = E(clamp((f - 0.84) / 0.16, 0, 1));
    let n = 0;
    els.forEach((el, i) => {
      const [x0, y0, x1, y1, h, r0, r1] = EL[i];
      const p = clamp((sx - x0) / Math.max(8, x1 - x0), 0, 1) * (1 - back), q = E(p);
      if (q > 0.5) n++;
      slab(P, front, el, x0, y0, x1, y1, 2, 2 + lerp(0.4, h, q), lerp(r0, r1, q));
    });
    line.setAttribute("d", f > 0.05 && f < 0.7 ? seg(P(sx, -4, 2.2), P(sx, D + 4, 2.2)) + seg(P(sx, D + 4, 2.2), P(sx, D + 4, 16)) : "");
    if (over) read.textContent = n + " themed";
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
  name: "sweep",
  means: "A plain wireframe card; a line sweeps across it, and behind it every element takes on the brand: it rises and rounds.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
