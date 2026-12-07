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

const N = 5, W = 26, D = 34, G = 6;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.05);
  fit(C, [[0, 0, 0], [N * (W + G), D, 0], [N * (W + G), 0, 0], [0, D + 10, 0], [0, 0, 20]], 200, 170);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const cards = [];
  for (let i = 0; i < N; i++) cards.push({ el: solid(g), f: mk("path", { class: "fine" }, g), h: 0 });
  const pic = (F) => F.rect(3, 3, W - 3, 22, 1) + F.line(4, 20, 11, 12) + F.line(11, 12, 15, 16) + F.line(15, 16, 22, 8) + F.line(3, 27, W - 8, 27) + F.line(3, 30.5, W - 14, 30.5);

  let pace = value, t = 0, over = false;
  const REST = 0.5, rate = spring(1), E = EASE_LIFT;
  const ORDER = [1, 3, 2];

  function draw() {
    const f = t - Math.floor(t), s = f * 3, j = Math.floor(s), u = s - j;
    const a = ORDER[(Math.floor(t) * 3 + j) % 3], b = ORDER[(Math.floor(t) * 3 + j + 1) % 3], m = E(clamp((u - 0.5) / 0.4, 0, 1));
    cards.forEach((c, i) => {
      const up = (i === a ? 1 - m : 0) + (i === b ? m : 0), x0 = i * (W + G);
      const z = up * 14, y = up * 8;
      slab(P, front, c.el, x0, y, x0 + W, y + D, z, z + 1.6, 2.4);
      c.f.setAttribute("d", pic(boxFaces(P, x0, y, z, x0 + W, y + D, z + 1.6).top));
      c.el.sil.classList.toggle("hi", up > 0.5);
      c.key = x0 + y + z * 3;
    });
    cards.slice().sort((p, q) => p.key - q.key).forEach((c) => { g.appendChild(c.el.g); g.appendChild(c.f); });
    if (over) read.textContent = "image " + ((m > 0.5 ? b : a) + 1);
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
  name: "focus",
  means: "A row of image cards; the choice moves along it, the chosen card coming forward and the others easing back.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
