/**
 * Sorter: a deck's seven slides laid out on a board, as in a slide sorter, and
 * a reading frame moving over them in order. The slide it settles on lifts a
 * little, is read, and sets down. Every slide carries its layout. The pointer
 * slows the reading; the read-out names the slide. The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, lerp, EASE_LIFT, seg,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces,
} = HL;

const W = 40, D = 22.5, GX = 8, GY = 9, X0 = 8, Y0 = 9;
const CELLS = [0, 1, 2, 3, 4, 5, 6].map((i) => [X0 + (i % 4) * (W + GX) + (i > 3 ? (W + GX) / 2 : 0), Y0 + Math.floor(i / 4) * (D + GY)]);
const BW = X0 * 2 + 4 * W + 3 * GX, BD = Y0 * 2 + 2 * D + GY;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.78);
  fit(C, [[0, 0, 0], [BW, BD, 0], [BW, 0, 0], [0, BD, 0], [BW / 2, BD / 2, 16]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const [o, i] = rings(0, 0, BW, BD, 5, 1.4);
  put(solid(g), prism(P, front, o, i, -4, 0));
  const layout = (F) => F.top.line(4, 4.5, 18, 4.5) + F.top.line(4, 9, 15, 9) + F.top.line(4, 12.5, 13, 12.5) + F.top.rect(22, 4, W - 4, D - 4, 1);
  const slides = CELLS.map(() => ({ el: solid(g), f: mk("path", { class: "fine" }, g) }));
  const frame = mk("path", { class: "fine nf hi" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.5, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const k = Math.floor(t), f = t - k;
    // three slides read in a pass, so seven take a little over two steps
    const sub = f * 3, j = Math.floor(sub), u = sub - j, a = (k * 3 + j) % 7, b = (k * 3 + j + 1) % 7;
    const m = E(clamp(u / 0.4, 0, 1)), lift = u < 0.45 ? 0 : u < 0.65 ? E((u - 0.45) / 0.2) : 1 - E(clamp((u - 0.75) / 0.25, 0, 1));
    slides.forEach((s, i) => {
      const [x, y] = CELLS[i], z = i === b ? lift * 7 : 0;
      const [r0, r1] = rings(x, y, x + W, y + D, 1.6, 0.7);
      put(s.el, prism(P, front, r0, r1, z, z + 1.2));
      s.f.setAttribute("d", layout(boxFaces(P, x, y, z, x + W, y + D, z + 1.2)));
      s.el.sil.classList.toggle("hi", i === b && lift > 0.05);
    });
    const [ax, ay] = CELLS[a], [bx, by] = CELLS[b], x = lerp(ax, bx, m), y = lerp(ay, by, m), z = 1.3 + (lift > 0 ? lift * 7 : 0);
    const c = (u2, v2) => P(u2, v2, z), L = 6, x0 = x - 3, y0 = y - 3, x1 = x + W + 3, y1 = y + D + 3;
    frame.setAttribute("d", seg(c(x0, y0 + L), c(x0, y0)) + seg(c(x0, y0), c(x0 + L, y0)) + seg(c(x1 - L, y0), c(x1, y0)) + seg(c(x1, y0), c(x1, y0 + L))
      + seg(c(x1, y1 - L), c(x1, y1)) + seg(c(x1, y1), c(x1 - L, y1)) + seg(c(x0 + L, y1), c(x0, y1)) + seg(c(x0, y1), c(x0, y1 - L)));
    g.appendChild(slides[b].el.g); g.appendChild(slides[b].f); g.appendChild(frame);
    if (over) read.textContent = "slide " + (b + 1);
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
  name: "sorter",
  means: "Seven slides laid out as in a slide sorter, and a reading frame moving over them in order.",
  rules: [5, 6, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 150], [250, 190], null],
  mount,
});
