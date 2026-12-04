export default function FilterChip({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex h-9 items-center rounded-full px-4 text-button-md transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-soft focus-visible:outline-none ${
        active
          ? "bg-canvas-light text-ink ring-1 ring-ink/10"
          : "bg-surface-filter text-ink/60 hover:bg-white/70 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
