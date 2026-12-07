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

const W = 64, X0 = 0;
/** sections: [name, y0, y1, height, from (-1 left, 1 right), detail] */
const SEC = [
  ["nav", 0, 8, 2, -1, (F, w, d) => F.rect(3, 2, 10, d - 2, 1) + F.line(w - 24, d / 2, w - 16, d / 2) + F.line(w - 12, d / 2, w - 4, d / 2)],
  ["hero", 11, 37, 4, 1, (F, w, d) => F.line(4, 5, 30, 5) + F.line(4, 10, 24, 10) + F.rect(4, d - 8, 16, d - 4, 2) + F.rect(36, 4, w - 4, d - 4, 1.2)],
  ["cards", 40, 56, 3, -1, (F, w, d) => F.rect(3, 3, 20, d - 3, 1) + F.rect(23, 3, 41, d - 3, 1) + F.rect(44, 3, w - 3, d - 3, 1)],
  ["quote", 59, 71, 2.4, 1, (F, w, d) => F.line(6, 5, w - 10, 5) + F.line(6, 9, w - 22, 9)],
  ["footer", 74, 82, 1.6, -1, (F, w, d) => F.line(4, d / 2, 22, d / 2) + F.rect(w - 18, 2, w - 4, d - 2, 2)],
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.9);
  fit(C, [[-30, 0, 0], [W + 30, 82, 0], [W + 30, 0, 0], [-30, 82, 0], [0, 0, 8]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  let guide = "";
  SEC.forEach(([, y0, y1]) => { guide += poly([P(X0, y0, 0), P(X0 + W, y0, 0), P(X0 + W, y1, 0), P(X0, y1, 0)]); });
  mk("path", { class: "dash nf", d: guide }, g);
  const secs = SEC.map(() => ({ el: solid(g), f: mk("path", { class: "fine" }, g) }));

  let pace = value, t = 0, over = false;
  const REST = 0.7, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.84) / 0.16, 0, 1));
    let cur = "";
    secs.forEach((s, i) => {
      const [name, y0, y1, h, side, det] = SEC[i];
      const p = E(clamp((f - 0.04 - i * 0.13) / 0.22, 0, 1)), q = p * (1 - back);
      if (p > 0.001 && p < 0.999) cur = name;
      const x = X0 + side * (1 - q) * 60, z = (1 - q) * 6;
      slab(P, front, s.el, x, y0, x + W, y1, z, z + h, 2);
      s.f.setAttribute("d", q > 0.02 ? det(boxFaces(P, x, y0, z, x + W, y1, z + h).top, W, y1 - y0) : "");
      s.el.sil.classList.toggle("hi", name === cur);
    });
    if (over) read.textContent = cur || (back ? "clear" : "page");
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
  name: "dock",
  means: "A page's column waits as a dashed outline; sections slide in from either side and dock into it, top to bottom.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
