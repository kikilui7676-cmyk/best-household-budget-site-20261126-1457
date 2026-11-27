// HomeLedger charts — hand-drawn canvas charts, no libraries, no network.
// charts.js draws two things and nothing else: a donut of spending by envelope
// and a grouped bar chart of the last four months. Both are pure functions of
// the numbers they are given, so the same data always draws the same picture.

export function drawDonut(canvas, slices, centerLabel, centerValue) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 6;
  const inner = outer * 0.62;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = total > 0 ? (s.value / total) * Math.PI * 2 : 0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  // Punch the hole and label the middle.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#24312f';
  ctx.textAlign = 'center';
  ctx.font = '700 22px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(centerValue, cx, cy - 2);
  ctx.fillStyle = '#5d6d6a';
  ctx.font = '13px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(centerLabel, cx, cy + 20);
}

export function drawBars(canvas, months, series, colors) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const padL = 52;
  const padR = 12;
  const padT = 14;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  let max = 0;
  for (const s of series) for (const v of s.values) max = Math.max(max, v);
  max = Math.ceil(max / 1000) * 1000;
  // Gridlines and the dollar scale on the left.
  ctx.strokeStyle = '#e3e8e6';
  ctx.fillStyle = '#5d6d6a';
  ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    const val = max - (max * i) / 4;
    ctx.fillText('$' + val.toLocaleString('en-US'), padL - 8, y + 4);
  }
  // One group per month, one bar per series inside the group.
  const groupW = plotW / months.length;
  const barW = Math.min(34, (groupW - 18) / series.length);
  months.forEach((month, mi) => {
    const gx = padL + mi * groupW;
    series.forEach((s, si) => {
      const v = s.values[mi];
      const bh = (v / max) * plotH;
      const x = gx + (groupW - barW * series.length) / 2 + si * barW;
      const y = padT + plotH - bh;
      ctx.fillStyle = colors[si];
      ctx.fillRect(x, y, barW - 3, bh);
      if (si === series.length - 1) {
        ctx.fillStyle = '#24312f';
        ctx.font = '700 12px system-ui, -apple-system, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('$' + v.toLocaleString('en-US'), x + (barW - 3) / 2, y - 5);
      }
    });
    ctx.fillStyle = '#24312f';
    ctx.font = '13px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(month, gx + groupW / 2, h - 10);
  });
  // Legend, drawn under the chart's top edge so it never overlaps a bar.
  let lx = padL;
  series.forEach((s, si) => {
    ctx.fillStyle = colors[si];
    ctx.fillRect(lx, 2, 12, 12);
    ctx.fillStyle = '#24312f';
    ctx.font = '13px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(s.label, lx + 17, 12);
    lx += 17 + ctx.measureText(s.label).width + 22;
  });
}
