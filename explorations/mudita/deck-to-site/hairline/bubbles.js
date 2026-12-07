/**
 * Bubbles: a phone lying on the desk, and a conversation lifting off its
 * screen. The visitor's bubble rises first; the copilot's rises after it, types
 * (three dots bobbing on its face), then writes its answer in lines; then both
 * settle back onto the glass. Dashed drops tie each bubble to where it came
 * from. The pointer over it slows the exchange; the read-out names who is
 * speaking. The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, EASE_LIFT, seg,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces, flatDot, place,
} = HL;

const PW = 46, PD = 92, PT = 4;
const A = { x0: -6, y0: 4, x1: 40, y1: 30, top: 56, tail: [33, 34] };
const Bq = { x0: 6, y0: 44, x1: 64, y1: 78, top: 30, tail: [13, 82] };
const TK = 5;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.0);
  fit(C, [[0, 0, 0], [PW, PD, 0], [62, 40, 0], [-6, 4, A.top + TK + 2], [64, 78, Bq.top + TK + 4], [0, PD, 0]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // The phone, flat: its body, the screen, the earpiece and the home bar.
  const [p0, p1] = rings(0, 0, PW, PD, 7, 1.4);
  put(solid(g), prism(P, front, p0, p1, 0, PT));
  const F = boxFaces(P, 0, 0, 0, PW, PD, PT);
  mk("path", { class: "fine", d: F.top.rect(3, 8, PW - 3, PD - 8, 4) + F.top.rect(PW / 2 - 6, 3.4, PW / 2 + 6, 5, 0.8) + F.top.line(PW / 2 - 7, PD - 4.4, PW / 2 + 7, PD - 4.4) + F.side.line(10, 1.6, 22, 1.6) }, g);
  const drops = mk("path", { class: "dash" }, g);
  const mA = flatDot(g, C, 1.5, "dot off"), mB = flatDot(g, C, 1.5, "dot off");

  const mkB = () => ({ tail: solid(g), body: solid(g), fine: mk("path", { class: "fine" }, g) });
  const ba = mkB(), bb = mkB();
  const dots = [0, 1, 2].map(() => mk("circle", { r: 0, class: "dot m" }, g));

  function bubble(b, r, z, lines, k) {
    const [t0, t1] = rings(r.tail[0] - 4.5, r.tail[1] - 4.5, r.tail[0] + 4.5, r.tail[1] + 4.5, 1.6, 0.9);
    put(b.tail, prism(P, front, t0, t1, z, z + TK));
    const [o, i] = rings(r.x0, r.y0, r.x1, r.y1, 10, 1.4);
    put(b.body, prism(P, front, o, i, z, z + TK));
    const T = boxFaces(P, r.x0, r.y0, z, r.x1, r.y1, z + TK);
    let d = "";
    lines.forEach(([u0, v, u1], n) => { const s = clamp(k * lines.length - n, 0, 1); if (s > 0.01) d += T.top.line(u0, v, u0 + (u1 - u0) * s, v); });
    b.fine.setAttribute("d", d);
  }

  let pace = value, t = 0, over = false; // starts at the top of its cycle; a still frame shows REST
  const REST = 0.74, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), sink = E(clamp((f - 0.88) / 0.12, 0, 1));
    const ua = E(clamp(f / 0.18, 0, 1)) * (1 - sink), ub = E(clamp((f - 0.2) / 0.18, 0, 1)) * (1 - sink);
    const za = PT + (A.top - PT) * ua, zb = PT + (Bq.top - PT) * ub;
    const typing = f > 0.4 && f < 0.58, write = clamp((f - 0.58) / 0.26, 0, 1) * (1 - sink);
    const ca = [(A.x0 + A.x1) / 2, (A.y0 + A.y1) / 2], cb = [(Bq.x0 + Bq.x1) / 2, (Bq.y0 + Bq.y1) / 2];
    place(mA, P(ca[0], ca[1], PT)); place(mB, P(cb[0], cb[1], PT));
    drops.setAttribute("d", (za > PT + 3 ? seg(P(ca[0], ca[1], PT), P(ca[0], ca[1], za)) : "") + (zb > PT + 3 ? seg(P(cb[0], cb[1], PT), P(cb[0], cb[1], zb)) : ""));
    bubble(ba, A, za, [[8, 9, 36], [8, 15, 26]], ua);
    bubble(bb, Bq, zb, [[10, 10, 46], [10, 16, 42], [10, 22, 28]], write);
    dots.forEach((el, i) => {
      const bob = typing ? Math.max(0, Math.sin((f - 0.4) * 44 - i * 1.1)) * 2.4 : 0;
      el.setAttribute("r", typing ? 1.9 : 0);
      place(el, P(Bq.x0 + 19 + i * 8, cb[1], zb + TK + bob));
    });
    bb.body.sil.classList.add("hi");
    if (over) read.textContent = f < 0.2 ? "visitor" : f < 0.88 ? (typing ? "typing" : "copilot") : "settle";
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
  name: "bubbles",
  means: "A phone on the desk, a visitor's question and the copilot's answer lifting off its screen in turn.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 110], [220, 180], null],
  mount,
});
