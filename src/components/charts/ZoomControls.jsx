function ZoomControls({ chartRef }) {
  const buttonClass =
    'cursor-pointer rounded border border-white/10 bg-card2 px-2.5 py-1 text-xs font-medium text-t2 transition-all hover:border-accent hover:text-t1';

  if (!chartRef?.current) return null;

  return (
    <div className="mb-3 flex flex-wrap gap-2">
      <button className={buttonClass} type="button" onClick={() => chartRef.current?.zoom(1.3)}>
        Zoom in
      </button>
      <button className={buttonClass} type="button" onClick={() => chartRef.current?.zoom(0.77)}>
        Zoom out
      </button>
      <button className={buttonClass} type="button" onClick={() => chartRef.current?.resetZoom()}>
        Reset view
      </button>
    </div>
  );
}

export default ZoomControls;
