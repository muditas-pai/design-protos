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

const W = 80, D = 100, SEC = [[6, 6, 74, 14], [6, 20, 74, 46], [6, 52, 38, 72], [42, 52, 74, 72], [6, 78, 74, 94]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.8);
  fit(C, [[0, 0, 0], [W + 14, D, 0], [W + 14, 0, 0], [0, D, 0], [0, 0, 8]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const page = solid(g);
  slab(P, front, page, 0, 0, W, D, 0, 2, 5);
  const secs = SEC.map(([x0, y0, x1, y1]) => { const el = solid(g); slab(P, front, el, x0, y0, x1, y1, 2, 4, 2); return el; });
  const dots = SEC.map(() => mk("circle", { r: 0, class: "dot" }, g));
  const scan = mk("path", { class: "fine nf hi" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.7, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.88) / 0.12, 0, 1));
    const y = E(clamp((f - 0.04) / 0.7, 0, 1)) * (D + 4) - 2;
    scan.setAttribute("d", f < 0.76 ? seg(P(-4, y, 4.4), P(W + 10, y, 4.4)) : "");
    let n = 0;
    SEC.forEach(([x0, y0, x1, y1], i) => {
      const ok = y > y1 && back < 0.5;
      if (ok) n++;
      const p = P(W + 6, (y0 + y1) / 2, 2);
      dots[i].setAttribute("r", ok ? 2.2 : 0); dots[i].setAttribute("cx", p[0].toFixed(2)); dots[i].setAttribute("cy", p[1].toFixed(2));
      secs[i].sil.classList.toggle("hi", y > y0 && y < y1);
    });
    if (over) read.textContent = n + " of " + SEC.length + " checked";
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
  name: "qa",
  means: "A finished page and a check passing down it: each section it reaches gets a tick at its edge, until the page is clear.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
