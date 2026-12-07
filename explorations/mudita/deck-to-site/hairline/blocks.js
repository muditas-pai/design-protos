/**
 * Blocks: a home page built up out of a board. The nav rises first, then the
 * hero and its picture, then three cards and the footer, each section pushed
 * up out of the page in turn, the one rising bright; then they sink back. The
 * sections carry their content as fine lines. The pointer slows the build; the
 * read-out names the section rising. The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, EASE_LIFT,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces,
} = HL;

const PW = 84, PD = 112;
/** [name, x0, y0, x1, y1, height, detail] in page units, back to front. */
const SEC = [
  ["nav", 6, 6, 78, 16, 3, (F, w, d) => F.top.rect(4, 3, 12, d - 3, 1) + F.top.line(w - 30, d / 2, w - 22, d / 2) + F.top.line(w - 18, d / 2, w - 10, d / 2)],
  ["hero", 6, 22, 44, 50, 6, (F, w, d) => F.top.line(4, 6, w - 6, 6) + F.top.line(4, 11, w - 12, 11) + F.top.line(4, 16, w - 18, 16) + F.top.rect(4, d - 9, 18, d - 4, 2.4)],
  ["picture", 50, 22, 78, 50, 9, (F, w, d) => F.top.line(3, d - 5, 10, d - 14) + F.top.line(10, d - 14, 16, d - 8) + F.top.line(16, d - 8, 25, d - 18) + F.top.ring(w - 7, 7, 3, 16)],
  ["card 1", 6, 58, 28, 82, 5, (F, w) => F.top.rect(3, 3, w - 3, 11, 1) + F.top.line(3, 16, w - 5, 16)],
  ["card 2", 31, 58, 53, 82, 5, (F, w) => F.top.rect(3, 3, w - 3, 11, 1) + F.top.line(3, 16, w - 5, 16)],
  ["card 3", 56, 58, 78, 82, 5, (F, w) => F.top.rect(3, 3, w - 3, 11, 1) + F.top.line(3, 16, w - 5, 16)],
  ["footer", 6, 90, 78, 104, 2.5, (F, w, d) => F.top.line(4, d / 2, 26, d / 2) + F.top.rect(w - 20, 3, w - 4, d - 3, 2)],
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[0, 0, 0], [PW, PD, 0], [PW, 0, 0], [0, PD, 0], [64, 36, 18]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const [o, i] = rings(0, 0, PW, PD, 4, 1.4);
  put(solid(g), prism(P, front, o, i, 0, 3));
  // each section's footprint on the board, as a fine outline, before it rises
  const B = boxFaces(P, 0, 0, 0, PW, PD, 3);
  mk("path", { class: "fine", d: SEC.map(([, x0, y0, x1, y1]) => B.top.rect(x0, y0, x1, y1, 2)).join("") }, g);
  const secs = SEC.map(() => ({ el: solid(g), f: mk("path", { class: "fine" }, g) }));

  let pace = value, t = 0, over = false;
  const REST = 0.7, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), sink = E(clamp((f - 0.84) / 0.14, 0, 1));
    let rising = "";
    secs.forEach((s, i) => {
      const [name, x0, y0, x1, y1, h, det] = SEC[i];
      const p = E(clamp((f - 0.04 - i * 0.085) / 0.2, 0, 1)) * (1 - sink), z1 = 3 + Math.max(0.4, h * 1.6 * p);
      if (p > 0.02 && p < 0.98 && !sink) rising = name;
      const [r0, r1] = rings(x0, y0, x1, y1, 2.4, 0.9);
      put(s.el, prism(P, front, r0, r1, 3, z1));
      s.f.setAttribute("d", p > 0.4 ? det(boxFaces(P, x0, y0, 3, x1, y1, z1), x1 - x0, y1 - y0) : "");
      s.el.sil.classList.toggle("hi", name === rising || (!rising && i === 2));
    });
    if (over) read.textContent = rising || (sink ? "clear" : "page");
  }

  const R = register(stage, (dt) => {
    if (reducedMotion()) { t = REST; draw(); return false; }
    stepS(rate, dt);
    t += dt * pace * rate.x;
    draw();
    return true;
  });
  bag.add(R.unregister);
  bag.add(pointer(stage, {
    move: () => { over = true; rate.t = 0.3; R.wake(); },
    leave: () => { over = false; rate.t = 1; read.textContent = "rest"; R.wake(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { pace = v; R.wake(); }, destroy: bag.dispose };
}

hairline({
  name: "blocks",
  means: "A home page rising out of a board section by section: nav, hero, picture, cards, footer.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 150], [240, 200], null],
  mount,
});
