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

const W = 70, D = 92, PARTS = [[8, 8, 30, 12, 0.8], [8, 14, 62, 23, 2], [8, 30, 30, 34, 0.8], [8, 36, 62, 45, 2], [8, 52, 30, 56, 0.8], [8, 58, 62, 72, 2], [8, 78, 38, 87, 4]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.95);
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [0, 0, 22]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const card = solid(g);
  slab(P, front, card, 0, 0, W, D, 0, 2, 5);
  const T = boxFaces(P, 0, 0, 0, W, D, 2).top;
  mk("path", { class: "dash nf", d: PARTS.map(([a, b, c, d]) => T.rect(a, b, c, d, 1.4)).join("") }, g);
  const parts = PARTS.map(() => solid(g));

  let pace = value, t = 0, over = false;
  const REST = 0.8, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.88) / 0.12, 0, 1));
    let cur = -1;
    parts.forEach((p, i) => {
      const [x0, y0, x1, y1, h] = PARTS[i], q = E(clamp((f - 0.04 - i * 0.1) / 0.16, 0, 1)) * (1 - back);
      if (q > 0.01 && q < 0.99) cur = i;
      if (q < 0.01) { put(p, { sil: "", crease: "" }); return; }
      const z = 2 + (1 - q) * 22;
      slab(P, front, p, x0, y0, x1, y1, z, z + h, i === 6 ? 5 : 1.6);
      p.sil.classList.toggle("hi", i === cur || (cur < 0 && i === 6));
    });
    if (over) read.textContent = cur < 0 ? "form" : cur === 6 ? "button" : cur % 2 ? "input" : "label";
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
  name: "assemble",
  means: "A form putting itself together: labels and inputs drop onto the card in order, and the submit button rises last.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
