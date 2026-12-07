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

const FR = [[0, 0, 70, 46], [78, 0, 112, 46], [120, 6, 140, 44]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.75);
  fit(C, [[0, 0, 0], [140, 46, 0], [140, 0, 0], [0, 46, 0], [130, 6, 22]], 200, 170);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const lay = (F, w, d) => {
    if (w > 50) return F.rect(4, 4, w - 4, 9, 1) + F.rect(4, 12, w * 0.5, 30, 1) + F.rect(w * 0.5 + 3, 12, w - 4, 30, 1) + F.rect(4, 33, w - 4, d - 4, 1);
    if (w > 26) return F.rect(3, 4, w - 3, 8, 1) + F.rect(3, 11, w - 3, 26, 1) + F.rect(3, 29, w - 3, d - 4, 1);
    return F.rect(2.4, 4, w - 2.4, 7, 0.8) + F.rect(2.4, 9, w - 2.4, 22, 0.8) + F.rect(2.4, 24, w - 2.4, d - 4, 0.8);
  };
  const frames = FR.map(([x0, y0, x1, y1]) => {
    const el = solid(g);
    slab(P, front, el, x0, y0, x1, y1, 0, 2.4, x1 - x0 < 26 ? 6 : 4);
    mk("path", { class: "fine", d: lay(boxFaces(P, x0, y0, 0, x1, y1, 2.4).top, x1 - x0, y1 - y0) }, g);
    return { el, x0, y0, x1, y1, tick: solid(g), tf: mk("path", { class: "fine nf" }, g) };
  });
  const scan = mk("path", { class: "fine nf hi" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.8, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.88) / 0.12, 0, 1));
    let on = -1;
    frames.forEach((fr, i) => {
      const s = clamp((f - 0.04 - i * 0.26) / 0.18, 0, 1), done = s >= 1 && back < 0.5;
      if (s > 0 && s < 1) { on = i; const y = lerp(fr.y0, fr.y1, E(s)); scan.setAttribute("d", seg(P(fr.x0 - 2, y, 3), P(fr.x1 + 2, y, 3))); }
      const cx = (fr.x0 + fr.x1) / 2, cy = fr.y0 - 0, p = done ? E(clamp((f - 0.22 - i * 0.26) / 0.08, 0, 1)) : 0;
      if (p > 0.01) {
        const z = 8 + p * 6;
        slab(P, front, fr.tick, cx - 4, cy - 4, cx + 4, cy + 4, z, z + 2, 4);
        const F = boxFaces(P, cx - 4, cy - 4, z, cx + 4, cy + 4, z + 2).top;
        fr.tf.setAttribute("d", F.line(2, 4.2, 3.6, 5.8) + F.line(3.6, 5.8, 6.2, 2.4));
      } else { put(fr.tick, { sil: "", crease: "" }); fr.tf.setAttribute("d", ""); }
      fr.tick.sil.classList.add("hi");
      fr.el.sil.classList.toggle("hi", i === on);
    });
    if (on < 0) scan.setAttribute("d", "");
    if (over) read.textContent = on < 0 ? "checked" : ["desktop", "tablet", "phone"][on];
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
  name: "breakpoints",
  means: "The same page at three widths side by side, desktop, tablet and phone; each is checked in turn and gets its tick.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
