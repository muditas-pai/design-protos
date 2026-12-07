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

const W = 110, D = 76, LX = 96, LY = 64;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.95);
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [60, 20, 26]], 200, 170);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const page = solid(g);
  slab(P, front, page, 0, 0, W, D, 0, 2, 5);
  const T = boxFaces(P, 0, 0, 0, W, D, 2).top;
  mk("path", { class: "fine", d: T.rect(6, 5, 20, 11, 1) + T.line(W - 40, 8, W - 30, 8) + T.line(W - 24, 8, W - 14, 8) + T.line(8, 20, 50, 20) + T.line(8, 26, 42, 26) + T.rect(8, 34, 24, 40, 2.4) + T.rect(60, 18, W - 8, 46, 1.4) + T.rect(8, 52, 34, 70, 1.4) + T.rect(38, 52, 64, 70, 1.4) }, g);
  const panel = solid(g), pf = mk("path", { class: "fine" }, g), btn = solid(g), bf = mk("path", { class: "fine" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.6, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    const open = f < 0.1 ? 0 : f < 0.3 ? E((f - 0.1) / 0.2) : f < 0.82 ? 1 : 1 - E((f - 0.82) / 0.16);
    const pw = lerp(8, 44, open), pd = lerp(8, 56, open), x1 = LX + 4, y1 = LY - 6, x0 = x1 - pw, y0 = y1 - pd, z = 2 + open * 12;
    if (open > 0.02) {
      slab(P, front, panel, x0, y0, x1, y1, z, z + 2, 5);
      const F = boxFaces(P, x0, y0, z, x1, y1, z + 2).top, q = clamp((f - 0.34) / 0.12, 0, 1), a = clamp((f - 0.5) / 0.2, 0, 1);
      pf.setAttribute("d", open > 0.9 ? F.line(4, 5, pw - 4, 5) + (q > 0 ? F.rect(pw - 4 - 22 * q, 10, pw - 4, 18, 3) : "") + (a > 0 ? F.rect(4, 22, 4 + 30 * a, 36, 3) + F.line(7, 27, 4 + 26 * a, 27) + F.line(7, 31, 4 + 18 * a, 31) : "") : "");
    } else { put(panel, { sil: "", crease: "" }); pf.setAttribute("d", ""); }
    slab(P, front, btn, LX - 6, LY - 6, LX + 6, LY + 6, 2, 6 - open * 2, 6);
    bf.setAttribute("d", boxFaces(P, LX - 6, LY - 6, 2, LX + 6, LY + 6, 6 - open * 2).top.ring(6, 6, 2.6, 16));
    btn.sil.classList.toggle("hi", open < 0.5);
    panel.sil.classList.toggle("hi", open >= 0.5);
    if (over) read.textContent = open < 0.02 ? "launcher" : open < 1 ? "opening" : f < 0.5 ? "question" : "answer";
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
  name: "widget",
  means: "A website with the copilot's launcher in the corner; it opens into a chat panel, a question and answer play, and it closes.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
