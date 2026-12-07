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

const N = 7, W = 72, D = 40.5, GAP = 9;
const lay = (F) => F.top.line(6, 7, 30, 7) + F.top.line(6, 12, 24, 12) + F.top.line(6, 16, 20, 16) + F.top.rect(40, 6, W - 6, D - 6, 1.4);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.0);
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [0, 0, (N - 1) * GAP + 2]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const planes = [];
  for (let i = 0; i < N; i++) planes.push({ el: solid(g), f: mk("path", { class: "fine" }, g) });
  const scan = mk("path", { class: "fine nf hi" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.45, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    const fold = f < 0.62 ? 0 : f < 0.8 ? E((f - 0.62) / 0.18) : f < 0.9 ? 1 : 1 - E((f - 0.9) / 0.1);
    const gap = lerp(GAP, 1.8, fold), sz = clamp((f - 0.04) / 0.54, 0, 1) * (N - 1) * GAP;
    let at = 0;
    planes.forEach((p, i) => {
      const z = i * gap, done = i * GAP <= sz && f < 0.9;
      if (done) at = i + 1;
      slab(P, front, p.el, 0, 0, W, D, z, z + 1.2, 2.4);
      p.f.setAttribute("d", done ? lay(boxFaces(P, 0, 0, z, W, D, z + 1.2)) : "");
      g.appendChild(p.el.g); g.appendChild(p.f);
      if (i * GAP <= sz) g.appendChild(scan);
    });
    const zs = f < 0.6 ? sz * (gap / GAP) + 1.4 : -99;
    scan.setAttribute("d", zs > 0 ? poly([P(-4, -4, zs), P(W + 4, -4, zs), P(W + 4, D + 4, zs), P(-4, D + 4, zs)]) : "");
    if (over) read.textContent = at + " of " + N;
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
  name: "layers",
  means: "Seven slides as an exploded stack of planes; a scan passes up through them, then the stack folds into one.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
