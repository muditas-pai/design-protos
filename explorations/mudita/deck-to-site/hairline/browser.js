/**
 * Browser: a browser window standing on the desk, its page laid out on the
 * glass. The sections come forward out of the window one after another, nav,
 * hero, picture, cards, the one moving bright; then they settle back flush.
 * The window carries its toolbar, three lights and an address field. The
 * pointer slows it; the read-out names the section coming forward. The slider
 * is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, EASE_LIFT,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces,
} = HL;

const W = 120, H = 86, T = 4, TB = 10;
/** [name, x0, z0, x1, z1, depth, detail] on the window's face; z runs up from the window's foot. */
const SEC = [
  ["nav", 6, H - TB - 10, W - 6, H - TB - 3, 2.5, (F, w, h) => F.front.rect(3, 2, 10, h - 2, 1) + F.front.line(w - 34, h / 2, w - 24, h / 2) + F.front.line(w - 20, h / 2, w - 10, h / 2)],
  ["hero", 6, 34, 60, H - TB - 14, 4, (F, w) => F.front.line(4, 5, w - 8, 5) + F.front.line(4, 10, w - 14, 10) + F.front.line(4, 15, w - 22, 15) + F.front.rect(4, 22, 20, 27, 2.4)],
  ["picture", 66, 34, W - 6, H - TB - 14, 6, (F, w, h) => F.front.line(3, h - 5, 14, h - 16) + F.front.line(14, h - 16, 22, h - 9) + F.front.line(22, h - 9, 34, h - 22) + F.front.line(34, h - 22, w - 3, h - 6) + F.front.ring(w - 9, 8, 3.2, 16)],
  ["card 1", 6, 8, 40, 28, 3, (F, w) => F.front.rect(3, 3, w - 3, 10, 1) + F.front.line(3, 14, w - 8, 14)],
  ["card 2", 43, 8, 77, 28, 3, (F, w) => F.front.rect(3, 3, w - 3, 10, 1) + F.front.line(3, 14, w - 8, 14)],
  ["card 3", 80, 8, W - 6, 28, 3, (F, w) => F.front.rect(3, 3, w - 3, 10, 1) + F.front.line(3, 14, w - 8, 14)],
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[0, 0, 0], [W, T + 14, 0], [0, T + 14, H], [W, 0, H], [0, 0, H]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  // The window: a slab standing on a narrow foot.
  const [f0, f1] = rings(W / 2 - 26, -6, W / 2 + 26, T + 12, 4, 1.2);
  put(solid(g), prism(P, front, f0, f1, -4, 0));
  const [o, i] = rings(0, 0, W, T, 2, 0.8);
  put(solid(g), prism(P, front, o, i, 0, H));
  const F = boxFaces(P, 0, 0, 0, W, T, H);
  mk("path", { class: "fine", d: F.front.line(2, TB, W - 2, TB) + F.front.ring(6, TB / 2, 1.6, 12) + F.front.ring(11, TB / 2, 1.6, 12) + F.front.ring(16, TB / 2, 1.6, 12) + F.front.rect(28, 2.5, W - 28, TB - 2.5, 2.4) }, g);
  mk("path", { class: "hatch", d: F.side.hatch(0.6, 2, T - 0.6, H - 2, 2.8, 90) }, g);
  const secs = SEC.map(() => ({ el: solid(g), f: mk("path", { class: "fine" }, g) }));

  let pace = value, t = 0, over = false;
  const REST = 0.7, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.84) / 0.14, 0, 1));
    let moving = "";
    secs.forEach((s, k) => {
      const [name, x0, z0, x1, z1, d, det] = SEC[k];
      const p = E(clamp((f - 0.04 - k * 0.1) / 0.2, 0, 1)) * (1 - back), y1 = T + Math.max(0.3, d * 1.8 * p);
      if (p > 0.02 && p < 0.98 && !back) moving = name;
      const [r0, r1] = rings(x0, T, x1, y1, 1.4, Math.min(0.6, (y1 - T) / 2.5));
      put(s.el, prism(P, front, r0, r1, z0, z1));
      s.f.setAttribute("d", p > 0.4 ? det(boxFaces(P, x0, T, z0, x1, y1, z1), x1 - x0, z1 - z0) : "");
      s.el.sil.classList.toggle("hi", name === moving || (!moving && k === 2));
    });
    if (over) read.textContent = moving || (back ? "settle" : "page");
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
  name: "browser",
  means: "A browser window whose page sections come forward off the glass in turn, then settle back.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
