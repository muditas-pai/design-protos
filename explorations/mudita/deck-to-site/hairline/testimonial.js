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

const W = 112, D = 70;
const star = (F, cx, cy, r) => { const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r; pts.push(F.at(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)); } return poly(pts); };
/** "75%" as segment strokes in a w × h cell, drawn on a face */
const digits = (F, u, v, h) => {
  const w = h * 0.55, L = (a, b, c, d) => F.line(u + a, v + b, u + c, v + d);
  const seven = L(0, 0, w, 0) + L(w, 0, w * 0.45, h);
  const u2 = w + h * 0.25, five = F.line(u2 + w, v, u2, v) + F.line(u2, v, u2, v + h * 0.48) + F.line(u2, v + h * 0.48, u2 + w, v + h * 0.48) + F.line(u2 + w, v + h * 0.48, u2 + w, v + h) + F.line(u2 + w, v + h, u2, v + h);
  const u3 = u2 + w + h * 0.3, pct = F.ring(u3 + h * 0.12, v + h * 0.14, h * 0.12, 12) + F.ring(u3 + w * 0.78, v + h * 0.86, h * 0.12, 12) + F.line(u3 + w * 0.9, v, u3, v + h);
  return seven + five + pct;
};

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.0);
  fit(C, [[0, 0, 0], [W, D, 0], [W, 0, 0], [0, D, 0], [12, 12, 18], [86, 10, 16]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const card = solid(g);
  slab(P, front, card, 0, 0, W, D, 0, 2, 5);
  const T = boxFaces(P, 0, 0, 0, W, D, 2).top;
  const quote = mk("path", { class: "fine" }, g), stars = mk("path", { class: "fine nf" }, g), lit = mk("path", { class: "fine nf hi" }, g);
  const av = solid(g), face = mk("path", { class: "fine" }, g), stat = solid(g), num = mk("path", { class: "fine nf hi" }, g), cap = mk("path", { class: "fine" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.8, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const f = t - Math.floor(t), back = E(clamp((f - 0.9) / 0.1, 0, 1));
    // the person: an avatar disc rises with a face on it
    const a = E(clamp((f - 0.02) / 0.14, 0, 1)) * (1 - back), az = 2 + a * 6;
    slab(P, front, av, 6, 6, 22, 22, 2, az, 8);
    const A = boxFaces(P, 6, 6, 2, 22, 22, az).top;
    face.setAttribute("d", a > 0.5 ? A.ring(8, 6.4, 2.6, 16) + "M" + [[3.6, 12.6], [5, 10.4], [8, 9.6], [11, 10.4], [12.4, 12.6]].map((p) => A.at(p[0], p[1]).map((v) => v.toFixed(2)).join(" ")).join("L") : "");
    // the quote writes beside it
    const q = clamp((f - 0.16) / 0.24, 0, 1) * (1 - back), lines = [[28, 8, 66], [28, 13, 62], [28, 18, 56], [28, 23, 48]];
    quote.setAttribute("d", (q > 0 ? T.line(28, 4, 32, 4) + T.line(28, 4, 28, 1.6) : "") + lines.map(([u, v, e], i) => { const s = clamp(q * 4 - i, 0, 1); return s > 0 ? T.line(u, v, u + (e - u) * s, v) : ""; }).join(""));
    // five stars, filling one by one
    const s = clamp((f - 0.4) / 0.16, 0, 1) * (1 - back);
    let o = "", h = "";
    for (let k = 0; k < 5; k++) (k < Math.round(s * 5) ? (h += star(T, 32 + k * 8, 34, 3)) : (o += star(T, 32 + k * 8, 34, 3)));
    stars.setAttribute("d", o); lit.setAttribute("d", h);
    // the result: a tile rises with the number on it
    const n = E(clamp((f - 0.56) / 0.2, 0, 1)) * (1 - back), nz = 2 + n * 9;
    slab(P, front, stat, 74, 6, 106, 42, 2, nz, 4);
    const S = boxFaces(P, 74, 6, 2, 106, 42, nz).top;
    num.setAttribute("d", n > 0.4 ? digits(S, 4, 5, 15) : "");
    cap.setAttribute("d", n > 0.4 ? S.line(4, 27, 26, 27) + S.line(4, 31, 18, 31) : "");
    if (over) read.textContent = f < 0.16 ? "customer" : f < 0.4 ? "quote" : f < 0.56 ? "rating" : "result";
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
  name: "testimonial",
  means: "A case study coming together: the customer's face, their quote, a five-star rating and the result in one big number.",
  rules: [2, 5, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 140], [240, 200], null],
  mount,
});
