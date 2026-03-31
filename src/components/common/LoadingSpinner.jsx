function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4">
      <div
        className="h-11 w-11 rounded-full border-2 border-white/10 border-t-accent"
        style={{ animation: 'spin .85s linear infinite' }}
      />
      {text && <p className="text-sm tracking-wide text-t2">{text}</p>}
    </div>
  );
}

export default LoadingSpinner;
