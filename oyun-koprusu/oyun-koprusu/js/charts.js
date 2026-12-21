/* Oyun Köprüsü - grafik ve istatistik yardımcıları (harici kütüphane kullanılmaz) */
window.OK_CHART = (function () {
  const NS = "http://www.w3.org/2000/svg";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (v, d = 1) => (v == null || isNaN(v)) ? "–" : Number(v).toLocaleString("tr-TR", { maximumFractionDigits: d, minimumFractionDigits: 0 });

  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
  }

  /* Gruplanmış çubuk grafik: groups = [{ad, seriler:[{ad, deger, renk}]}] */
  function bars(svg, groups, unit) {
    const W = svg.clientWidth || 500, H = svg.clientHeight || 290;
    const m = { l: 56, r: 12, t: 30, b: 34 };
    const all = groups.flatMap(g => g.seriler.map(s => s.deger || 0));
    const max = niceMax(Math.max(...all, 0) * 1.1);
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    let out = "";
    for (let i = 0; i <= 4; i++) {
      const y = m.t + ih - ih * i / 4;
      out += `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end">${fmt(max * i / 4, 0)}</text>`;
    }
    const gw = iw / groups.length;
    groups.forEach((g, gi) => {
      const n = g.seriler.length, bw = Math.min(56, (gw * 0.7) / n);
      const x0 = m.l + gi * gw + (gw - bw * n) / 2;
      g.seriler.forEach((s, si) => {
        const h = ih * (s.deger || 0) / max, x = x0 + si * bw, y = m.t + ih - h;
        out += `<rect x="${x + 2}" y="${y}" width="${bw - 4}" height="${h}" rx="5" fill="${s.renk}"><title>${esc(g.ad + " " + s.ad + ": " + fmt(s.deger))}</title></rect>`;
        out += `<text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle">${fmt(s.deger, 0)}</text>`;
      });
      out += `<text x="${m.l + gi * gw + gw / 2}" y="${H - 10}" text-anchor="middle">${esc(g.ad)}</text>`;
    });
    out += `<text x="${m.l}" y="16">${esc(unit || "")}</text>`;
    svg.innerHTML = out;
  }

  /* Öğrenci bazında değişim: noktalar, her grupta ortalama çizgisi */
  function dots(svg, sets) {
    const W = svg.clientWidth || 500, H = svg.clientHeight || 290;
    const m = { l: 56, r: 12, t: 24, b: 34 };
    const vals = sets.flatMap(s => s.degerler);
    if (!vals.length) { svg.innerHTML = `<text x="20" y="40">Veri girildiğinde burada görünür.</text>`; return; }
    let lo = Math.min(...vals, 0), hi = Math.max(...vals, 0);
    const pad = (hi - lo) * 0.1 || 1; lo -= pad; hi += pad;
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const Y = v => m.t + ih - (v - lo) / (hi - lo) * ih;
    let out = "";
    for (let i = 0; i <= 4; i++) {
      const v = lo + (hi - lo) * i / 4, y = Y(v);
      out += `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end">${fmt(v, 0)}</text>`;
    }
    out += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/>`;
    const gw = iw / sets.length;
    sets.forEach((s, si) => {
      const cx = m.l + gw * si + gw / 2;
      s.degerler.forEach((v, i) => {
        const jit = ((i * 37) % 23 - 11) / 11 * gw * 0.22;
        out += `<circle cx="${cx + jit}" cy="${Y(v)}" r="5" fill="${s.renk}" opacity=".75"/>`;
      });
      const ort = s.degerler.reduce((a, b) => a + b, 0) / (s.degerler.length || 1);
      if (s.degerler.length) out += `<line x1="${cx - gw * 0.32}" x2="${cx + gw * 0.32}" y1="${Y(ort)}" y2="${Y(ort)}" stroke="${s.renk}" stroke-width="4" stroke-linecap="round"/><text x="${cx + gw * 0.34}" y="${Y(ort) + 4}">${fmt(ort)}</text>`;
      out += `<text x="${cx}" y="${H - 10}" text-anchor="middle">${esc(s.ad)}</text>`;
    });
    out += `<text x="${m.l}" y="14">Son test − ön test</text>`;
    svg.innerHTML = out;
  }

  /* İstatistik */
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
  const sd = a => { if (a.length < 2) return NaN; const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };

  function betacf(a, b, x) {
    let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d;
      const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-7) break;
    }
    return h;
  }
  function gammaln(x) {
    const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015;
    for (const v of c) s += v / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function ibeta(a, b, x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(gammaln(a + b) - gammaln(a) - gammaln(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  /* İki bağımsız grup için Welch t testi (iki yönlü) */
  function welch(a, b) {
    if (a.length < 2 || b.length < 2) return null;
    const va = sd(a) ** 2 / a.length, vb = sd(b) ** 2 / b.length;
    const t = (mean(a) - mean(b)) / Math.sqrt(va + vb);
    const df = (va + vb) ** 2 / (va ** 2 / (a.length - 1) + vb ** 2 / (b.length - 1));
    const p = ibeta(df / 2, 0.5, df / (df + t * t));
    const sp = Math.sqrt(((a.length - 1) * sd(a) ** 2 + (b.length - 1) * sd(b) ** 2) / (a.length + b.length - 2));
    return { t, df, p, d: (mean(a) - mean(b)) / sp };
  }

  return { bars, dots, mean, sd, welch, fmt, esc };
})();
