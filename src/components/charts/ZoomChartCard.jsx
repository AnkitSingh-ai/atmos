import { useRef } from 'react';
import ChartCanvas from './ChartCanvas';
import ZoomControls from './ZoomControls';

function ZoomChartCard({ title, badge, config, height = 240, minWidth, extra }) {
  const chartRef = useRef(null);

  if (!config) {
    return (
      <div className="card">
        <p className="mb-2 text-sm font-bold text-t1 font-display">{title}</p>
        <div className="flex h-36 items-center justify-center text-sm italic text-t3">No data</div>
      </div>
    );
  }

  return (
    <div className="card p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <p className="text-sm font-bold text-t1 font-display">{title}</p>
        <div className="flex flex-wrap items-center gap-2">
          {extra}
          {badge && (
            <span className="rounded border border-white/10 bg-card2 px-2 py-0.5 text-[11px] text-t2">{badge}</span>
          )}
        </div>
      </div>
      <ZoomControls chartRef={chartRef} />
      <ChartCanvas config={config} height={height} minWidth={minWidth || 300} chartRef={chartRef} />
    </div>
  );
}

export default ZoomChartCard;
