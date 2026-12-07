/**
 * Swatches: a paint-chip fan deck, riveted at one end. It fans open from the
 * top strip down, staggered, holds, and folds shut again: the brand's colours
 * being laid out. Each strip carries its chips as seams, and the deeper chips
 * as denser hatching, so the tones read without colour. The pointer over it
 * slows the fan; the read-out says how open it is. The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rrect, spring, stepS, rad, EASE_LIFT,
  mk, pointer, put, register, disposer, solid, reducedMotion, lathe, disc, face,
} = HL;

const N = 7, L = 92, HW = 10, TK = 1.4, GAP = 1.9, A0 = rad(-34), SPREAD = rad(122);

const turn = (ring, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return ring.map((q) => ({ u: q.u * c - q.v * s, v: q.u * s + q.v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c }));
};

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.3);
  const pts = [[0, 0, N * GAP + 4]];
  for (let a = -40; a <= 92; a += 4) pts.push([Math.cos(rad(a)) * (L - 6), Math.sin(rad(a)) * (L - 6), 0], [Math.cos(rad(a)) * 12, Math.sin(rad(a)) * 12, 0]);
  fit(C, pts, 200, 166);
  const P = proj(C), front = facing(C);
  const ring0 = rrect(-9, -HW, L - 9, HW, 6), inner0 = rrect(-8.2, -HW + 0.8, L - 9.8, HW - 0.8, 5.2);

  const g = mk("g", {}, svg);
  // Bottom strip first: each one above covers the one below, and its own detail goes straight after it.
  const strips = [];
  for (let i = 0; i < N; i++) strips.push({ el: solid(g), fine: mk("path", { class: "fine" }, g), hatch: mk("path", { class: "hatch" }, g) });
  const top = (N - 1) * GAP + TK;
  lathe(P, C, [0, 0, top], "z", [[0, 5.6], [1.6, 5.6], [1.6, 3.2], [3.4, 3.2]]).forEach((s) => put(solid(g), s));
  mk("path", { class: "fine", d: disc(P, [0, 0, top], "z", 3.4, 1.6) }, g);

  let pace = value, t = 0, over = false, shown = 0; // starts at the top of its cycle; a still frame shows REST
  const REST = 0.55, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    let open = 0;
    strips.forEach((s, i) => {
      const d = (N - 1 - i) * 0.035;
      const o = f < 0.72 ? E(clamp((f - d) / 0.34, 0, 1)) : 1 - E(clamp((f - 0.72 - d * 0.6) / 0.22, 0, 1));
      const a = A0 + SPREAD * (i / (N - 1)) * o, z0 = i * GAP, z1 = z0 + TK;
      put(s.el, prism(P, front, turn(ring0, a), turn(inner0, a), z0, z1));
      const F = face(P, [0, 0, z1], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1]);
      s.fine.setAttribute("d", F.line(14, -HW + 0.8, 14, HW - 0.8) + F.line(34, -HW + 0.8, 34, HW - 0.8) + F.line(54, -HW + 0.8, 54, HW - 0.8) + F.line(72, -HW + 0.8, 72, HW - 0.8) + F.rect(4, -4, 11, 4, 1));
      s.hatch.setAttribute("d", F.hatch(55, -HW + 1.6, 71, HW - 1.6, 4.2, 62) + F.hatch(73, -HW + 1.6, L - 12, HW - 1.6, 2.6, 62));
      s.el.sil.classList.toggle("hi", i === N - 1);
      if (i === N - 1) open = o;
    });
    shown = Math.round(open * 100);
    if (over) read.textContent = "open " + shown + "%";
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
  name: "swatches",
  means: "A fan deck of colour chips, riveted at one end, opening strip by strip and folding shut.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[220, 150], [160, 190], null],
  mount,
});
