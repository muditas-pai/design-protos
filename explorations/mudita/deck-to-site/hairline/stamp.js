/**
 * Stamp: a rubber stamp comes down on a card and leaves the brand's mark, a
 * rounded square round a ring; it lifts, and the card slides away for the next.
 * The stamp has its turned handle, the block and the rubber; the card, a fold.
 * The pointer slows it; the read-out says what the stamp is doing. The slider
 * is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, EASE_LIFT, lerp,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces, lathe, band, disc,
} = HL;

const CW = 92, CD = 60, CZ = 1.4, SX = 46, SY = 30, BW = 30, BH = 12;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.05);
  fit(C, [[-10, -6, 0], [CW + 30, CD + 6, 0], [CW + 30, -6, 0], [-10, CD + 6, 0], [SX, SY, 88]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const card = solid(g), cardf = mk("path", { class: "fine" }, g), mark = mk("path", { class: "fine hi" }, g);
  const parts = [solid(g), solid(g), solid(g), solid(g), solid(g)], sf = mk("path", { class: "fine" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.5, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    const press = f < 0.1 ? 0 : f < 0.34 ? E((f - 0.1) / 0.24) : f < 0.46 ? 1 : 1 - E(clamp((f - 0.46) / 0.24, 0, 1));
    const slide = f < 0.78 ? 0 : E((f - 0.78) / 0.22), dx = slide < 1 ? slide * 40 : 0;
    const enter = f < 0.06 ? -40 * (1 - E(f / 0.06)) : 0, cx = dx + enter;
    const [o, i] = rings(cx, 0, cx + CW, CD, 3, 1);
    put(card, prism(P, front, o, i, 0, CZ));
    const F = boxFaces(P, cx, 0, 0, cx + CW, CD, CZ);
    cardf.setAttribute("d", F.top.line(8, CD - 10, 40, CD - 10) + F.top.line(8, CD - 6, 28, CD - 6));
    const u = SX - cx;
    mark.setAttribute("d", f > 0.34 && f < 0.995 ? F.top.rect(u - 11, SY - 11, u + 11, SY + 11, 4) + F.top.ring(u, SY, 5, 24) : "");
    const z = CZ + 0.2 + (1 - press) * 34;
    const blk = boxFaces(P, SX - BW / 2, SY - BW / 2, z + 3, SX + BW / 2, SY + BW / 2, z + 3 + BH);
    const [r0, r1] = rings(SX - BW / 2 + 2, SY - BW / 2 + 2, SX + BW / 2 - 2, SY + BW / 2 - 2, 3, 1);
    put(parts[0], prism(P, front, r0, r1, z, z + 3));
    const [b0, b1] = rings(SX - BW / 2, SY - BW / 2, SX + BW / 2, SY + BW / 2, 4, 1.2);
    put(parts[1], prism(P, front, b0, b1, z + 3, z + 3 + BH));
    lathe(P, C, [SX, SY, z + 3 + BH], "z", [[0, 5], [10, 4], [16, 8.5], [24, 8.5], [26, 6]]).forEach((s, k) => put(parts[2 + k] || parts[4], s));
    sf.setAttribute("d", blk.front.line(3, 3, BW - 3, 3) + blk.side.hatch(2, 2, BW - 2, BH - 2, 3, 90) + band(P, C, [SX, SY, z + 3 + BH], "z", 20, 8.5) + disc(P, [SX, SY, z + 3 + BH], "z", 26, 3));
    if (over) read.textContent = press > 0.98 ? "press" : f < 0.34 ? "down" : f < 0.78 ? "lift" : "next";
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
  name: "stamp",
  means: "A rubber stamp pressing the brand's mark onto a card, lifting, and the card sliding on.",
  rules: [5, 6, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 110], [220, 190], null],
  mount,
});
