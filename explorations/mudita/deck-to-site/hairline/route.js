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

const W = 54, D = 72, IX = 92, IY = 52, IW = 34, ID = 26;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.95);
  fit(C, [[0, 0, 0], [IX + IW, IY + ID, 0], [IX + IW, 0, 0], [0, D, 0], [IX, IY, 22]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const card = solid(g);
  slab(P, front, card, 0, 0, W, D, 0, 2, 5);
  const T = boxFaces(P, 0, 0, 0, W, D, 2).top;
  mk("path", { class: "fine", d: T.rect(6, 8, W - 6, 16, 1.4) + T.rect(6, 22, W - 6, 30, 1.4) + T.rect(6, 36, W - 6, 50, 1.4) + T.rect(6, 58, 30, 66, 3) }, g);
  // the route, from the button to the inbox
  mk("path", { class: "dash nf", d: "M" + [[30, 62], [70, 62], [70, IY + ID / 2], [IX, IY + ID / 2]].map((p) => P(p[0], p[1], 0).map((v) => v.toFixed(2)).join(" ")).join("L") }, g);
  const inbox = solid(g);
  slab(P, front, inbox, IX, IY, IX + IW, IY + ID, 0, 3, 4);
  const stack = [0, 1, 2, 3].map(() => solid(g)), tile = solid(g);

  let pace = value, t = 0, over = false;
  const REST = 0.7, rate = spring(1), E = EASE_LIFT;
  const along = (s) => { const L = [[30, 62], [70, 62], [70, IY + ID / 2], [IX + IW / 2, IY + ID / 2]], seg2 = s * 3, k = Math.min(2, Math.floor(seg2)), u = seg2 - k; return [lerp(L[k][0], L[k + 1][0], u), lerp(L[k][1], L[k + 1][1], u)]; };

  function draw() {
    const k = Math.floor(t), f = t - k;
    const s = E(clamp((f - 0.08) / 0.6, 0, 1)), landed = f > 0.68;
    const n = (k % 3) + (landed ? 1 : 0);
    stack.forEach((b, i) => {
      if (i < n) slab(P, front, b, IX + 6, IY + 5, IX + IW - 6, IY + ID - 5, 3 + i * 2, 4.6 + i * 2, 2); else put(b, { sil: "", crease: "" });
      b.sil.classList.toggle("hi", landed && i === n - 1);
    });
    if (!landed && f > 0.08) { const [x, y] = along(s), z = 2 + Math.sin(Math.PI * s) * 10; slab(P, front, tile, x - 9, y - 6, x + 9, y + 6, z, z + 1.6, 2); tile.sil.classList.add("hi"); }
    else put(tile, { sil: "", crease: "" });
    if (over) read.textContent = landed ? "in the inbox" : "on its way";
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
  name: "route",
  means: "A form card sends each request along a dashed route into a sales inbox, where the requests stack up.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
