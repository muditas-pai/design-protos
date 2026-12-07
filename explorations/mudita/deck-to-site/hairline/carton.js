/**
 * Carton: the sample box a request turns into. Its four flaps fold shut, the
 * short ones first, then the long ones meet in the middle, and a strip of tape
 * runs along the seam; then it opens again for the next. The corrugated, shaded
 * end is hatched. The pointer over it slows the folding; the read-out names
 * the flap that is moving. The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, rad, lerp, EASE_LIFT, poly, fillet,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces, seg,
} = HL;

const W = 64, D = 46, Z = 38, OPEN = rad(122);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.6);
  fit(C, [[-20, -20, 0], [W + 20, D + 20, 0], [W + 20, -20, Z + 16], [-20, D + 20, Z + 16], [W / 2, D / 2, Z + 26]], 200, 170);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // The box, its corrugated shaded end, the front seam; then the opening and the far walls inside it.
  const [r0, r1] = rings(0, 0, W, D, 2, 0.8);
  put(solid(g), prism(P, front, r0, r1, 0, Z));
  const F = boxFaces(P, 0, 0, 0, W, D, Z);
  mk("path", { class: "hatch", d: F.side.hatch(2, 3, D - 2, Z - 2, 3, 90) }, g);
  mk("path", { class: "fine", d: F.front.line(W / 2, 1.5, W / 2, Z - 2) + F.front.rect(W - 18, Z - 14, W - 5, Z - 5, 1) + F.front.line(W - 16, Z - 9.5, W - 7, Z - 9.5) }, g);
  // The opening, and the far wall's inner foot: painted before the flaps, which cover them when shut.
  mk("path", { class: "nf lo", d: poly([P(1.5, 1.5, Z), P(W - 1.5, 1.5, Z), P(W - 1.5, D - 1.5, Z), P(1.5, D - 1.5, Z)]) + seg(P(1.5, 1.5, Z - 10), P(W - 1.5, 1.5, Z - 10)) + seg(P(1.5, 1.5, Z), P(1.5, 1.5, Z - 10)) }, g);

  // Flaps, as plates hinged on the rim: [hinge a, hinge b, inward direction, length, name, delay]. Short ones first.
  const FL = [
    [[0, 0], [0, D], [1, 0], W / 2 - 1, "left", 0],
    [[W, 0], [W, D], [-1, 0], W / 2 - 1, "right", 0.05],
    [[0, 0], [W, 0], [0, 1], D / 2, "back", 0.16],
    [[0, D], [W, D], [0, -1], D / 2, "front", 0.21],
  ].map(([a, b, n, l, name, d]) => ({ a, b, n, l, name, d, el: mk("path", { class: "sil" }, g), cr: mk("path", { class: "nf lo" }, g) }));
  const tape = mk("path", { class: "fine hi" }, g);

  let pace = value, t = 0, over = false; // starts at the top of its cycle; a still frame shows REST
  const REST = 0.6, rate = spring(1), E = EASE_LIFT;

  function flap(fl, k) {
    // k = 1 closed (flat over the top), 0 open (leaning out); the hinge stays on the rim
    const ang = OPEN * (1 - k), dx = fl.n[0] * Math.cos(ang), dy = fl.n[1] * Math.cos(ang), dz = Math.sin(ang);
    const z = Z + 0.6 + k * (fl.name === "back" || fl.name === "front" ? 1.2 : 0);
    const tip = (p) => [p[0] + dx * fl.l, p[1] + dy * fl.l, z + dz * fl.l];
    const q = [[...fl.a, z], [...fl.b, z], tip(fl.b), tip(fl.a)].map((p) => P(p[0], p[1], p[2]));
    fl.el.setAttribute("d", poly(fillet(q, [0.6, 0.6, 2, 2], 3)));
    const m = (p, s) => [lerp(p[0], tip(p)[0], s), lerp(p[1], tip(p)[1], s), lerp(z, tip(p)[2], s)];
    fl.cr.setAttribute("d", seg(P(...m(fl.a, 0.12)), P(...m(fl.b, 0.12))));
  }

  function draw() {
    const f = t - Math.floor(t);
    let moving = "";
    FL.forEach((fl) => {
      const shut = E(clamp((f - fl.d) / 0.24, 0, 1)), reopen = E(clamp((f - 0.8 - (0.21 - fl.d) * 0.5) / 0.16, 0, 1));
      const k = shut * (1 - reopen);
      if ((shut > 0.02 && shut < 0.98) || (reopen > 0.02 && reopen < 0.98)) moving = fl.name;
      flap(fl, k);
    });
    const run = E(clamp((f - 0.5) / 0.2, 0, 1)) * (f < 0.8 ? 1 : 0);
    tape.setAttribute("d", run > 0.01 ? poly([P(-0.5, D / 2 - 5, Z + 2.4), P(-0.5 + (W + 1) * run, D / 2 - 5, Z + 2.4), P(-0.5 + (W + 1) * run, D / 2 + 5, Z + 2.4), P(-0.5, D / 2 + 5, Z + 2.4)]) : "");
    FL[3].el.classList.toggle("hi", run <= 0.01);
    if (over) read.textContent = moving || (run > 0.01 ? "tape" : "open");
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
  name: "carton",
  means: "A sample carton folding its flaps shut, short ones first, then taped along the seam.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 120], [240, 180], null],
  mount,
});
