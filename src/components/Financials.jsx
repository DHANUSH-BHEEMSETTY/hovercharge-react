import { FINANCIAL_CHART_DATA, FINANCIAL_KPIS } from '../data/content';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, Filler, Tooltip, Legend, BarController, LineController,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Filler, Tooltip, Legend, BarController, LineController);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: {
      position: 'bottom',
      labels: { padding: 14, font: { size: 11, family: "'Spline Sans Mono', monospace" }, color: '#7C8A3E' },
    },
    tooltip: {
      backgroundColor: '#0C0D0A',
      borderColor: 'rgba(198,240,60,.3)',
      borderWidth: 1,
      callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ₹${ctx.raw.toLocaleString('en-IN')}` },
    },
  },
  scales: {
    y: {
      grid: { color: 'rgba(233,231,216,.06)' },
      ticks: { callback: (v) => `₹${(v / 1000).toFixed(0)}K`, color: '#7C8A3E', font: { family: "'Spline Sans Mono'" } },
    },
    x: { grid: { display: false }, ticks: { color: '#7C8A3E', font: { family: "'Spline Sans Mono'" } } },
  },
};

export default function Financials() {
  return (
    <section className="s05" id="financials">
      <h2>Unit <span className="accent">Economics</span><br />&amp; Year One.</h2>

      <div className="s05-grid">
        <div className="chart-box">
          <h3>Revenue vs. Net Profit — Monthly (₹1.75M Total / ₹3.58L Net)</h3>
          <div className="chart-wrapper">
            <Chart type="bar" data={FINANCIAL_CHART_DATA} options={chartOptions} />
          </div>
        </div>

        <div className="kpi-stack">
          {FINANCIAL_KPIS.map((k) => (
            <div className="kpi-card" key={k.label}>
              <div className="kpi-label">{k.label}</div>
              <div className="kpi-value">{k.value}</div>
              {k.sub && <div className="kpi-sub">{k.sub}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
