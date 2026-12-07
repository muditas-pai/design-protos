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

const S = 22, G = 8;
/** each tile's token: [kind, height, radius share, width share] */
const TOK = [
  ["colour", 10, 1, 1], ["colour", 7, 1, 1], ["colour", 5, 1, 1],
  ["type", 4, 0.2, 1], ["type", 4, 0.2, 0.72], ["type", 4, 0.2, 0.48],
  ["radius", 3, 0.05, 1], ["radius", 3, 0.25, 1], ["radius", 3, 0.5, 1],
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.3);
  fit(C, [[0, 0, 0], [3 * S + 2 * G, 3 * S + 2 * G, 0], [3 * S + 2 * G, 0, 0], [0, 3 * S + 2 * G, 0], [0, 0, 14]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const tiles = TOK.map(() => ({ el: solid(g), f: mk("path", { class: "fine" }, g) }));

  let pace = value, t = 0, over = false;
  const REST = 0.6, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.84) / 0.16, 0, 1));
    let row = "";
    tiles.forEach((tl, i) => {
      const [kind, h, rs, ws] = TOK[i], r = Math.floor(i / 3), c = i % 3;
      // rows settle in turn, each tile in its row a little after the one before
      const p = E(clamp((f - 0.04 - r * 0.2 - c * 0.05) / 0.22, 0, 1)) * (1 - back);
      if (p > 0.05 && p < 0.95) row = kind;
      const x0 = c * (S + G), y0 = r * (S + G);
      const w = lerp(S, S * ws, p), d = kind === "type" ? lerp(S, 8, p) : S, rad = lerp(2, S * rs, p);
      const yy = y0 + (S - d) / 2;
      slab(P, front, tl.el, x0, yy, x0 + w, yy + d, 0, lerp(1.2, h, p), rad);
      const F = boxFaces(P, x0, yy, 0, x0 + w, yy + d, lerp(1.2, h, p)).top;
      tl.f.setAttribute("d", kind === "colour" && p > 0.6 ? F.ring(w / 2, d / 2, w * 0.3, 24) : "");
      tl.el.sil.classList.toggle("hi", i === 0);
    });
    if (over) read.textContent = row || (back ? "reset" : "tokens");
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
  name: "tokens",
  means: "Nine plain tiles settle into a brand's tokens: colours as discs, a type scale as bars, corner radii as squares.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
