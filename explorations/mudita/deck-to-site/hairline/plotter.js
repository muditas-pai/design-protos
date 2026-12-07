/**
 * Plotter: a pen writing a home page onto a sheet on a cutting mat. It draws
 * the heading twice over, three lines of copy, a button and three cards, one
 * stroke at a time, lifting between them; then the page is wiped and it starts
 * again. The stroke being drawn is bright. The pointer over it slows the pen;
 * the read-out names what it is drawing. The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, lerp, EASE_LIFT, open,
  mk, pointer, put, register, disposer, solid, reducedMotion, lathe, knurl, band, disc, boxFaces,
} = HL;

const PW = 96, PD = 70, PZ = 1.6;
/** The page, as strokes in its own coordinates (u along x, v along y). */
const rect = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1], [u0, v0]];
const ITEMS = [
  ["heading", [[10, 11], [60, 11]]], ["heading", [[10, 14], [52, 14]]],
  ["copy", [[10, 23], [82, 23]]], ["copy", [[10, 28], [76, 28]]], ["copy", [[10, 33], [62, 33]]],
  ["button", rect(10, 40, 32, 46)],
  ["card 1", rect(10, 53, 32, 63)], ["card 2", rect(37, 53, 59, 63)], ["card 3", rect(64, 53, 86, 63)],
];
const len = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
/** The first share of a polyline, and where it ends. */
function part(pts, s) {
  let left = s * len(pts);
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left >= l) { out.push(b); left -= l; continue; }
    const k = l ? left / l : 0;
    out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]);
    break;
  }
  return out;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.05);
  fit(C, [[-10, -10, 0], [PW + 10, PD + 10, 0], [PW + 10, -10, 0], [-10, PD + 10, 0], [60, 14, 54]], 200, 172);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg), fine = (d, cls = "fine") => mk("path", { class: cls, d }, g);

  // The mat, its grid on the margins, then the sheet over it.
  const [m0, m1] = rings(-10, -10, PW + 10, PD + 10, 4, 1.4);
  put(solid(g), prism(P, front, m0, m1, -4, 0));
  const mat = boxFaces(P, -10, -10, -4, PW + 10, PD + 10, 0);
  let grid = "";
  for (let u = 0; u <= PW + 20; u += 10) grid += mat.top.line(u, 2, u, PD + 18);
  for (let v = 0; v <= PD + 20; v += 10) grid += mat.top.line(2, v, PW + 18, v);
  fine(grid, "hatch");
  const [p0, p1] = rings(0, 0, PW, PD, 2.4, 1);
  put(solid(g), prism(P, front, p0, p1, 0, PZ));

  const W = (u, v, z = PZ) => P(u, v, z);
  const done = fine(""), now = fine("", "fine hi");
  const pen = mk("g", {}, g), parts = [], pd = mk("path", { class: "fine" }, pen);
  for (let i = 0; i < 6; i++) parts.push(solid(pen));
  pen.appendChild(pd);

  // Time: each stroke gets its length plus a lift to the next; the wipe takes the last 12%.
  const L = ITEMS.map(([, pts]) => len(pts) + 14), TOT = L.reduce((a, b) => a + b, 0);

  let pace = value, t = 0, over = false; // starts at the top of its cycle; a still frame shows REST
  const REST = 0.5, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), w = f < 0.86 ? f / 0.86 : 1;
    const wipe = f < 0.86 ? 1 : 1 - E((f - 0.86) / 0.14);
    let left = w * TOT, d = "", cur = "", tip = [8, 8], up = 1, name = "";
    ITEMS.forEach(([n, pts], i) => {
      const lw = len(pts), lift = 14;
      if (left <= 0) return;
      if (left < lift) { const a = i ? ITEMS[i - 1][1].at(-1) : [4, 4], k = E(left / lift); tip = [lerp(a[0], pts[0][0], k), lerp(a[1], pts[0][1], k)]; up = 1; left = 0; return; }
      left -= lift;
      const s = clamp(left / lw, 0, 1), q = part(pts, s * wipe);
      const path = open(q.map((p) => W(p[0], p[1])));
      if (s < 1 && f < 0.86) { cur = path; tip = q.at(-1); up = 0; name = n; } else d += path;
      left -= lw;
    });
    if (f >= 0.86) { tip = [lerp(86, 4, E((f - 0.86) / 0.14)), lerp(58, 4, E((f - 0.86) / 0.14))]; up = 1; }
    done.setAttribute("d", d);
    now.setAttribute("d", cur);
    const at = [tip[0], tip[1], PZ + up * 6];
    lathe(P, C, at, "z", [[0, 0.5], [5, 2.6], [5, 3.6], [32, 3.6], [32, 4.2], [37, 4.2], [37, 3.6], [44, 3.6]]).forEach((s, i) => put(parts[i], s));
    pd.setAttribute("d", knurl(P, C, at, "z", 7, 16, 3.6, 28) + band(P, C, at, "z", 26, 3.6) + disc(P, at, "z", 44, 1.4));
    if (over) read.textContent = name || "lift";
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
  name: "plotter",
  means: "A pen drawing a home page onto a sheet, one stroke at a time, then wiping it to start again.",
  rules: [5, 6, 7, 9],
  range: [0.1, 0.24, 0.45],
  tour: [[200, 150], [240, 190], null],
  mount,
});
