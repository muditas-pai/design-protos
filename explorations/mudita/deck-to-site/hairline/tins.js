/**
 * Tins: three paint tins in a row, the brand's colours. Their lids lift off one
 * after another, from the nearest, hang above while the paint shows, and press
 * back down. Each tin has its rolled rims and a wire handle; the paint is a
 * still surface of rings. The pointer slows them; the read-out names the open
 * tin. The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, proj, spring, stepS, EASE_LIFT, open, rad,
  mk, pointer, put, register, disposer, solid, reducedMotion, lathe, band, disc, tube, near,
} = HL;

const TINS = [[-6, 44, 15, 26], [34, 8, 19, 34], [74, -30, 13, 22]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.1);
  fit(C, [[-22, 60, 0], [88, -44, 0], [-22, 28, 0], [88, -16, 0], [34, 8, 64], [74, -30, 50]], 200, 176);
  const P = proj(C), depth = near(C);
  const g = mk("g", {}, svg);
  // Back to front by depth: each tin, its rims and paint, its handle, then its lid.
  const tins = TINS.map(([x, y, R, H]) => ({ x, y, R, H, d: depth(x, y, 0) })).sort((a, b) => a.d - b.d).map((tn) => {
    const at = [tn.x, tn.y, 0];
    lathe(P, C, at, "z", [[0, tn.R], [tn.H, tn.R], [tn.H, tn.R - 1.4], [tn.H + 1.4, tn.R - 1.4]]).forEach((s) => put(solid(g), s));
    mk("path", { class: "fine", d: band(P, C, at, "z", 2, tn.R) + band(P, C, at, "z", tn.H - 2.4, tn.R) + band(P, C, at, "z", tn.H * 0.45, tn.R) }, g);
    const paint = mk("path", { class: "fine", d: disc(P, at, "z", tn.H + 1.4, tn.R - 3) + disc(P, at, "z", tn.H + 1.4, tn.R - 6.5) }, g);
    // the wire handle: a half hoop from ear to ear, lying back
    const hoop = [];
    for (let k = 0; k <= 20; k++) { const a = rad(180 * k / 20); hoop.push(P(tn.x - Math.cos(a) * (tn.R + 1), tn.y - Math.sin(a) * tn.R * 0.6, tn.H * 0.8 + Math.sin(a) * tn.R * 0.7)); }
    mk("path", { class: "fine nf", d: open(hoop) }, g);
    const lid = [solid(g), solid(g)], lidf = mk("path", { class: "fine" }, g);
    return { ...tn, at, lid, lidf, paint };
  });

  let pace = value, t = 0, over = false;
  const REST = 0.5, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    let openTin = -1;
    tins.forEach((tn, i) => {
      const d = (tins.length - 1 - i) * 0.08;
      const up = E(clamp((f - 0.06 - d) / 0.26, 0, 1)) * (1 - E(clamp((f - 0.76 - (i * 0.04)) / 0.2, 0, 1)));
      const z = tn.H + 1.4 + up * 20, la = [tn.x, tn.y, z];
      lathe(P, C, la, "z", [[0, tn.R - 1], [1.6, tn.R - 1], [1.6, tn.R - 3.2], [3, tn.R - 3.2]]).forEach((s, j) => put(tn.lid[j], s));
      tn.lidf.setAttribute("d", disc(P, la, "z", 3, tn.R - 6) + band(P, C, la, "z", 0.8, tn.R - 1));
      tn.lid[0].sil.classList.toggle("hi", i === 1);
      if (up > 0.5) openTin = i;
    });
    if (over) read.textContent = openTin < 0 ? "shut" : "tin " + (openTin + 1);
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
  name: "tins",
  means: "Three paint tins whose lids lift off in turn to show the colours, then press back down.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 120], [250, 190], null],
  mount,
});
