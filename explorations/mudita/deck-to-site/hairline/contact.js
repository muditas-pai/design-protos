/**
 * Contact: a contact sheet of nine frames and a crop frame that moves across
 * it. Where it settles, that frame lifts out of the sheet as a print, and sets
 * back. Each frame carries its picture, a ridge and a sun; the sheet, its
 * sprocket holes. The pointer slows the choosing; the read-out names the frame.
 * The slider is the pace.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, EASE_LIFT, lerp, poly,
  mk, pointer, put, register, disposer, solid, reducedMotion, boxFaces, seg,
} = HL;

const SW = 120, SD = 96, FW = 30, FD = 22, CX = [12, 45, 78], CY = [14, 40, 66], PICK = [4, 2, 6, 8, 0];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.9);
  fit(C, [[0, 0, 0], [SW, SD, 0], [SW, 0, 0], [0, SD, 0], [60, 40, 26]], 200, 170);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const [o, i] = rings(0, 0, SW, SD, 3, 1);
  put(solid(g), prism(P, front, o, i, 0, 1.6));
  const T = boxFaces(P, 0, 0, 0, SW, SD, 1.6).top;
  let holes = "";
  for (let u = 6; u < SW - 4; u += 8) holes += T.rect(u, 3.5, u + 4, 7, 0.8) + T.rect(u, SD - 7, u + 4, SD - 3.5, 0.8);
  const frames = [];
  CY.forEach((y) => CX.forEach((x) => frames.push({ x, y })));
  const pic = (F, w, h) => F.rect(0, 0, w, h, 1) + F.line(2, h - 4, 9, h - 11) + F.line(9, h - 11, 14, h - 7) + F.line(14, h - 7, 21, h - 15) + F.line(21, h - 15, w - 2, h - 5) + F.ring(w - 7, 6, 2.4, 14);
  let d = holes;
  frames.forEach((fr) => { d += pic(boxFaces(P, fr.x, fr.y, 0, fr.x + FW, fr.y + FD, 1.6).top, FW, FD); });
  mk("path", { class: "fine", d }, g);
  const print = solid(g), pf = mk("path", { class: "fine" }, g), crop = mk("path", { class: "fine nf hi" }, g);

  let pace = value, t = 0, over = false;
  const REST = 0.62, rate = spring(1), E = EASE_LIFT;

  function draw() {
    const k = Math.floor(t), f = t - k, a = frames[PICK[k % PICK.length]], b = frames[PICK[(k + 1) % PICK.length]];
    const m = E(clamp(f / 0.34, 0, 1)), x = lerp(a.x, b.x, m), y = lerp(a.y, b.y, m);
    const lift = f < 0.4 ? 0 : f < 0.58 ? E((f - 0.4) / 0.18) : f < 0.82 ? 1 : 1 - E((f - 0.82) / 0.16);
    const z = 1.6 + lift * 16;
    if (lift > 0.01) {
      const [r0, r1] = rings(b.x - 2, b.y - 2, b.x + FW + 2, b.y + FD + 2, 1.2, 0.6);
      put(print, prism(P, front, r0, r1, z - 1, z));
      pf.setAttribute("d", pic(boxFaces(P, b.x, b.y, z - 1, b.x + FW, b.y + FD, z).top, FW, FD));
    } else { put(print, { sil: "", crease: "" }); pf.setAttribute("d", ""); }
    // the crop frame: four corner brackets, lifted a hair off the sheet
    const c = (u, v) => P(u, v, Math.max(1.8, z + 0.2) * (lift > 0.01 ? 1 : 0) || 1.8);
    const x0 = x - 3, y0 = y - 3, x1 = x + FW + 3, y1 = y + FD + 3, L = 6;
    crop.setAttribute("d", seg(c(x0, y0 + L), c(x0, y0)) + seg(c(x0, y0), c(x0 + L, y0)) + seg(c(x1 - L, y0), c(x1, y0)) + seg(c(x1, y0), c(x1, y0 + L))
      + seg(c(x1, y1 - L), c(x1, y1)) + seg(c(x1, y1), c(x1 - L, y1)) + seg(c(x0 + L, y1), c(x0, y1)) + seg(c(x0, y1), c(x0, y1 - L)));
    if (over) read.textContent = "frame " + (PICK[(k + 1) % PICK.length] + 1);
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
  name: "contact",
  means: "A crop frame moving over a contact sheet; the frame it picks lifts out as a print.",
  rules: [5, 6, 7, 9],
  range: [0.12, 0.28, 0.5],
  tour: [[200, 150], [240, 190], null],
  mount,
});
