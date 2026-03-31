function SectionTitle({ children }) {
  return (
    <div className="mb-3 mt-7 flex items-center gap-3">
      <span className="label-small whitespace-nowrap">
        {children}
      </span>
      <div className="h-px flex-1 bg-white/[.05]" />
    </div>
  );
}

export default SectionTitle;
