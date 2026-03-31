import { useEffect, useMemo, useRef } from 'react';
import Chart from 'chart.js/auto';
import zoomPlugin from 'chartjs-plugin-zoom';
import 'hammerjs';
import { BASE_CHART_OPTIONS } from '../../utils/chartOptions';
import { deepMerge } from '../../utils/weatherUtils';

Chart.register(zoomPlugin);

function ChartCanvas({ config, height = 210, minWidth = 300, chartRef }) {
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  const chartKey = useMemo(
    () => JSON.stringify({ type: config.type, data: config.data, options: config.options }),
    [config]
  );

  useEffect(() => {
    if (!canvasRef.current) return undefined;

    // Clean up old chart before creating a new one
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }

    chartInstanceRef.current = new Chart(canvasRef.current, {
      type: config.type,
      data: config.data,
      options: deepMerge(BASE_CHART_OPTIONS, config.options || {}),
    });

    if (chartRef) chartRef.current = chartInstanceRef.current;

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [chartKey, chartRef, config]);

  return (
    <div className="cscroll overflow-x-auto overflow-y-hidden pb-1" style={{ WebkitOverflowScrolling: 'touch' }}>
      <div style={{ minWidth, height, position: 'relative' }}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}

export default ChartCanvas;
