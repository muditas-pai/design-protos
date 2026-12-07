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

/** blocks: [name, wide box, narrow box, height] */
const BL = [
  ["logo", [6, 5, 18, 11], [5, 5, 15, 11], 1.6], ["nav", [70, 6, 118, 10], [42, 6, 51, 10], 1.2],
  ["headline", [6, 18, 58, 30], [5, 16, 51, 26], 1.6], ["button", [6, 34, 26, 40], [5, 29, 23, 35], 3],
  ["hero image", [64, 16, 118, 44], [5, 38, 51, 60], 4],
  ["card 1", [6, 50, 40, 70], [5, 64, 51, 76], 2.6], ["card 2", [45, 50, 79, 70], [5, 79, 51, 91], 2.6], ["card 3", [84, 50, 118, 70], [5, 94, 51, 106], 2.6],
  ["feature image", [6, 76, 58, 98], [5, 110, 51, 126], 3.4], ["feature copy", [64, 78, 118, 96], [5, 129, 51, 139], 1.4],
  ["footer 1", [6, 104, 30, 114], [5, 144, 26, 151], 1.2], ["footer 2", [36, 104, 60, 114], [30, 144, 51, 151], 1.2], ["footer 3", [66, 104, 90, 114], [5, 154, 26, 161], 1.2], ["footer 4", [96, 104, 118, 114], [30, 154, 51, 161], 1.2],
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.45);
  fit(C, [[0, 0, 0], [124, 120, 0], [124, 0, 0], [0, 120, 0], [56, 166, 0], [0, 166, 0]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const frame = solid(g), blocks = BL.map(() => solid(g));

  let pace = value, t = 0, over = false;
  const REST = 0.55, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    const m = f < 0.1 ? 0 : f < 0.46 ? (f - 0.1) / 0.36 : f < 0.74 ? 1 : 1 - (f - 0.74) / 0.24;
    let moving = "";
    // the frame always wraps the blocks, so nothing hangs outside it mid-reflow
    let mx = 0, my = 0;
    const boxes = BL.map(([name, a, n], i) => { const q = E(clamp((m - i * 0.035) / 0.5, 0, 1)), box = a.map((v, j) => lerp(v, n[j], q)); mx = Math.max(mx, box[2]); my = Math.max(my, box[3]); return { q, box }; });
    slab(P, front, frame, 0, 0, mx + 6, my + 6, 0, 2, lerp(5, 9, E(m)));
    blocks.forEach((b, i) => {
      const [name, , , h] = BL[i], { q, box } = boxes[i];
      if (q > 0.05 && q < 0.95 && !moving) moving = name;
      const lift = Math.sin(Math.PI * q) * 6;
      slab(P, front, b, box[0], box[1], box[2], box[3], 2 + lift, 2 + lift + h, name === "button" ? 3 : 1.8);
      b.sil.classList.toggle("hi", name === "hero image");
    });
    if (over) read.textContent = m > 0.98 ? "phone" : m < 0.02 ? "laptop" : moving || "reflowing";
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
  name: "responsive",
  means: "A full page reflowing from a laptop's width to a phone's: nav, hero, cards, features and footer all rearrange into one column.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
