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

const S = 24, H = 7, N = 6, BX = 0, AX = 40, ARR = 3;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.1);
  fit(C, [[-6, -6, 0], [AX + S + 6, S + 6, 0], [AX + S + 6, -6, 0], [-6, S + 6, 0], [0, 0, N * H + 4]], 200, 172);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const base = solid(g);
  slab(P, front, base, -6, -6, AX + S + 6, S + 6, -2, 0, 5);
  const BF = boxFaces(P, -6, -6, -2, AX + S + 6, S + 6, 0).top;
  mk("path", { class: "dash nf", d: BF.line(S + 12, 6, S + 12, S + 6) }, g);
  const before = [], after = [];
  for (let i = 0; i < N; i++) before.push(solid(g));
  for (let i = 0; i < N; i++) after.push(solid(g));
  const guide = mk("path", { class: "dash nf" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.6, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.86) / 0.14, 0, 1));
    const up = E(clamp((f - 0.02) / 0.24, 0, 1)), drop = E(clamp((f - 0.36) / 0.26, 0, 1)) * (1 - back);
    const col = (blocks, x, total, hiFirst) => blocks.forEach((b, i) => {
      const z0 = i * H, z1 = Math.min(z0 + H - 0.8, total);
      if (z1 <= z0 + 0.2) put(b, { sil: "", crease: "" }); else slab(P, front, b, x, 0, x + S, S, z0, z1, 3);
      b.sil.classList.toggle("hi", hiFirst && i === 0);
    });
    col(before, BX, N * H * up, false);
    col(after, AX, N * H * up * (1 - 0.86 * drop), true);
    guide.setAttribute("d", f > 0.36 && f < 0.86 ? seg(P(AX - 4, 0, N * H), P(AX + S + 4, 0, N * H)) : "");
    if (over) read.textContent = f < 0.36 ? "before" : "after";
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
  name: "compare",
  means: "Before and after: two columns of blocks side by side; the after column drops to a fraction while the before one holds.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
