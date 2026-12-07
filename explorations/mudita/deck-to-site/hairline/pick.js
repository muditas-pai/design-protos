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

const S = 20, G = 5, COLS = 4, ROWS = 3, LX = 0, LY = -58;
const SLOTS = [[LX, LY, LX + 52, LY + 30], [LX + 56, LY, LX + 82, LY + 13], [LX + 56, LY + 17, LX + 82, LY + 30]];
const PICKS = [5, 2, 11];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.0);
  fit(C, [[0, 0, 0], [COLS * (S + G), ROWS * (S + G), 0], [LX + 86, LY - 4, 0], [LX - 4, LY - 4, 0], [40, -20, 18]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  // the layout's slots, as fine outlines on a thin page
  const page = solid(g);
  slab(P, front, page, LX - 4, LY - 4, LX + 86, LY + 34, -1.2, 0, 3);
  const T = boxFaces(P, LX - 4, LY - 4, -1.2, LX + 86, LY + 34, 0).top;
  mk("path", { class: "fine", d: SLOTS.map(([a, b, c, d]) => T.rect(a - LX + 4, b - LY + 4, c - LX + 4, d - LY + 4, 1.4)).join("") }, g);
  const pic = (F, w, d) => F.line(2, d - 3, w * 0.35, d * 0.4) + F.line(w * 0.35, d * 0.4, w * 0.55, d * 0.65) + F.line(w * 0.55, d * 0.65, w - 2, d * 0.25) + F.ring(w * 0.75, d * 0.3, Math.min(w, d) * 0.1, 12);
  const tiles = [];
  for (let i = 0; i < COLS * ROWS; i++) tiles.push({ el: solid(g), f: mk("path", { class: "fine" }, g) });

  let pace = value, t = 0, over = false;
  const REST = 0.7, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.84) / 0.16, 0, 1));
    let n = 0, fly = -1;
    tiles.forEach((tl, i) => {
      const x0 = (i % COLS) * (S + G), y0 = Math.floor(i / COLS) * (S + G), k = PICKS.indexOf(i);
      let box = [x0, y0, x0 + S, y0 + S], z = 0;
      if (k >= 0) {
        const p = E(clamp((f - 0.06 - k * 0.22) / 0.24, 0, 1)) * (1 - back);
        if (p > 0.5) n++;
        if (p > 0.001 && p < 0.999) fly = i;
        const s = SLOTS[k];
        box = box.map((v, j) => lerp(v, s[j], p));
        z = Math.sin(Math.PI * p) * 16 + p * 0.2;
      }
      slab(P, front, tl.el, box[0], box[1], box[2], box[3], z, z + 1.4, 1.6);
      tl.f.setAttribute("d", pic(boxFaces(P, box[0], box[1], z, box[2], box[3], z + 1.4).top, box[2] - box[0], box[3] - box[1]));
      tl.el.sil.classList.toggle("hi", i === fly);
    });
    if (fly >= 0) { g.appendChild(tiles[fly].el.g); g.appendChild(tiles[fly].f); }
    if (over) read.textContent = n + " of 3 placed";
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
  name: "pick",
  means: "A grid of image tiles; three lift out and fly into a page layout's slots, one big and two small.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
