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

const W = 40, D = 28, CARDS = [[0, 0], [30, 36], [60, 72]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.85);
  fit(C, [[0, 0, 0], [60 + W, 72 + D, 0], [60 + W, 0, 0], [0, 72 + D, 0], [60, 72, 16]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const path = mk("path", { class: "dash nf" }, g);
  const cards = CARDS.map(() => ({ el: solid(g), f: mk("path", { class: "fine" }, g) }));
  const det = [
    (F) => F.line(5, 6, 26, 6) + F.line(5, 11, 20, 11) + F.ring(32, 9, 3, 14) + F.line(30, 7, 34, 11),
    (F) => F.line(5, 6, 26, 6) + F.line(5, 11, 22, 11) + F.rect(5, 16, 34, 23, 1.4),
    (F) => F.rect(5, 5, 20, 12, 1.4) + F.line(5, 17, 32, 17) + F.line(5, 21, 24, 21),
  ];

  let pace = value, t = 0, over = false;
  const REST = 0.8, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.86) / 0.14, 0, 1));
    let n = 0;
    cards.forEach((c, i) => {
      const p = E(clamp((f - 0.04 - i * 0.2) / 0.2, 0, 1)) * (1 - back);
      if (p > 0.5) n = i + 1;
      const [x, y] = CARDS[i], z = (1 - p) * 10, h = i === 2 ? 2 + p * 8 : 2;
      slab(P, front, c.el, x, y, x + W, y + D, z, z + h, 4);
      c.f.setAttribute("d", p > 0.3 ? det[i](boxFaces(P, x, y, z, x + W, y + D, z + h).top) : "");
      c.el.sil.classList.toggle("hi", i === 2);
    });
    const r = clamp((f - 0.1) / 0.5, 0, 1) * (1 - back);
    const a = [W / 2, D / 2], b = [30 + W / 2, 36 + D / 2], c = [60 + W / 2, 72 + D / 2];
    const pts = r < 0.5 ? [a, [lerp(a[0], b[0], r * 2), lerp(a[1], b[1], r * 2)]] : [a, b, [lerp(b[0], c[0], r * 2 - 1), lerp(b[1], c[1], r * 2 - 1)]];
    path.setAttribute("d", r > 0.01 ? "M" + pts.map((p) => P(p[0], p[1], 0).map((v) => v.toFixed(2)).join(" ")).join("L") : "");
    if (over) read.textContent = ["", "problem", "fix", "result"][n] || "start";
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
  name: "story",
  means: "Three cards laid along a path, problem, fix and result, joined by a dashed line; the result card rises with its number.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
