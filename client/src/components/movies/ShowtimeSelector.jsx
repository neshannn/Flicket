import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarX2, Clock, MonitorPlay } from "lucide-react";
import { formatDateTimeLabel, formatPrice, formatTimeLabel } from "../../utils/showtime";

const WEEKDAY_FORMAT = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const MONTH_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short" });
const FULL_DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

function buildDates(shows) {
  const seen = new Map();

  shows.forEach((show) => {
    if (!show.show_date || seen.has(show.show_date)) return;
    const date = new Date(`${show.show_date}T00:00:00`);
    seen.set(show.show_date, {
      iso: show.show_date,
      weekday: WEEKDAY_FORMAT.format(date),
      month: MONTH_FORMAT.format(date),
      day: date.getDate(),
      full: FULL_DATE_FORMAT.format(date),
    });
  });

  return [...seen.values()];
}

function groupByScreen(shows) {
  const groups = new Map();

  shows.forEach((show) => {
    const key = show.screen_id ?? show.screen_name;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        name: show.screen_name,
        format: show.screen_format,
        shows: [],
      });
    }
    groups.get(key).shows.push(show);
  });

  return [...groups.values()];
}

export default function ShowtimeSelector({ shows = [] }) {
  const navigate = useNavigate();
  const dates = useMemo(() => buildDates(shows), [shows]);
  const [selectedDate, setSelectedDate] = useState(dates[0]?.iso ?? null);

  const activeDate = dates.some((date) => date.iso === selectedDate)
    ? selectedDate
    : dates[0]?.iso ?? null;

  const dayShows = useMemo(
    () => shows.filter((show) => show.show_date === activeDate),
    [shows, activeDate]
  );

  const groups = useMemo(() => groupByScreen(dayShows), [dayShows]);

  if (shows.length === 0) {
    return (
      <div className="mt-8 rounded-md border border-hairline-light bg-surface-card p-10 text-center">
        <CalendarX2
          className="mx-auto h-7 w-7 text-mute-light"
          aria-hidden="true"
        />
        <h3 className="mt-4 font-display text-heading-lg font-light text-ink">
          No showtimes scheduled yet
        </h3>
        <p className="mx-auto mt-2 max-w-md text-body-sm text-body-light">
          This film has no upcoming screenings. Check back soon or browse the
          other titles in cinemas now.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-10">
      <div
        role="group"
        aria-label="Choose a show date"
        className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {dates.map((date) => {
          const active = date.iso === activeDate;

          return (
            <button
              key={date.iso}
              type="button"
              onClick={() => setSelectedDate(date.iso)}
              aria-pressed={active}
              className={`relative flex min-w-[76px] shrink-0 flex-col items-center rounded-md border px-3 py-2.5 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-light focus-visible:outline-none ${
                active
                  ? "border-ink bg-canvas-light text-ink"
                  : "border-transparent bg-surface-card text-ink/60 hover:bg-surface-soft hover:text-ink"
              }`}
            >
              <span className="text-caption-sm tracking-[0.08em] uppercase">
                {date.weekday}
              </span>
              <span className="mt-0.5 font-sans text-heading-md tabular-nums">
                {date.day}
              </span>
              <span className="text-caption-sm tracking-[0.08em] uppercase">
                {date.month}
              </span>
            </button>
          );
        })}
      </div>

      {groups.length > 0 ? (
        <div className="mt-8 space-y-5">
          {groups.map((group) => (
            <section
              key={group.key}
              aria-label={`${group.name} ${group.format} showtimes`}
              className="rounded-md bg-surface-card p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <MonitorPlay
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  <h3 className="font-sans text-heading-md text-ink">
                    {group.name} <span className="text-mute-light">•</span>{" "}
                    {group.format}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 text-caption-sm text-mute-light">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">
                    {group.shows.length}{" "}
                    {group.shows.length === 1 ? "showtime" : "showtimes"}
                  </span>
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {group.shows.map((show) => (
                  <button
                    key={show.id}
                    type="button"
                    onClick={() => navigate(`/shows/${show.id}/seats`)}
                    className="inline-flex items-center gap-2.5 rounded-full border border-ash-light bg-canvas-light px-4 py-2 text-ink transition-colors duration-150 hover:border-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card focus-visible:outline-none"
                  >
                    <span className="flex flex-col items-start leading-tight">
                      <span className="font-sans text-body-sm font-semibold tabular-nums">
                        {formatTimeLabel(show.start_time)}
                      </span>
                      <span className="font-sans text-caption-sm tabular-nums text-mute-light">
                        Book by {formatDateTimeLabel(show.booking_deadline)}
                      </span>
                    </span>
                    <span className="font-sans text-caption-sm tabular-nums text-mute-light">
                      {formatPrice(show.ticket_price)}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-md border border-hairline-light bg-surface-card p-6 text-center text-body-sm text-body-light">
          No screenings on this date. Try another day above.
        </p>
      )}
    </div>
  );
}
