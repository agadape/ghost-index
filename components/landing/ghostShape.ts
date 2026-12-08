// A column that becomes a ghost: the top rounds into a head and the bottom edge turns scalloped.
export function ghostPath(ctx: CanvasRenderingContext2D, x: number, top: number, w: number, h: number, k: number) {
  const r = Math.min(w / 2, h / 2) * k;
  const bottom = top + h;
  ctx.beginPath();
  ctx.moveTo(x, bottom);
  ctx.lineTo(x, top + r);
  if (r > 0.5) ctx.arc(x + w / 2, top + r, w / 2, Math.PI, 0);
  else ctx.lineTo(x + w, top);
  ctx.lineTo(x + w, bottom);
  const waves = 3;
  const amp = Math.min(h * 0.18, w * 0.28) * k;
  for (let j = waves; j > 0; j--) {
    const x0 = x + (w * j) / waves;
    const x1 = x + (w * (j - 1)) / waves;
    ctx.quadraticCurveTo((x0 + x1) / 2, bottom - amp * 2, x1, bottom);
  }
  ctx.closePath();
}
