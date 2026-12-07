/**
 * Rack: seven presentation slides standing in a rack, front to back. One at a
 * time a slide rises out of its slot to be read, and drops back; the next one
 * forward follows. The front slide shows its layout; the rack, its slots. The
 * pointer slows the reading; the read-out names the slide up. The slider is
 * the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, EASE_LIFT,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces,
} = HL;

const N = 7, W = 72, H = 40.5, TK = 1.6, PITCH = 9, RZ = 9, RY0 = -4, RY1 = N * PITCH + 2, LIFT = 22;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.68);
  fit(C, [[-6, RY0, 0], [W + 6, RY1, 0], [W + 6, RY0, 0], [-6, RY1, 0], [W / 2, 0, H + LIFT + 4]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  // the rack's floor, then the slides back to front, then the rack's near lip over their feet
  const [f0, f1] = rings(-6, RY0, W + 6, RY1, 4, 1.4);
  put(solid(g), prism(P, front, f0, f1, 0, 3));
  const slides = [];
  for (let i = 0; i < N; i++) slides.push({ el: solid(g), f: mk("path", { class: "fine" }, g) });
  const [s0, s1] = rings(-6, RY0, 2, RY1, 2, 0.8);
  put(solid(g), prism(P, front, s0, s1, 3, RZ));
  const [e0, e1] = rings(W - 2, RY0, W + 6, RY1, 2, 0.8);
  put(solid(g), prism(P, front, e0, e1, 3, RZ));
  const side = boxFaces(P, W - 2, RY0, 3, W + 6, RY1, RZ).side;
  let slots = "";
  for (let i = 0; i < N; i++) slots += side.line(i * PITCH + 4 - RY0 - 1, 1.2, i * PITCH + 4 - RY0 - 1, RZ - 4);
  mk("path", { class: "fine", d: slots }, g);
  mk("path", { class: "hatch", d: side.hatch(1, 1, RY1 - RY0 - 1, RZ - 4, 3, 90) }, g);
  const layout = (F) => F.front.line(6, 7, 34, 7) + F.front.line(6, 13, 28, 13) + F.front.line(6, 18, 24, 18) + F.front.rect(40, 6, W - 6, H - 7, 1.4) + F.front.line(42, H - 10, 52, H - 18) + F.front.line(52, H - 18, 58, H - 13) + F.front.line(58, H - 13, W - 8, H - 22);

  let pace = value, t = 0, over = false;
  const REST = 0.5, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), k = Math.floor(t);
    // two slides read in a pass
    const sub = f * 2, j = Math.floor(sub), u = sub - j, up = (k * 2 + j) % N;
    const lift = u < 0.1 ? 0 : u < 0.45 ? E((u - 0.1) / 0.35) : u < 0.7 ? 1 : 1 - E((u - 0.7) / 0.3);
    slides.forEach((s, i) => {
      const y = i * PITCH + 2, z = 3 + (i === up ? lift * LIFT : 0);
      const [r0, r1] = rings(0, y, W, y + TK, 1, 0.5);
      put(s.el, prism(P, front, r0, r1, z, z + H));
      s.f.setAttribute("d", i === N - 1 || i === up ? layout(boxFaces(P, 0, y, z, W, y + TK, z + H)) : "");
      s.el.sil.classList.toggle("hi", i === up && lift > 0.05);
    });
    if (over) read.textContent = "slide " + (up + 1);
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
  name: "rack",
  means: "Seven presentation slides standing in a rack; one at a time rises out to be read.",
  rules: [5, 6, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 120], [240, 190], null],
  mount,
});
