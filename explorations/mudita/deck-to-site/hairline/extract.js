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

const N = 7, SW = 26, SD = 15, PITCH = 18, OX = 40, OY = -8, OZ = 44, RW = 60, RD = 6, RG = 2.4;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.9);
  fit(C, [[0, 0, 0], [SW, (N - 1) * PITCH + SD, 0], [OX + RW, OY, OZ], [OX, OY + N * (RD + RG), OZ], [OX + RW, OY + N * (RD + RG), OZ]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  // the outline plane, with its row slots
  const pl = solid(g);
  slab(P, front, pl, OX - 6, OY - 6, OX + RW + 6, OY + N * (RD + RG) + 4, OZ - 1.2, OZ, 3);
  const T = boxFaces(P, OX - 6, OY - 6, OZ - 1.2, OX + RW + 6, OY + N * (RD + RG) + 4, OZ).top;
  let slots = "";
  for (let i = 0; i < N; i++) slots += T.rect(6, 6 + i * (RD + RG), 6 + RW, 6 + i * (RD + RG) + RD, 1.4);
  mk("path", { class: "fine", d: slots }, g);
  const slides = [], chips = [];
  for (let i = 0; i < N; i++) {
    const s = solid(g), y = i * PITCH;
    slab(P, front, s, 0, y, SW, y + SD, 0, 1.2, 1.6);
    const F = boxFaces(P, 0, y, 0, SW, y + SD, 1.2).top;
    mk("path", { class: "fine", d: F.line(3, 3.5, 14, 3.5) + F.line(3, 7, 11, 7) + F.rect(16, 3, SW - 3, SD - 3, 0.8) }, g);
    slides.push(s);
  }
  for (let i = 0; i < N; i++) chips.push(solid(g));

  let pace = value, t = 0, over = false;
  const REST = 0.6, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), clear = E(clamp((f - 0.86) / 0.14, 0, 1));
    let n = 0, fly = -1;
    chips.forEach((c, i) => {
      const p = E(clamp((f - 0.04 - i * 0.1) / 0.16, 0, 1));
      if (p > 0.5) n++;
      if (p > 0.001 && p < 0.999) fly = i;
      const y = i * PITCH, sx = 3, sy = y + 3, tx = OX, ty = OY + i * (RD + RG);
      const x = lerp(sx, tx, p), yy = lerp(sy, ty, p), z = lerp(1.4, OZ, p) + Math.sin(Math.PI * p) * 8;
      const w = lerp(SW - 6, RW, p), d = lerp(SD - 6, RD, p);
      if (clear > 0 || p <= 0) slab(P, front, c, sx, sy, sx + SW - 6, sy + SD - 6, 1.2, 1.2, 1); else slab(P, front, c, x, yy, x + w, yy + d, z, z + 1.6, 1.6);
      c.sil.classList.toggle("hi", i === fly);
    });
    // a chip in flight is painted last; the others keep their order
    if (fly >= 0) g.appendChild(chips[fly].g);
    if (over) read.textContent = n + " of " + N;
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
  name: "extract",
  means: "Seven slides in a row; from each, its content lifts out and docks as a row in one structured outline above.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
