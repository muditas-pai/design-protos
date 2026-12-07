/**
 * Carousel: a slide projector's round tray, read one slide at a time. The tray
 * turns a slot, and the slide that comes to the gate lifts out to be read, then
 * drops back. It runs on its own, as a loader does; the pointer over it slows
 * the turn so a slide can be followed, and the read-out names the slide at the
 * gate. The slider is the pace, in turns per second.
 *
 * Ambient motion on one clock: a phase that advances by the pace, eased into
 * a turn, a lift and a drop. The slides are re-ordered back to front as the
 * tray turns, by moving their groups.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, rad, EASE_LIFT,
  mk, pointer, put, register, disposer, solid, reducedMotion,
  lathe, knurl, band, disc, near, seen, face,
} = HL;

const N = 16, SLOT = (Math.PI * 2) / N, GATE = rad(18);
const RIN = 22, ROUT = 54, T = 2.4, Z0 = 9, Z1 = 39, LIFT = 18;

/** A ring turned by a about the tray's centre: samples and their normals both. */
const turn = (ring, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return ring.map((q) => ({ u: q.u * c - q.v * s, v: q.u * s + q.v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c }));
};

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[-62, -62, 0], [62, 62, 0], [62, -62, 0], [-62, 62, 0], [50, 16, Z1 + LIFT + 4]], 200, 170);
  const P = proj(C), front = facing(C), depth = near(C), sees = seen(C);
  const [ring0, inner0] = rings(RIN, -T / 2, ROUT, T / 2, 1.1, 0.5);

  const g = mk("g", {}, svg);
  // The tray: a knurled base, then its seam. It never moves and sits under everything.
  const base = lathe(P, C, [0, 0, 0], "z", [[0, 62], [Z0 - 2, 62], [Z0 - 2, 58], [Z0, 58]]);
  base.forEach((s) => put(solid(g), s));
  mk("path", { class: "fine", d: knurl(P, C, [0, 0, 0], "z", 1.2, Z0 - 3.4, 62, 120) + band(P, C, [0, 0, 0], "z", Z0 - 2.6, 62) }, g);
  mk("path", { class: "fine", d: disc(P, [0, 0, 0], "z", Z0, 50) }, g);

  // The hub, one item in the depth order like the slides.
  const hub = { g: mk("g", {}, g), d: depth(0, 0, 20) };
  lathe(P, C, [0, 0, 0], "z", [[Z0, 16], [Z1 - 4, 16], [Z1 - 4, 12], [Z1, 12]]).forEach((s) => put(solid(hub.g), s));
  mk("path", { class: "fine", d: disc(P, [0, 0, 0], "z", Z1, 4.5) + band(P, C, [0, 0, 0], "z", Z0 + 4, 16) }, hub.g);

  const slides = [];
  for (let i = 0; i < N; i++) {
    const sg = mk("g", {}, g), el = solid(sg), win = mk("path", { class: "fine" }, sg);
    slides.push({ g: sg, el, win, d: 0 });
  }

  function slide(i, th, lift) {
    const s = slides[i], c = Math.cos(th), sn = Math.sin(th);
    put(s.el, prism(P, front, turn(ring0, th), turn(inner0, th), Z0 + lift, Z1 + lift));
    // the film window, on whichever broad face is toward the viewer
    const nt = [-sn, c, 0], k = sees(nt) ? 1 : -1;
    const F = face(P, [RIN * c - sn * k * T / 2, RIN * sn + c * k * T / 2, Z1 + lift], [c, sn, 0], [0, 0, -1], nt.map((x) => x * k));
    s.win.setAttribute("d", F.rect(6, 5, ROUT - RIN - 6, Z1 - Z0 - 6, 1.2) + F.rect(8, 7, ROUT - RIN - 8, Z1 - Z0 - 8, 0.6));
    s.d = depth((RIN + ROUT) / 2 * c, (RIN + ROUT) / 2 * sn, 20);
  }

  let pace = value, t = 0, over = false; // starts at the top of its cycle; a still frame shows REST
  const REST = 0.7, rate = spring(1);
  const E = EASE_LIFT;

  function draw() {
    const k = Math.floor(t), f = t - k, j = (k + 1) % N;
    const rot = -(k + E(clamp(f / 0.42, 0, 1))) * SLOT;
    const lift = f < 0.46 ? 0 : f < 0.6 ? E((f - 0.46) / 0.14) : f < 0.86 ? 1 : 1 - E((f - 0.86) / 0.14);
    for (let i = 0; i < N; i++) {
      slide(i, GATE + i * SLOT + rot, i === j ? lift * LIFT : 0);
      slides[i].el.sil.classList.toggle("hi", i === j);
    }
    [hub, ...slides].sort((a, b) => a.d - b.d).forEach((it) => g.appendChild(it.g));
    if (over) read.textContent = "slide " + String(j + 1).padStart(2, "0");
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
  name: "carousel",
  means: "A slide tray turning one slot at a time; the slide at the gate lifts out to be read.",
  rules: [5, 6, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[250, 140], [180, 200], null],
  mount,
});
