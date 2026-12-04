import { Link } from "react-router-dom";
import { Bell, Play } from "lucide-react";
import { formatDuration, formatPrice } from "../../data/mockMovies";

const OCCUPANCY = {
  available: {
    label: "Available",
    dot: "bg-primary",
    text: "text-mute-light",
  },
  filling: {
    label: "Filling Fast",
    dot: "bg-warning",
    text: "text-warning",
  },
  sold_out: {
    label: "Sold Out",
    dot: "bg-ash-light",
    text: "text-mute-light",
  },
};

const RELEASE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function ShowtimePill({ movie, showtime, onBook }) {
  const soldOut = showtime.occupancy === "sold_out";
  const occupancy = OCCUPANCY[showtime.occupancy] ?? OCCUPANCY.available;

  return (
    <button
      type="button"
      disabled={soldOut}
      onClick={() => onBook(movie, showtime)}
      aria-label={`${showtime.time}, ${showtime.format}, ${occupancy.label}. Quick book for ${formatPrice(showtime.price)}`}
      className={`inline-flex items-center gap-2.5 rounded-full border py-1.5 pl-3.5 pr-1.5 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card focus-visible:outline-none ${
        soldOut
          ? "cursor-not-allowed border-hairline-light bg-surface-soft text-ash-light"
          : "border-hairline-light bg-canvas-light text-ink hover:border-primary"
      }`}
    >
      <span className="flex flex-col">
        <span className="flex items-baseline gap-2">
          <span className="font-sans text-[13px] font-semibold tabular-nums whitespace-nowrap">
            {showtime.time}
          </span>
          <span className="text-[11px] font-medium text-mute-light">
            {showtime.format}
          </span>
        </span>
        <span
          className={`flex items-center gap-1.5 font-sans text-[11px] font-medium tabular-nums ${occupancy.text}`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${occupancy.dot}`}
          />
          {occupancy.label} · {formatPrice(showtime.price)}
        </span>
      </span>
      <span
        className={`inline-flex h-7 items-center rounded-full px-2.5 text-[10px] font-bold tracking-[0.06em] uppercase ${
          soldOut ? "bg-surface-soft text-ash-light" : "bg-commerce text-white"
        }`}
      >
        {soldOut ? "Sold" : "Quick Book"}
      </span>
    </button>
  );
}

export default function MovieCard({
  movie,
  showtimes,
  dateLabel,
  onBook,
  onTrailer,
  onRemind,
}) {
  const isComingSoon = movie.status === "coming_soon";
  const visibleShowtimes = showtimes.slice(0, 2);
  const remaining = Math.max(0, showtimes.length - visibleShowtimes.length);
  const releaseDate = movie.releaseDate
    ? RELEASE_FORMAT.format(new Date(movie.releaseDate))
    : "To Be Announced";

  return (
    <article className="flex flex-col overflow-hidden rounded-md bg-surface-card">
      <Link
        to={`/movies/${movie.id}`}
        aria-label={`View ${movie.title}`}
        className="relative block aspect-video overflow-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card focus-visible:outline-none"
      >
        <img
          src={movie.backdropUrl}
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-4">
          <div className="flex flex-wrap gap-1.5">
            {movie.formats.map((format) => (
              <span
                key={format}
                className="inline-flex items-center rounded-full bg-primary px-2 py-0.5 text-caption-sm text-white"
              >
                {format}
              </span>
            ))}
          </div>
          <span className="inline-flex items-center rounded-full bg-canvas-dark/80 px-2 py-0.5 text-caption-sm text-white">
            {movie.rating}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-heading-lg font-light text-balance text-ink">
          <Link
            to={`/movies/${movie.id}`}
            className="rounded-sm transition-colors duration-150 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card focus-visible:outline-none"
          >
            {movie.title}
          </Link>
        </h3>
        <p className="mt-1 text-caption-md text-mute-light">
          {movie.genre} · {movie.language} · {formatDuration(movie.durationMinutes)}
        </p>
        <p className="mt-3 line-clamp-2 text-body-sm text-body-light">
          {movie.description}
        </p>

        {isComingSoon ? (
          <div className="mt-5 rounded-md bg-canvas-light p-4">
            <p className="text-caption-sm tracking-[0.12em] text-mute-light uppercase">
              In Cinemas
            </p>
            <p className="mt-1 font-sans text-body-sm font-semibold tabular-nums text-ink">
              {releaseDate}
            </p>
          </div>
        ) : (
          <div className="mt-5">
            <p className="text-caption-sm tracking-[0.12em] text-mute-light uppercase">
              Showtimes · {dateLabel}
            </p>
            {visibleShowtimes.length > 0 ? (
              <div className="mt-3 flex flex-wrap items-start gap-2">
                {visibleShowtimes.map((showtime) => (
                  <ShowtimePill
                    key={showtime.id}
                    movie={movie}
                    showtime={showtime}
                    onBook={onBook}
                  />
                ))}
                {remaining > 0 ? (
                  <span className="inline-flex h-11 items-center rounded-full border border-hairline-light px-3 font-sans text-caption-sm tabular-nums text-mute-light">
                    +{remaining} more
                  </span>
                ) : null}
              </div>
            ) : (
              <p className="mt-3 text-caption-md text-mute-light">
                No shows for this date. Try another date or format.
              </p>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2 pt-1">
          {isComingSoon ? (
            <button
              type="button"
              onClick={() => onRemind(movie)}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-button-md text-white transition-colors duration-150 hover:bg-primary-pressed focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card focus-visible:outline-none"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              Set Reminder
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => onTrailer(movie)}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-ash-light px-5 text-button-md text-ink transition-colors duration-150 hover:border-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card focus-visible:outline-none"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            Watch Trailer
          </button>
        </div>
      </div>
    </article>
  );
}
