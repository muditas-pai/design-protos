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

const W = 84, D = 120, X0 = 8, X1 = 76;
/** inputs, top to bottom: [kind, y0, y1, height, detail on the input's top face (F, w, d)] */
const IN = [
  ["text field", 10, 19, 1.6, (F, w, d) => F.line(4, d / 2, 22, d / 2) + F.line(24, 2.4, 24, d - 2.4)],
  ["dropdown", 28, 37, 1.6, (F, w, d) => F.line(4, d / 2, 18, d / 2) + F.line(w - 9, d / 2 - 1.4, w - 6.5, d / 2 + 1.4) + F.line(w - 6.5, d / 2 + 1.4, w - 4, d / 2 - 1.4)],
  ["checkboxes", 45, 52, 1.2, (F) => F.rect(0, 0, 7, 7, 1.2) + F.line(1.8, 3.8, 3.2, 5.2) + F.line(3.2, 5.2, 5.4, 1.8) + F.line(10, 3.5, 26, 3.5) + F.rect(36, 0, 43, 7, 1.2) + F.line(46, 3.5, 60, 3.5)],
  ["radio", 59, 66, 1.2, (F) => F.ring(3.5, 3.5, 3.5, 16) + F.ring(3.5, 3.5, 1.4, 10) + F.line(10, 3.5, 22, 3.5) + F.ring(33.5, 3.5, 3.5, 16) + F.line(40, 3.5, 54, 3.5)],
  ["toggle", 73, 80, 1.6, (F, w) => F.ring(13.5, 3.5, 2.6, 14) + F.line(22, 3.5, 44, 3.5)],
  ["message", 87, 104, 1.6, (F, w) => F.line(4, 5, w - 8, 5) + F.line(4, 9, w - 14, 9) + F.line(4, 13, w - 30, 13)],
  ["button", 109, 117, 3.2, (F) => F.line(8, 4, 22, 4)],
];
const BOX = { checkboxes: [X0, X1], radio: [X0, X1], toggle: [X0, X0 + 17] };

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.68);
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [0, 0, 26]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const card = solid(g);
  slab(P, front, card, 0, 0, W, D, 0, 2, 5);
  const T = boxFaces(P, 0, 0, 0, W, D, 2).top;
  const labels = mk("path", { class: "fine" }, g);
  const parts = IN.map(() => ({ el: solid(g), f: mk("path", { class: "fine" }, g) }));

  let pace = value, t = 0, over = false;
  const REST = 0.85, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.9) / 0.1, 0, 1));
    let cur = "", lab = "";
    parts.forEach((p, i) => {
      const [kind, y0, y1, h, det] = IN[i], q = E(clamp((f - 0.03 - i * 0.11) / 0.14, 0, 1)) * (1 - back);
      if (q > 0.01 && q < 0.99) cur = kind;
      if (q < 0.01) { put(p.el, { sil: "", crease: "" }); p.f.setAttribute("d", ""); return; }
      const z = 2 + (1 - q) * 18, flat = kind === "checkboxes" || kind === "radio";
      const [x0, x1] = BOX[kind] || [X0, kind === "button" ? X0 + 30 : X1];
      if (flat) put(p.el, { sil: "", crease: "" }); else slab(P, front, p.el, x0, y0, x1, y1, z, z + h, kind === "button" || kind === "toggle" ? 4 : 1.6);
      p.f.setAttribute("d", det(boxFaces(P, x0, y0, z, x1, y1, flat ? z : z + h).top, x1 - x0, y1 - y0));
      p.el.sil.classList.toggle("hi", kind === cur || (!cur && kind === "button"));
      p.f.classList.toggle("hi", flat && kind === cur);
      if (q > 0.5 && i < 6 && !flat && kind !== "toggle") lab += T.line(X0, y0 - 3.4, X0 + 16, y0 - 3.4);
    });
    labels.setAttribute("d", lab);
    if (over) read.textContent = cur || "form";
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
  name: "inputs",
  means: "A form assembling input by input: a text field, a dropdown, checkboxes, radio buttons, a toggle, a message box and the button.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
