export const BASE_CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 280 },
  plugins: {
    legend: {
      labels: {
        color: '#9898b8',
        font: { family: 'DM Sans', size: 11 },
        boxWidth: 12,
        padding: 14,
      },
    },
    tooltip: {
      backgroundColor: '#1a1a2e',
      borderColor: 'rgba(255,255,255,.1)',
      borderWidth: 1,
      titleColor: '#f0f0ff',
      bodyColor: '#9898b8',
      padding: 10,
    },
    zoom: {
      pan: { enabled: true, mode: 'x' },
      zoom: {
        wheel: { enabled: true },
        pinch: { enabled: true },
        mode: 'x',
      },
    },
  },
  scales: {
    x: {
      ticks: {
        color: '#5c5c80',
        font: { family: 'DM Sans', size: 10 },
        maxRotation: 45,
        maxTicksLimit: 12,
      },
      grid: { color: 'rgba(255,255,255,.04)' },
    },
    y: {
      ticks: { color: '#5c5c80', font: { family: 'DM Sans', size: 10 } },
      grid: { color: 'rgba(255,255,255,.04)' },
    },
  },
};
