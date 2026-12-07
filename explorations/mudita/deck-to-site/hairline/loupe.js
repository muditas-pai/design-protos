/**
 * Loupe: three photo prints on a desk and a loupe that hops from one to the
 * next, settling on each to look. The print under it takes the bright edge.
 * Each print carries its picture as fine lines: a border, a ridge, a sun. The
 * pointer over it slows the hop; the read-out names the print being looked at.
 * The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rrect, spring, stepS, rad, lerp, EASE_LIFT,
  mk, pointer, put, register, disposer, solid, reducedMotion, lathe, knurl, band, disc, face, seg,
} = HL;

const PR = [[-46, 4, rad(-9)], [4, -10, rad(6)], [50, 10, rad(-5)]], PW = 26, PH = 20, TK = 1.1;

const turn = (ring, a, x, y) => {
  const c = Math.cos(a), s = Math.sin(a);
  return ring.map((q) => ({ u: x + q.u * c - q.v * s, v: y + q.u * s + q.v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c }));
};

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.25);
  fit(C, [[-76, -24, 0], [80, 36, 0], [-20, -40, 0], [20, 44, 0], [4, -10, 40]], 200, 172);
  const P = proj(C), front = facing(C);
  const ring0 = rrect(-PW, -PH, PW, PH, 1.6), inner0 = rrect(-PW + 0.6, -PH + 0.6, PW - 0.6, PH - 0.6, 1);

  const g = mk("g", {}, svg);
  const prints = PR.map(([x, y, a], i) => {
    const z0 = i * 1.3, z1 = z0 + TK, el = solid(g);
    put(el, prism(P, front, turn(ring0, a, x, y), turn(inner0, a, x, y), z0, z1));
    const F = face(P, [x, y, z1], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1]);
    const ridge = [[-21, 6], [-11, -4], [-4, 2], [6, -9], [14, -1], [21, 4]];
    let d = F.rect(-22, -16, 22, 9, 0.6) + F.ring(13, -9, 2.6, 16);
    for (let k = 0; k + 1 < ridge.length; k++) d += F.line(ridge[k][0], ridge[k][1], ridge[k + 1][0], ridge[k + 1][1]);
    mk("path", { class: "fine", d }, g);
    mk("path", { class: "hatch", d: F.hatch(-21, -1, 21, 8.4, 3.2, 20) }, g);
    return { el, x, y, z: z1 };
  });
  // The loupe: base ring, a cone, the rim and its glass. Rebuilt where it stands.
  const lg = mk("g", {}, g), parts = [solid(lg), solid(lg), solid(lg), solid(lg), solid(lg)], lf = mk("path", { class: "fine" }, lg);

  let pace = value, t = 0, over = false; // starts at the top of its cycle; a still frame shows REST
  const REST = 0.62, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const k = Math.floor(t), f = t - k, a = prints[k % 3], b = prints[(k + 1) % 3];
    const p = E(clamp(f / 0.38, 0, 1)), hop = Math.sin(Math.PI * clamp(f / 0.38, 0, 1)) * 10;
    const at = [lerp(a.x, b.x, p), lerp(a.y, b.y, p), lerp(a.z, b.z, p) + hop];
    lathe(P, C, at, "z", [[0, 15], [2.6, 15], [2.6, 13.4], [19, 10.2], [19, 12.4], [23, 12.4]]).forEach((s, i) => put(parts[i], s));
    lf.setAttribute("d", knurl(P, C, at, "z", 0.4, 2.2, 15, 72) + band(P, C, at, "z", 8, 12.4) + disc(P, at, "z", 23, 9.6) + disc(P, at, "z", 23, 8.2));
    const on = p > 0.5 ? (k + 1) % 3 : k % 3;
    prints.forEach((q, i) => q.el.sil.classList.toggle("hi", i === on));
    if (over) read.textContent = "print " + (on + 1);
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
  name: "loupe",
  means: "A loupe hopping across three photo prints, settling on each to look.",
  rules: [5, 6, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 150], [280, 170], null],
  mount,
});
