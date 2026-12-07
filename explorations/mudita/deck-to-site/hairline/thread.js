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

/** messages: [side (0 visitor, 1 copilot), y0, y1, width] */
const MSG = [[0, 6, 18, 40], [1, 24, 44, 56], [0, 50, 62, 30], [1, 68, 80, 26]];
const PW = 80, PD = 88;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.9);
  fit(C, [[0, 0, 0], [PW, PD, 0], [PW, 0, 0], [0, PD, 0], [0, 0, 16]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const panel = solid(g);
  slab(P, front, panel, 0, 0, PW, PD, 0, 2, 6);
  const msgs = MSG.map(() => ({ el: solid(g), f: mk("path", { class: "fine" }, g) }));
  const dots = [0, 1, 2].map(() => mk("circle", { r: 0, class: "dot" }, g));

  let pace = value, t = 0, over = false;
  const REST = 0.72, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.88) / 0.12, 0, 1));
    const at = [0.04, 0.3, 0.5, 0.74];
    let who = "";
    msgs.forEach((m, i) => {
      const [side, y0, y1, w] = MSG[i], p = E(clamp((f - at[i]) / 0.14, 0, 1)) * (1 - back);
      if (p < 0.01) { put(m.el, { sil: "", crease: "" }); m.f.setAttribute("d", ""); return; }
      const x0 = side ? PW - 6 - w : 6, z = 2 + (1 - p) * 8, h = side ? 3 : 2;
      slab(P, front, m.el, x0, y0, x0 + w, y1, z, z + h, 5);
      const F = boxFaces(P, x0, y0, z, x0 + w, y1, z + h).top, n = Math.max(1, Math.round((y1 - y0 - 4) / 5));
      let d = "";
      for (let k = 0; k < n; k++) d += F.line(4, 4 + k * 5, w - 6 - (k === n - 1 ? 10 : 0), 4 + k * 5);
      m.f.setAttribute("d", p > 0.5 ? d : "");
      m.el.sil.classList.toggle("hi", side === 1 && i === (f > 0.74 ? 3 : 1));
      if (p > 0.5) who = side ? "copilot" : "visitor";
    });
    const typing = (f > 0.18 && f < 0.3) || (f > 0.62 && f < 0.74);
    dots.forEach((el, k) => {
      const y = f < 0.4 ? 30 : 72, bob = typing ? Math.max(0, Math.sin(f * 90 - k * 1.2)) * 2 : 0;
      el.setAttribute("r", typing ? 1.6 : 0);
      const p = P(PW - 22 + k * 5, y, 3 + bob);
      el.setAttribute("cx", p[0].toFixed(2)); el.setAttribute("cy", p[1].toFixed(2));
    });
    if (over) read.textContent = typing ? "typing" : who || "empty";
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
  name: "thread",
  means: "A chat thread building up: a visitor's question, the copilot typing, then its answer, each message landing in turn.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
