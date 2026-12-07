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

const R = 46;
/** satellites: [direction x, direction y, kind, w, d, h] */
const SAT = [[1, 0, "disc", 16, 16, 6], [0, 1, "bar", 22, 7, 3], [-1, 0, "radius", 14, 14, 4], [0, -1, "space", 20, 4, 2]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.15);
  fit(C, [[-R - 14, -R - 14, 0], [R + 14, R + 14, 0], [R + 14, -R - 14, 0], [-R - 14, R + 14, 0], [0, 0, 16]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  // docking ring: dashed guide on the ground, then the slots
  let ring = "";
  for (let k = 0; k <= 64; k++) { const a = (k / 64) * Math.PI * 2; ring += k ? "L" : "M"; const p = P(Math.cos(a) * 30, Math.sin(a) * 30, 0); ring += p[0].toFixed(2) + " " + p[1].toFixed(2); }
  mk("path", { class: "dash nf", d: ring }, g);
  const sats = SAT.map(() => ({ el: solid(g), f: mk("path", { class: "fine" }, g) }));
  const core = solid(g), cf = mk("path", { class: "fine" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.7, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.84) / 0.16, 0, 1));
    const cz = lerp(2, 12, E(clamp(f / 0.14, 0, 1))) * (1 - back) + 2 * back;
    let n = 0;
    const order = [];
    sats.forEach((s, i) => {
      const [dx, dy, kind, w, d, h] = SAT[i];
      const p = E(clamp((f - 0.14 - i * 0.12) / 0.22, 0, 1)) * (1 - back);
      if (p > 0.5) n++;
      const dist = lerp(R + 10, 30, p), cx = dx * dist, cy = dy * dist;
      slab(P, front, s.el, cx - w / 2, cy - d / 2, cx + w / 2, cy + d / 2, 0, lerp(1, h, p), kind === "disc" ? w / 2 : kind === "radius" ? 5 : 1.6);
      const F = boxFaces(P, cx - w / 2, cy - d / 2, 0, cx + w / 2, cy + d / 2, lerp(1, h, p)).top;
      s.f.setAttribute("d", kind === "disc" ? F.ring(w / 2, d / 2, 4, 20) : kind === "bar" ? F.line(3, d / 2, w - 6, d / 2) : "");
      order.push([cx + cy, s]);
    });
    order.sort((a, b) => a[0] - b[0]);
    // the core sits in the middle of the depth order
    const behind = order.filter((o) => o[0] < 0), ahead = order.filter((o) => o[0] >= 0);
    behind.forEach(([, s]) => { g.appendChild(s.el.g); g.appendChild(s.f); });
    slab(P, front, core, -13, -13, 13, 13, 0, cz, 7);
    const T = boxFaces(P, -13, -13, 0, 13, 13, cz).top;
    cf.setAttribute("d", T.rect(6, 6, 20, 20, 4) + T.ring(13, 13, 3.2, 20));
    core.sil.classList.add("hi");
    g.appendChild(core.g); g.appendChild(cf);
    ahead.forEach(([, s]) => { g.appendChild(s.el.g); g.appendChild(s.f); });
    if (over) read.textContent = n + " of 4 tokens";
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
  name: "core",
  means: "A brand mark at the centre, and its tokens sliding in from the edges to dock around it: colour, type, radius, spacing.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
