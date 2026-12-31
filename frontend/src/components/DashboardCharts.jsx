import { useId } from 'react';
import { formatDashboardCurrency } from './DashboardUtils';

const buildMonthlySeries = (records, getDate, getValue) => {
  const today = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1);
    return {
      year: date.getFullYear(),
      month: date.getMonth(),
      label: new Intl.DateTimeFormat('en', { month: 'short' }).format(date),
      value: 0,
    };
  });

  records.forEach(record => {
    const date = new Date(getDate(record));
    if (Number.isNaN(date.getTime())) return;
    const month = months.find(item => item.year === date.getFullYear() && item.month === date.getMonth());
    if (month) month.value += Number(getValue(record)) || 0;
  });

  return months;
};

export const MonthlyTrend = ({ title, caption, records, getDate, getValue, currency = false }) => {
  const gradientId = `dashboard-chart-${useId().replace(/:/g, '')}`;
  const data = buildMonthlySeries(records, getDate, getValue);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const max = Math.max(...data.map(item => item.value), 1);
  const chart = { width: 640, height: 230, left: 44, right: 12, top: 16, bottom: 30 };
  const plotWidth = chart.width - chart.left - chart.right;
  const plotHeight = chart.height - chart.top - chart.bottom;
  const points = data.map((item, index) => ({
    x: chart.left + (plotWidth * index) / (data.length - 1),
    y: chart.top + plotHeight * (1 - item.value / max),
  }));
  const line = points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');
  const area = `${line} L ${points[points.length - 1].x} ${chart.height - chart.bottom} L ${points[0].x} ${chart.height - chart.bottom} Z`;

  return (
    <section className="dashboard-panel dashboard-trend-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>{title}</h2>
          <p>{caption}</p>
        </div>
        <strong className="dashboard-chart-total">
          {currency ? formatDashboardCurrency(total) : total}
        </strong>
      </div>
      <div className="dashboard-chart-wrap">
        <svg
          className="dashboard-trend-chart"
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          role="img"
          aria-label={`${title} over the last six months`}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map(index => {
            const y = chart.top + (plotHeight * index) / 3;
            return <line key={index} x1={chart.left} x2={chart.width - chart.right} y1={y} y2={y} className="dashboard-chart-gridline" />;
          })}
          <path d={area} fill={`url(#${gradientId})`} />
          <path d={line} className="dashboard-chart-line" />
          {points.map((point, index) => (
            <circle key={data[index].label} cx={point.x} cy={point.y} r="3.5" className="dashboard-chart-point" />
          ))}
          {data.map((item, index) => (
            <text key={item.label} x={points[index].x} y={chart.height - 4} textAnchor="middle" className="dashboard-chart-label">
              {item.label}
            </text>
          ))}
        </svg>
      </div>
    </section>
  );
};

export const StatusBreakdown = ({ title, items }) => {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  let cursor = 0;
  const segments = items.filter(item => item.value > 0).map(item => {
    const start = cursor;
    cursor += (item.value / (total || 1)) * 100;
    return `${item.color} ${start}% ${cursor}%`;
  });

  return (
    <section className="dashboard-panel dashboard-status-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>{title}</h2>
          <p>Current booking status</p>
        </div>
        <span className="dashboard-status-pill">Live</span>
      </div>
      <div className="dashboard-donut-area">
        <div
          className={`dashboard-donut${total ? '' : ' is-empty'}`}
          style={{ background: total ? `conic-gradient(${segments.join(', ')})` : undefined }}
          role="img"
          aria-label={`${total} bookings across ${items.filter(item => item.value > 0).length} statuses`}
        >
          <div className="dashboard-donut-center">
            <strong>{total}</strong>
            <span>Bookings</span>
          </div>
        </div>
      </div>
      <div className="dashboard-status-legend">
        {items.map(item => (
          <div className="dashboard-status-row" key={item.label}>
            <span className="dashboard-status-name">
              <i style={{ background: item.color }} />
              {item.label}
            </span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
