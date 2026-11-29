/**
 * Hand-rolled SVG charts for NestLedger (zero external dependencies).
 */

import { escapeHtml, formatPercent, formatUSD, formatUSDCompact } from './format.js';

/**
 * Render an SVG donut chart + legend for spending by category.
 */
export function renderCategoryDonut(byCategory, categoryMap) {
  const entries = Object.entries(byCategory)
    .filter(([, amt]) => amt > 0)
    .map(([id, amount]) => ({
      id,
      amount,
      cat: categoryMap[id] || { name: id, color: '#6b7280' },
    }))
    .sort((a, b) => b.amount - a.amount);

  const total = entries.reduce((sum, e) => sum + e.amount, 0);

  if (entries.length === 0 || total <= 0) {
    return `<div class="empty-chart">No expense transactions recorded yet.</div>`;
  }

  const size = 210;
  const cx = size / 2;
  const cy = size / 2;
  const r = 74;
  const strokeWidth = 28;
  const circumference = 2 * Math.PI * r;

  let offset = 0;
  const arcs = entries.map((entry) => {
    const frac = entry.amount / total;
    const dash = frac * circumference;
    const gap = Math.max(0, circumference - dash);
    const segment = `
      <circle
        cx="${cx}"
        cy="${cy}"
        r="${r}"
        fill="none"
        stroke="${entry.cat.color}"
        stroke-width="${strokeWidth}"
        stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}"
        stroke-dashoffset="${(-offset).toFixed(2)}"
        transform="rotate(-90 ${cx} ${cy})"
      >
        <title>${escapeHtml(entry.cat.name)}: ${formatUSD(entry.amount)} (${formatPercent(frac * 100)})</title>
      </circle>
    `;
    offset += dash;
    return segment;
  });

  const legend = entries
    .map((entry) => {
      const pct = (entry.amount / total) * 100;
      return `
        <div class="donut-legend-row">
          <span class="legend-left">
            <span class="legend-dot" style="background:${entry.cat.color}"></span>
            <span class="legend-name">${escapeHtml(entry.cat.name)}</span>
          </span>
          <span class="legend-right">
            <span class="legend-amt tabular">${formatUSDCompact(entry.amount)}</span>
            <span class="legend-pct tabular">${formatPercent(pct)}</span>
          </span>
        </div>
      `;
    })
    .join('');

  return `
    <div class="donut-layout">
      <div class="donut-svg-wrap">
        <svg viewBox="0 0 ${size} ${size}" class="donut-svg" role="img" aria-label="Spending by category donut chart">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#EFECE5" stroke-width="${strokeWidth}" />
          ${arcs.join('')}
          <text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-center-label">Total Spent</text>
          <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-center-value">${escapeHtml(formatUSDCompact(total))}</text>
        </svg>
      </div>
      <div class="donut-legend">${legend}</div>
    </div>
  `;
}

/**
 * Render an SVG vertical bar chart for weekly spending across the month.
 */
export function renderWeeklySpendingBars(transactions) {
  const weeks = [
    { label: 'Wk 1 (1–7)', total: 0 },
    { label: 'Wk 2 (8–14)', total: 0 },
    { label: 'Wk 3 (15–21)', total: 0 },
    { label: 'Wk 4 (22–30)', total: 0 },
  ];

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    const day = Number((tx.date || '').split('-')[2]);
    if (!day || Number.isNaN(day)) continue;
    if (day <= 7) weeks[0].total += tx.amount;
    else if (day <= 14) weeks[1].total += tx.amount;
    else if (day <= 21) weeks[2].total += tx.amount;
    else weeks[3].total += tx.amount;
  }

  const maxVal = Math.max(500, ...weeks.map((w) => w.total)) * 1.18;
  const avg = weeks.reduce((s, w) => s + w.total, 0) / 4;

  const w = 480;
  const h = 230;
  const padL = 52;
  const padR = 16;
  const padT = 24;
  const padB = 38;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const yFor = (v) => padT + plotH - (v / maxVal) * plotH;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const val = Math.round((maxVal * t) / 50) * 50;
    const y = yFor(val);
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#E8E4DB" stroke-width="1" />
      <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="chart-axis-text">${formatUSDCompact(val)}</text>
    `;
  });

  const colW = plotW / weeks.length;
  const barW = Math.min(54, colW * 0.52);

  const bars = weeks.map((wk, i) => {
    const x = padL + i * colW + (colW - barW) / 2;
    const y = yFor(wk.total);
    const barH = Math.max(2, padT + plotH - y);
    const cx = x + barW / 2;
    return `
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="6" fill="#1D6A4E" />
      <text x="${cx.toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="chart-bar-value">${formatUSDCompact(wk.total)}</text>
      <text x="${cx.toFixed(1)}" y="${h - 14}" text-anchor="middle" class="chart-axis-text">${wk.label}</text>
    `;
  });

  const avgY = yFor(avg);

  return `
    <svg viewBox="0 0 ${w} ${h}" class="bar-chart-svg" role="img" aria-label="Weekly spending bar chart">
      ${ticks.join('')}
      <line x1="${padL}" y1="${avgY.toFixed(1)}" x2="${w - padR}" y2="${avgY.toFixed(1)}" stroke="#D9822B" stroke-width="1.5" stroke-dasharray="5 4" />
      <text x="${w - padR}" y="${(avgY - 5).toFixed(1)}" text-anchor="end" class="chart-avg-label">Avg ${formatUSDCompact(avg)}/wk</text>
      ${bars.join('')}
    </svg>
  `;
}

/**
 * Render horizontal comparison bars for November vs October spending by category.
 */
export function renderMonthComparison(byCategory, priorSpending, categoryMap) {
  const rows = Object.keys(priorSpending)
    .map((id) => ({
      id,
      name: categoryMap[id]?.name || id,
      current: byCategory[id] || 0,
      prior: priorSpending[id] || 0,
    }))
    .sort((a, b) => Math.max(b.current, b.prior) - Math.max(a.current, a.prior))
    .slice(0, 6);

  const maxVal = Math.max(100, ...rows.flatMap((r) => [r.current, r.prior]));

  return `
    <div class="mom-legend">
      <span class="mom-legend-item"><span class="legend-dot" style="background:#1D6A4E"></span> Nov 2026</span>
      <span class="mom-legend-item"><span class="legend-dot" style="background:#C6C0B4"></span> Oct 2026</span>
    </div>
    <div class="mom-list">
      ${rows
        .map((r) => {
          const curPct = Math.min(100, (r.current / maxVal) * 100);
          const prevPct = Math.min(100, (r.prior / maxVal) * 100);
          const diff = r.current - r.prior;
          const diffLabel = diff === 0 ? 'Same' : diff > 0 ? `+${formatUSDCompact(diff)}` : `-${formatUSDCompact(Math.abs(diff))}`;
          const diffClass = diff > 0 ? 'badge-warn' : 'badge-ok';
          return `
            <div class="mom-row">
              <div class="mom-row-head">
                <span class="mom-cat">${escapeHtml(r.name)}</span>
                <span class="mom-vals tabular">
                  ${formatUSDCompact(r.current)} <span class="muted">vs ${formatUSDCompact(r.prior)}</span>
                  <span class="pill ${diffClass}">${diffLabel}</span>
                </span>
              </div>
              <div class="mom-bars">
                <div class="mom-bar-track"><div class="mom-bar mom-bar-cur" style="width:${curPct.toFixed(1)}%"></div></div>
                <div class="mom-bar-track"><div class="mom-bar mom-bar-prev" style="width:${prevPct.toFixed(1)}%"></div></div>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}
