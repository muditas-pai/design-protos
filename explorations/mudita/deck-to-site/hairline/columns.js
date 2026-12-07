/**
 * Columns: a result rising out of a plinth. Four columns grow one after
 * another, the last and tallest the case study's number, hold, and sink back.
 * Each column carries tick seams on its front and hatching on its shaded side.
 * The pointer over it slows the rise; the read-out names the column that is
 * growing. The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, EASE_LIFT,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces,
} = HL;

const X = [8, 36, 64, 92], CW = 18, Y0 = 13, Y1 = 31, BZ = 7, H = [20, 33, 26, 60];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.15);
  fit(C, [[0, 0, 0], [120, 44, 0], [120, 0, 0], [0, 44, 0], [92, Y0, BZ + 60]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [b0, b1] = rings(0, 0, 120, 44, 5, 1.6);
  put(solid(g), prism(P, front, b0, b1, 0, BZ));
  const base = boxFaces(P, 0, 0, 0, 120, 44, BZ);
  mk("path", { class: "fine", d: base.front.line(4, 2.4, 116, 2.4) + base.top.line(4, 36, 116, 36) + base.front.screw(8, 4.6, 1) + base.front.screw(112, 4.6, 1) }, g);
  mk("path", { class: "hatch", d: base.side.hatch(3, 1.5, 41, BZ - 1.5, 3, 30) }, g);

  // Back to front by x: each column, then its own detail.
  const cols = X.map(() => ({ el: solid(g), fine: mk("path", { class: "fine" }, g), hatch: mk("path", { class: "hatch" }, g) }));

  let pace = value, t = 0, over = false; // starts at the top of its cycle; a still frame shows REST
  const REST = 0.6, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    let growing = -1;
    cols.forEach((c, i) => {
      const d = i * 0.07;
      const up = E(clamp((f - d) / 0.3, 0, 1)), down = E(clamp((f - 0.8 - (3 - i) * 0.03) / 0.16, 0, 1));
      const h = Math.max(1.5, H[i] * up * (1 - down)), x = X[i];
      if (up > 0.02 && up < 0.98) growing = i;
      const [r0, r1] = rings(x, Y0, x + CW, Y1, 3.2, 1.1);
      put(c.el, prism(P, front, r0, r1, BZ, BZ + h));
      const F = boxFaces(P, x, Y0, BZ, x + CW, Y1, BZ + h);
      let ticks = "";
      for (let v = 6; v < h - 2; v += 7) ticks += F.front.line(3, v, CW - 3, v);
      c.fine.setAttribute("d", ticks + (h > 6 ? F.top.rect(3, 3, CW - 3, Y1 - Y0 - 3, 1.6) : ""));
      c.hatch.setAttribute("d", h > 5 ? F.side.hatch(2, 2, Y1 - Y0 - 2, h - 2, 3.4, 30) : "");
      c.el.sil.classList.toggle("hi", i === 3);
    });
    if (over) read.textContent = growing < 0 ? "hold" : "col " + (growing + 1);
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
  name: "columns",
  means: "Four columns rising from a plinth in turn, the last the tallest: a result being built.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[230, 120], [170, 180], null],
  mount,
});
