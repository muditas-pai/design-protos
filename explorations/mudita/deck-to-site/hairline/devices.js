/**
 * Devices: the finished page checked on a laptop and a phone at once. Both
 * screens scroll the same page in step, the phone's reflowed to one column,
 * pausing between screenfuls. The laptop carries its keyboard and trackpad as
 * detail; the phone, its earpiece. The phone takes the bright edge. The pointer
 * over it slows the scroll; the read-out names the section in view. The slider
 * is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, EASE_LIFT,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces,
} = HL;

const LW = 96, LD = 62, LB = 4, SH = 58, PX = 106, PY = 44, PWd = 26, PTk = 4, PHt = 52;
const SECT = ["hero", "products", "capacity", "case study", "samples"];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.95);
  fit(C, [[0, 0, 0], [LW, LD, 0], [PX + PWd, PY + PTk, 0], [0, 0, LB + SH], [PX + PWd, PY, PHt], [0, LD, 0]], 200, 164);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const box = (x0, y0, z0, x1, y1, z1, r, b) => { const [a, i] = rings(x0, y0, x1, y1, r, b); const el = solid(g); put(el, prism(P, front, a, i, z0, z1)); return el; };

  // The laptop: lid first (it stands at the back), then the base in front of it.
  box(2, 0, LB, LW - 2, 3, LB + SH, 3, 0.9);
  const lid = boxFaces(P, 2, 0, LB, LW - 2, 3, LB + SH);
  mk("path", { class: "fine", d: lid.front.rect(4, 4, LW - 8, SH - 6, 1.6) + lid.front.ring((LW - 4) / 2, 2.2, 0.7, 10) }, g);
  const lap = mk("path", { class: "fine" }, g);
  box(0, 0, 0, LW, LD, LB, 4, 1.2);
  const base = boxFaces(P, 0, 0, 0, LW, LD, LB);
  let keys = "";
  for (let r = 0; r < 4; r++) keys += base.top.slots(10, 8 + r * 7, LW - 10, 12.5 + r * 7, 13);
  mk("path", { class: "fine", d: keys + base.top.rect(32, 38, 64, 56, 2) + base.front.line(LW / 2 - 8, 1.8, LW / 2 + 8, 1.8) }, g);

  // The phone, standing at the front right.
  const ph = box(PX, PY, 0, PX + PWd, PY + PTk, PHt, 4, 1);
  const pf = boxFaces(P, PX, PY, 0, PX + PWd, PY + PTk, PHt);
  mk("path", { class: "fine", d: pf.front.rect(2, 5, PWd - 2, PHt - 4, 2.4) + pf.front.line(PWd / 2 - 3, 2.6, PWd / 2 + 3, 2.6) }, g);
  const phn = mk("path", { class: "fine" }, g);
  ph.sil.classList.add("hi");

  /** The page as blocks [v0, v1, u0, u1] in screen-width shares; it repeats every 60 units. */
  const BLOCKS = [[2, 5, 0.06, 0.5], [7, 9, 0.06, 0.4], [12, 22, 0.55, 0.94], [12, 15, 0.06, 0.3], [26, 36, 0.06, 0.3], [26, 36, 0.36, 0.62], [26, 36, 0.68, 0.94], [41, 43, 0.06, 0.7], [46, 56, 0.06, 0.94]];
  function page(F, w, h, s, phone) {
    let d = "";
    for (let rep = -1; rep < 3; rep++) BLOCKS.forEach(([v0, v1, u0, u1]) => {
      let a = v0 + rep * 60 - s, b = v1 + rep * 60 - s;
      let x0 = u0, x1 = u1;
      if (phone) { a = v0 * 1.2 + rep * 72 - s * 1.2; b = v1 * 1.2 + rep * 72 - s * 1.2; x0 = 0.1; x1 = 0.9; }
      const top = 2, bot = h - 2;
      if (b < top || a > bot) return;
      a = clamp(a, top, bot); b = clamp(b, top, bot);
      d += b - a < 1.2 ? F.line(x0 * w, a, x1 * w, a) : F.rect(x0 * w, a, x1 * w, b, 0.8);
    });
    return d;
  }

  let pace = value, t = 0, over = false; // starts at the top of its cycle; a still frame shows REST
  const REST = 0.4, rate = spring(1), E = EASE_LIFT;
  const lf = boxFaces(P, 6, 3, LB + 4, LW - 6, 3, LB + SH - 6).front, pff = boxFaces(P, PX + 2, PY + PTk, 0, PX + PWd - 2, PY + PTk, PHt - 5).front;

  function draw() {
    const k = Math.floor(t), f = t - k, s = ((k + E(clamp(f / 0.5, 0, 1))) * 20) % 60;
    lap.setAttribute("d", page(lf, LW - 12, SH - 10, s, false));
    phn.setAttribute("d", page(pff, PWd - 4, PHt - 9, s, true));
    if (over) read.textContent = SECT[Math.floor((s / 60) * SECT.length) % SECT.length];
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
  name: "devices",
  means: "A laptop and a phone scrolling the same page in step: the site checked on both.",
  rules: [5, 6, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[180, 120], [280, 200], null],
  mount,
});
