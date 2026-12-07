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

const W = 70, D = 96, GAP = 16;
/** layers, bottom to top: [name, solids as [x0, y0, x1, y1, h], fine detail] */
const LAY = [
  ["background", [[0, 0, W, D, 1.4]], () => ""],
  ["sections", [[5, 5, W - 5, 13, 1.2], [5, 17, W - 5, 45, 1.2], [5, 50, 32, 74, 1.2], [38, 50, W - 5, 74, 1.2], [5, 79, W - 5, 91, 1.2]], () => ""],
  ["copy", [], (F) => F.line(9, 22, 40, 22) + F.line(9, 27, 34, 27) + F.line(9, 31, 28, 31) + F.line(9, 56, 26, 56) + F.line(42, 56, 60, 56) + F.line(9, 85, 30, 85)],
  ["buttons", [[9, 36, 26, 41, 1.6], [W - 20, 7, W - 8, 11, 1.4], [42, 66, 58, 70, 1.4]], () => ""],
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.62);
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [0, 0, 3 * GAP + 4]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const layers = LAY.map(([, parts]) => ({ parts: parts.map(() => solid(g)), f: mk("path", { class: "fine" }, g), guide: null }));
  const guides = mk("path", { class: "dash nf" }, g);
  g.insertBefore(guides, g.firstChild);

  let pace = value, t = 0, over = false;
  const REST = 0.3, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    const join = f < 0.3 ? 0 : f < 0.62 ? E((f - 0.3) / 0.32) : f < 0.86 ? 1 : 1 - E((f - 0.86) / 0.14);
    const gap = lerp(GAP, 1.6, join);
    let gd = "";
    layers.forEach((L, i) => {
      const z = i * gap, [, parts, det] = LAY[i];
      parts.forEach(([x0, y0, x1, y1, h], k) => slab(P, front, L.parts[k], x0, y0, x1, y1, z, z + h, k === 0 && i === 0 ? 3 : 1.6));
      L.f.setAttribute("d", det(boxFaces(P, 0, 0, z, W, D, z + 1.4).top));
      if (L.parts[0]) L.parts[0].sil.classList.toggle("hi", i === 3);
      if (i) gd += seg(P(0, 0, (i - 1) * gap + 1.4), P(0, 0, z)) + seg(P(W, 0, (i - 1) * gap + 1.4), P(W, 0, z));
    });
    layers[3].parts.forEach((p) => p.sil.classList.toggle("hi", true));
    guides.setAttribute("d", join < 0.9 ? gd : "");
    if (over) read.textContent = join > 0.98 ? "one page" : join > 0 ? "joining" : "4 layers";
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
  name: "explode",
  means: "A page drawn as its layers pulled apart: background, sections, copy and buttons; they come together into one page.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
