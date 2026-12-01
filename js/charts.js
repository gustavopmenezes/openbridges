// OpenBridges — Chart.js sob demanda, com cores lidas dos tokens CSS e re-tema no modo escuro.
import { loadScript, html, raw, fmtInt } from './utils.js';

const CHART_URL = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.9/dist/chart.umd.js';
const CHART_SRI = 'sha384-4W8gMhOYqk0FPg9sAMkb3g/P2fXtzbUyDUUgMlA1EEig8z/U/13EYUjErc1H382b';

export async function ensureChart() {
  if (window.Chart) return window.Chart;
  await loadScript(CHART_URL, { integrity: CHART_SRI });
  if (!window.Chart) throw new Error('Chart.js indisponível');
  return window.Chart;
}

export function tokens() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n) => cs.getPropertyValue(n).trim();
  return {
    surface: v('--chart-surface'),
    grid: v('--chart-grid'),
    axis: v('--chart-axis'),
    ink: v('--chart-ink'),
    ink2: v('--chart-ink-2'),
    series: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => v(`--series-${i}`)),
    ramp: [1, 2, 3, 4].map((i) => v(`--ramp-${i}`)),
    danger: v('--danger'),
    font: v('--font-body') || 'system-ui, sans-serif',
    mono: v('--font-mono') || 'monospace',
  };
}

/** Opções-base: grade em linha fina, eixos discretos, tooltip com tokens. */
export function baseOptions(t, { horizontal = false, xTitle = '', yTitle = '', tickFormat = null, legend = false, stacked = false } = {}) {
  const valueAxis = horizontal ? 'x' : 'y';
  const catAxis = horizontal ? 'y' : 'x';
  const tickFont = { family: t.font, size: 11 };
  const scales = {
    [valueAxis]: {
      beginAtZero: true,
      stacked,
      grid: { color: t.grid, drawTicks: false },
      border: { display: false },
      ticks: { color: t.ink2, font: { family: t.mono, size: 11 }, padding: 6, ...(tickFormat ? { callback: (val) => tickFormat(val) } : {}) },
      title: { display: !!(horizontal ? xTitle : yTitle), text: horizontal ? xTitle : yTitle, color: t.ink2, font: tickFont },
    },
    [catAxis]: {
      stacked,
      grid: { display: false },
      border: { color: t.axis },
      ticks: { color: t.ink, font: tickFont, autoSkip: false },
      title: { display: !!(horizontal ? yTitle : xTitle), text: horizontal ? yTitle : xTitle, color: t.ink2, font: tickFont },
    },
  };
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 350 },
    indexAxis: horizontal ? 'y' : 'x',
    interaction: { mode: 'nearest', intersect: false, axis: horizontal ? 'y' : 'x' },
    layout: { padding: { top: 4, right: 12, bottom: 0, left: 0 } },
    plugins: {
      legend: {
        display: legend,
        position: 'top',
        align: 'start',
        labels: { color: t.ink, font: { family: t.font, size: 12 }, boxWidth: 12, boxHeight: 12, usePointStyle: true, pointStyle: 'rectRounded' },
      },
      tooltip: {
        backgroundColor: t.surface,
        titleColor: t.ink,
        bodyColor: t.ink,
        borderColor: t.axis,
        borderWidth: 1,
        padding: 10,
        titleFont: { family: t.font, weight: '600' },
        bodyFont: { family: t.mono },
        displayColors: true,
        boxPadding: 4,
      },
    },
    scales,
  };
}

/** Barras finas com ponta arredondada só no lado do dado. */
export function barStyle(color, horizontal) {
  return {
    backgroundColor: color,
    hoverBackgroundColor: color,
    borderRadius: horizontal ? { topRight: 4, bottomRight: 4, topLeft: 0, bottomLeft: 0 } : { topLeft: 4, topRight: 4, bottomLeft: 0, bottomRight: 0 },
    borderSkipped: false,
    maxBarThickness: 26,
    barPercentage: 0.82,
    categoryPercentage: 0.82,
  };
}

const registry = new Set();

/**
 * Cria um gráfico a partir de build(tokens) → config. Recria no re-tema.
 * Se Chart.js não carregar, deixa uma mensagem no lugar (a tabela continua disponível).
 */
export async function makeChart(canvas, build) {
  if (!canvas) return null;
  try {
    const Chart = await ensureChart();
    const entry = { canvas, build, chart: null };
    entry.chart = new Chart(canvas, build(tokens()));
    registry.add(entry);
    return entry;
  } catch (err) {
    const box = canvas.parentElement;
    if (box && !box.querySelector('.chart-fallback')) {
      const p = document.createElement('p');
      p.className = 'chart-fallback';
      p.textContent = 'Não foi possível carregar a biblioteca de gráficos (sem conexão com o CDN). Os dados estão na tabela abaixo.';
      box.appendChild(p);
    }
    return null;
  }
}

export function rethemeCharts() {
  if (!window.Chart) return;
  const t = tokens();
  for (const entry of registry) {
    if (!entry.canvas.isConnected) { registry.delete(entry); continue; }
    try {
      entry.chart.destroy();
      entry.chart = new window.Chart(entry.canvas, entry.build(t));
    } catch { /* ignora */ }
  }
}

/** Tabela gêmea acessível: labels × datasets. */
export function chartTable(labels, columns, { firstHeader = 'Categoria', format = fmtInt } = {}) {
  const head = [firstHeader, ...columns.map((c) => c.label)];
  return html`<div class="table-wrap"><table class="mini-table"><thead><tr>${head.map((h, i) => html`<th${raw(i ? ' class="num"' : '')}>${h}</th>`)}</tr></thead><tbody>${labels.map((l, r) => html`<tr><td>${Array.isArray(l) ? l.join(' ') : l}</td>${columns.map((c) => html`<td class="num">${c.values[r] == null ? '—' : (c.format || format)(c.values[r])}</td>`)}</tr>`)}</tbody></table></div>`;
}

/** Quebra rótulos longos em linhas (Chart.js aceita array de strings). */
export function wrapLabel(text, max = 22) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.length > 1 ? lines : lines[0] || '';
}

/** Texto para aria-label (usar com setAttribute, que já trata o escape). */
export const ariaSummary = (title, labels, values, fmt = fmtInt) =>
  `${title}: ` + labels.map((l, i) => `${Array.isArray(l) ? l.join(' ') : l} ${values[i] == null ? 'sem dado' : fmt(values[i])}`).join('; ');
