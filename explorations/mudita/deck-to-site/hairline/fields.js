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

const W = 70, D = 92, FX0 = 8, FX1 = 62, FIELDS = [12, 28, 44];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.95);
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [W / 2, 70, 34]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const card = solid(g);
  slab(P, front, card, 0, 0, W, D, 0, 2, 5);
  const T = boxFaces(P, 0, 0, 0, W, D, 2).top;
  mk("path", { class: "fine", d: FIELDS.map((v) => T.line(FX0, v - 4, FX0 + 14, v - 4)).join("") }, g);
  const fields = FIELDS.map(() => ({ el: solid(g), f: mk("path", { class: "fine" }, g) }));
  const box = solid(g), tick = mk("path", { class: "fine nf" }, g);
  const btn = solid(g), sent = solid(g);

  let pace = value, t = 0, over = false;
  const REST = 0.62, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.9) / 0.1, 0, 1));
    let step = "fields";
    fields.forEach((fl, i) => {
      const v = FIELDS[i], p = clamp((f - 0.04 - i * 0.12) / 0.12, 0, 1) * (1 - back);
      slab(P, front, fl.el, FX0, v, FX1, v + 9, 2, 3, 2);
      const F = boxFaces(P, FX0, v, 2, FX1, v + 9, 3).top;
      fl.f.setAttribute("d", p > 0 ? F.line(4, 4.5, 4 + (36 - i * 8) * p, 4.5) : "");
      fl.el.sil.classList.toggle("hi", p > 0 && p < 1);
    });
    const tk = clamp((f - 0.42) / 0.06, 0, 1) * (1 - back);
    slab(P, front, box, FX0, 58, FX0 + 7, 65, 2, 3, 1.4);
    const B2 = boxFaces(P, FX0, 58, 2, FX0 + 7, 65, 3).top;
    tick.setAttribute("d", tk > 0 ? B2.line(1.6, 3.6, 3, 5.2) + B2.line(3, 5.2, 5.6, 1.8) : "");
    tick.classList.toggle("hi", tk > 0 && f < 0.5);
    const press = f > 0.5 && f < 0.58 ? Math.sin(Math.PI * (f - 0.5) / 0.08) : 0;
    slab(P, front, btn, FX0, 72, FX0 + 30, 82, 2, 5 - press * 2.4, 5);
    btn.sil.classList.toggle("hi", f > 0.48 && f < 0.6);
    const fly = E(clamp((f - 0.58) / 0.26, 0, 1)) * (1 - back);
    if (fly > 0.01) { const z = 5 + fly * 30, x = FX0 + 4 + fly * 26; slab(P, front, sent, x, 72 - fly * 10, x + 18, 72 - fly * 10 + 12, z, z + 2, 2); sent.sil.classList.add("hi"); } else put(sent, { sil: "", crease: "" });
    if (f > 0.42) step = f < 0.5 ? "consent" : f < 0.58 ? "send" : "sent";
    if (over) read.textContent = step;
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
  name: "fields",
  means: "A form card: each field fills in turn, the box ticks, the button presses, and the request lifts off as a tile.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
