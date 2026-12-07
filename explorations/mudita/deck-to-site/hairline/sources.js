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

const SRC = [[0, 0], [0, 34], [0, 68]], SW = 34, SD = 26, AX = 72, AY = 24, AW = 50, AD = 50;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.9);
  fit(C, [[0, 0, 0], [AX + AW, AY + AD, 0], [AX + AW, 0, 0], [0, 68 + SD, 0], [AX, AY, 26]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  SRC.forEach(([x, y]) => {
    const s = solid(g);
    slab(P, front, s, x, y, x + SW, y + SD, 0, 1.6, 3);
    const F = boxFaces(P, x, y, 0, x + SW, y + SD, 1.6).top;
    mk("path", { class: "fine", d: F.line(4, 5, 24, 5) + F.line(4, 10, 28, 10) + F.line(4, 15, 20, 15) + F.line(4, 20, 26, 20) }, g);
  });
  const ans = solid(g), af = mk("path", { class: "fine" }, g);
  const chips = SRC.map(() => solid(g));

  let pace = value, t = 0, over = false;
  const REST = 0.8, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.88) / 0.12, 0, 1));
    let got = 0;
    chips.forEach((c, i) => {
      const p = E(clamp((f - 0.06 - i * 0.18) / 0.22, 0, 1));
      if (p > 0.98) got++;
      if (p < 0.01 || p > 0.98) { put(c, { sil: "", crease: "" }); return; }
      const [sx, sy] = SRC[i], x = lerp(sx + 4, AX + 8, p), y = lerp(sy + 8, AY + 8 + i * 12, p), z = 1.6 + Math.sin(Math.PI * p) * 16 + p * 3;
      slab(P, front, c, x, y, x + 24, y + 6, z, z + 1.4, 2);
      c.sil.classList.add("hi");
    });
    got = Math.round(got * (1 - back));
    const h = 2 + got * 1.4, dd = 14 + got * 12;
    slab(P, front, ans, AX, AY, AX + AW, AY + dd, 0, h, 6);
    const F = boxFaces(P, AX, AY, 0, AX + AW, AY + dd, h).top;
    let d = "";
    for (let k = 0; k < got; k++) d += F.line(6, 8 + k * 12, AW - 8, 8 + k * 12) + F.line(6, 12 + k * 12, AW - 18, 12 + k * 12);
    af.setAttribute("d", d + F.ring(AW - 8, 6, 2.6, 14));
    ans.sil.classList.toggle("hi", got === 3);
    if (over) read.textContent = got + " of 3 sources";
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
  name: "sources",
  means: "Three pages of the company's profile; pieces lift off each and gather into the copilot's answer, which grows as they arrive.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
