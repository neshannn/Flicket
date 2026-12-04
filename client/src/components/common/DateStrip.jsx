import { showDates } from "../../data/mockMovies";

export default function DateStrip({ selected, onSelect }) {
  return (
    <div
      role="group"
      aria-label="Choose a show date"
      className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {showDates.map((date) => {
        const active = date.iso === selected;

        return (
          <button
            key={date.iso}
            type="button"
            onClick={() => onSelect(date.iso)}
            aria-pressed={active}
            className={`relative flex min-w-[76px] shrink-0 flex-col items-center rounded-md border px-3 py-2.5 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-soft focus-visible:outline-none ${
              active
                ? "border-ink bg-canvas-light text-ink"
                : "border-transparent bg-surface-filter text-ink/60 hover:bg-white/70 hover:text-ink"
            }`}
          >
            <span className="text-caption-sm tracking-[0.08em] uppercase">
              {date.isToday ? "Today" : date.weekday}
            </span>
            <span className="mt-0.5 font-sans text-heading-md tabular-nums">
              {date.day}
            </span>
            <span className="text-caption-sm tracking-[0.08em] uppercase">
              {date.month}
            </span>
            {date.isToday ? (
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
