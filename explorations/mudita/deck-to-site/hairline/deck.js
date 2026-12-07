/**
 * Deck: a stack of presentation slides being read. One at a time the top slide
 * lifts off, travels over and lands on a second pile, face up, three in a
 * pass; then the read pile is squared back onto the deck. Every slide carries
 * its layout: a title, two lines and a picture. The pointer slows the reading;
 * the read-out counts the slides read. The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, lerp, EASE_LIFT,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces,
} = HL;

const W = 64, D = 36, TK = 1.4, G = 2, N = 7, A = [0, 0], Bp = [30, 52], MOVE = 3;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.3);
  fit(C, [[0, 0, 0], [Bp[0] + W, Bp[1] + D, 0], [W, 0, 0], [Bp[0], Bp[1] + D, 0], [W / 2, D / 2, N * G + 22]], 200, 170);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const slides = [];
  for (let i = 0; i < N; i++) slides.push({ el: solid(g), f: mk("path", { class: "fine" }, g) });
  const layout = (F) => F.top.line(6, 7, 30, 7) + F.top.line(6, 13, 26, 13) + F.top.line(6, 18, 22, 18) + F.top.rect(36, 6, W - 6, D - 7, 1.4) + F.top.line(38, D - 10, 46, D - 16) + F.top.line(46, D - 16, 52, D - 12) + F.top.line(52, D - 12, W - 8, D - 20);
  function paint(s, x, y, z) {
    const [o, i] = rings(x, y, x + W, y + D, 2, 0.8);
    put(s.el, prism(P, front, o, i, z, z + TK));
    s.f.setAttribute("d", layout(boxFaces(P, x, y, z, x + W, y + D, z + TK)));
  }

  let pace = value, t = 0, over = false;
  const REST = 0.6, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.82) / 0.16, 0, 1));
    let read_ = 0;
    // slide i counts from the bottom; the top MOVE slides travel, the last first
    const placed = [];
    slides.forEach((s, i) => {
      const m = N - 1 - i; // 0 for the top slide
      let x = A[0], y = A[1], z = i * G, moving = false;
      if (m < MOVE) {
        const p = E(clamp((f - 0.04 - m * 0.25) / 0.22, 0, 1)) * (1 - back);
        if (p > 0.5) read_++;
        const zb = m * G, arc = Math.sin(Math.PI * p) * 18;
        x = lerp(A[0], Bp[0], p); y = lerp(A[1], Bp[1], p); z = lerp(i * G, zb, p) + arc;
        moving = p > 0.001 && p < 0.999;
      }
      placed.push({ s, x, y, z, moving, key: moving ? 1e9 : (x + y) * 0.01 + z });
      s.el.sil.classList.toggle("hi", moving || (i === N - 1 && f < 0.04));
    });
    placed.sort((a, b) => a.key - b.key).forEach((q) => { paint(q.s, q.x, q.y, q.z); g.appendChild(q.s.el.g); g.appendChild(q.s.f); });
    if (over) read.textContent = read_ + " read";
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
  name: "deck",
  means: "A stack of presentation slides; one at a time the top one lifts off onto a read pile.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
