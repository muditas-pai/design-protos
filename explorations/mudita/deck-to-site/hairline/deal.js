/**
 * Deal: a stack of photo prints, and three dealt from it one after another into
 * a row, each landing a little askew; then they are gathered back onto the
 * stack. Every print carries its picture. The pointer slows the dealing; the
 * read-out counts the prints dealt. The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rrect, spring, stepS, rad, lerp, EASE_LIFT,
  mk, pointer, put, register, disposer, solid, reducedMotion, face,
} = HL;

const PW = 22, PD = 16, TK = 1.2, STACK = [-6, 4], N = 5;
const SPOT = [[36, -16, rad(-7)], [62, 8, rad(5)], [88, 32, rad(-4)]];

const turn = (ring, a, x, y) => {
  const c = Math.cos(a), s = Math.sin(a);
  return ring.map((q) => ({ u: x + q.u * c - q.v * s, v: y + q.u * s + q.v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c }));
};

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.0);
  fit(C, [[-32, -16, 0], [112, 50, 0], [112, -36, 0], [-32, 24, 0], [-6, 4, 30]], 200, 170);
  const P = proj(C), front = facing(C);
  const ring0 = rrect(-PW, -PD, PW, PD, 1.4), inner0 = rrect(-PW + 0.6, -PD + 0.6, PW - 0.6, PD - 0.6, 0.8);
  const g = mk("g", {}, svg);
  const pic = (F) => F.rect(-18, -12, 18, 7, 0.6) + F.line(-16, 4, -6, -5) + F.line(-6, -5, 1, 1) + F.line(1, 1, 8, -7) + F.line(8, -7, 16, 3) + F.ring(11, -7, 2.2, 14);
  const card = () => ({ el: solid(g), f: mk("path", { class: "fine" }, g) });
  const stack = [], dealt = SPOT.map(card);
  for (let i = 0; i < N; i++) stack.push(card());
  const paint = (c, x, y, z, a) => {
    put(c.el, prism(P, front, turn(ring0, a, x, y), turn(inner0, a, x, y), z, z + TK));
    c.f.setAttribute("d", pic(face(P, [x, y, z + TK], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1])));
  };

  let pace = value, t = 0, over = false;
  const REST = 0.66, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t);
    const gather = E(clamp((f - 0.8) / 0.18, 0, 1));
    let count = 0;
    // dealt prints go first: they lie lower than the stack and nearer the floor
    dealt.forEach((c, i) => {
      const p = E(clamp((f - 0.06 - i * 0.22) / 0.2, 0, 1)) * (1 - gather);
      if (p > 0.5) count++;
      const [x, y, a] = SPOT[i], top = (N + 1) * (TK + 0.3);
      const arc = Math.sin(Math.PI * p) * 10;
      paint(c, lerp(STACK[0], x, p), lerp(STACK[1], y, p), lerp(top, 0, p) + arc, lerp(0, a, p));
      c.el.sil.classList.toggle("hi", i === 2);
    });
    stack.forEach((c, i) => paint(c, STACK[0] + (i % 2 ? 0.6 : -0.4), STACK[1], i * (TK + 0.3), rad(i % 2 ? 2 : -1.5)));
    // the print in flight is painted last, above the stack
    const fl = dealt.findIndex((_, i) => f > 0.06 + i * 0.22 && f < 0.26 + i * 0.22);
    if (fl >= 0) g.appendChild(dealt[fl].el.g), g.appendChild(dealt[fl].f);
    else dealt.forEach((c) => { g.insertBefore(c.f, stack[0].el.g); g.insertBefore(c.el.g, c.f); });
    if (over) read.textContent = count + " of 3";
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
  name: "deal",
  means: "Three photo prints dealt from a stack into a row, then gathered back.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[160, 150], [260, 190], null],
  mount,
});
