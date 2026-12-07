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

const W = 78, D = 108;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [0, 0, 16]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const win = solid(g);
  slab(P, front, win, 0, 0, W, D, 0, 2.4, 6);
  const T = boxFaces(P, 0, 0, 0, W, D, 2.4).top;
  // header: the copilot's avatar and name; a divider; the composer at the foot with its send button
  const avatar = solid(g);
  slab(P, front, avatar, 6, 5, 16, 15, 2.4, 4.4, 5);
  mk("path", { class: "fine", d: T.line(20, 8, 40, 8) + T.line(20, 12, 32, 12) + T.line(4, 20, W - 4, 20) + T.line(4, D - 18, W - 4, D - 18) + T.rect(6, D - 13, W - 20, D - 5, 4) }, g);
  const send = solid(g), typed = mk("path", { class: "fine" }, g);
  const q = { el: solid(g), f: mk("path", { class: "fine" }, g) }, a = { el: solid(g), f: mk("path", { class: "fine" }, g) };
  const chips = [0, 1].map(() => solid(g));
  const dots = [0, 1, 2].map(() => mk("circle", { r: 0, class: "dot" }, g));

  let pace = value, t = 0, over = false;
  const REST = 0.82, rate = spring(1), E = EASE_LIFT;

  function bubble(b, x0, y0, x1, y1, z, lines) {
    slab(P, front, b.el, x0, y0, x1, y1, z, z + 2, 5);
    const F = boxFaces(P, x0, y0, z, x1, y1, z + 2).top;
    b.f.setAttribute("d", lines.map(([v, e]) => F.line(4, v, e, v)).join(""));
  }

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.9) / 0.1, 0, 1));
    let phase = "composing";
    // the visitor types in the composer, then sends
    const ty = clamp((f - 0.02) / 0.16, 0, 1) * (1 - (f > 0.22 ? 1 : 0));
    typed.setAttribute("d", ty > 0 ? T.line(10, D - 9, 10 + 34 * ty, D - 9) : "");
    const press = f > 0.18 && f < 0.24 ? Math.sin(Math.PI * (f - 0.18) / 0.06) : 0;
    slab(P, front, send, W - 17, D - 13, W - 7, D - 5, 2.4, 5 - press * 2, 5);
    send.sil.classList.toggle("hi", f < 0.24 && f > 0.1);
    // the question rises into the thread on the right
    const qp = E(clamp((f - 0.22) / 0.14, 0, 1)) * (1 - back);
    if (qp > 0.01) { bubble(q, W - 50, lerp(D - 30, 26, qp), W - 6, lerp(D - 30, 26, qp) + 12, 2.4 + (1 - qp) * 6, [[4.5, 34], [8.5, 26]]); phase = "sent"; } else { put(q.el, { sil: "", crease: "" }); q.f.setAttribute("d", ""); }
    // the copilot types, then answers on the left
    const typing = f > 0.38 && f < 0.52;
    dots.forEach((el, k) => { const p = P(10 + k * 4.5, 48, 3 + (typing ? Math.max(0, Math.sin(f * 110 - k * 1.2)) * 1.6 : 0)); el.setAttribute("r", typing ? 1.5 : 0); el.setAttribute("cx", p[0].toFixed(2)); el.setAttribute("cy", p[1].toFixed(2)); });
    if (typing) phase = "typing";
    const ap = E(clamp((f - 0.52) / 0.14, 0, 1)) * (1 - back);
    if (ap > 0.01) { bubble(a, 6, 44, 62, 44 + lerp(8, 24, ap), 2.4 + (1 - ap) * 4, ap > 0.6 ? [[5, 46], [10, 50], [15, 36], [19.5, 28]] : []); phase = "answer"; } else { put(a.el, { sil: "", crease: "" }); a.f.setAttribute("d", ""); }
    a.el.sil.classList.toggle("hi", ap > 0.5);
    // two quick replies
    chips.forEach((c, k) => {
      const cp = E(clamp((f - 0.68 - k * 0.06) / 0.12, 0, 1)) * (1 - back);
      if (cp > 0.01) slab(P, front, c, 6 + k * 30, 74, 6 + k * 30 + 26, 81, 2.4, 2.4 + cp * 2, 4); else put(c, { sil: "", crease: "" });
    });
    if (over) read.textContent = phase;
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
  name: "chat",
  means: "A chat window: the visitor types and sends, the copilot types back, its answer lands, and quick replies appear.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
