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

const W = 96, D = 64;
const RAT = [["hero", 92, 52], ["card", 52, 52], ["phone", 36, 60]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.2);
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [W / 2, D / 2, 10]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const ph = solid(g);
  slab(P, front, ph, 0, 0, W, D, 0, 2, 3);
  const T = boxFaces(P, 0, 0, 0, W, D, 2).top;
  mk("path", { class: "fine", d: T.line(4, D - 6, 26, 28) + T.line(26, 28, 40, 42) + T.line(40, 42, 62, 18) + T.line(62, 18, W - 4, D - 10) + T.ring(72, 16, 6, 24) }, g);
  mk("path", { class: "hatch", d: T.hatch(4, D - 16, W - 4, D - 4, 3.4, 30) }, g);
  const frame = solid(g), cr = mk("path", { class: "fine nf hi" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.4, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), s = f * 3, k = Math.floor(s) % 3, u = s - Math.floor(s);
    const a = RAT[k], b = RAT[(k + 1) % 3], m = E(clamp((u - 0.55) / 0.4, 0, 1));
    const w = lerp(a[1], b[1], m), d = lerp(a[2], b[2], m), cx = W / 2 + (k === 1 ? 10 * (1 - m) : 0), cy = D / 2;
    const x0 = cx - w / 2, y0 = cy - d / 2, x1 = cx + w / 2, y1 = cy + d / 2, z = 2.6, L = 7;
    const c = (x, y) => P(x, y, z);
    put(frame, { sil: "", crease: "" });
    cr.setAttribute("d", poly([c(x0, y0), c(x1, y0), c(x1, y1), c(x0, y1)])
      + seg(c(x0 - 2, y0 + L), c(x0 - 2, y0 - 2)) + seg(c(x0 - 2, y0 - 2), c(x0 + L, y0 - 2)) + seg(c(x1 + 2, y1 - L), c(x1 + 2, y1 + 2)) + seg(c(x1 + 2, y1 + 2), c(x1 - L, y1 + 2)));
    if (over) read.textContent = m > 0.5 ? b[0] : a[0];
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
  name: "ratios",
  means: "One photo and a crop frame that reshapes to each place it is used: wide for the hero, square for a card, tall for a phone.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
