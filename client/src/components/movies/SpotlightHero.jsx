import { Play, Ticket } from "lucide-react";
import Container from "../common/Container";
import { formatDuration, formatPrice } from "../../data/mockMovies";

export default function SpotlightHero({ movie, onBook, onTrailer }) {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-canvas-dark text-on-dark"
    >
      <img
        src={movie.backdropUrl}
        alt={`${movie.title} cinematic still`}
        width={1600}
        height={900}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-canvas-dark via-canvas-dark/80 to-canvas-dark/10"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-canvas-dark via-canvas-dark/20 to-transparent"
      />

      <Container className="relative flex min-h-[72vh] items-center py-24">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            {movie.formats.map((format) => (
              <span
                key={format}
                className="inline-flex items-center rounded-full bg-primary px-2.5 py-1 text-caption-sm text-white"
              >
                {format}
              </span>
            ))}
            <span className="text-caption-sm tracking-[0.16em] text-body-dark uppercase">
              Now Showing
            </span>
          </div>

          <h1
            id="hero-title"
            className="mt-4 font-display text-display-xl font-light text-balance text-white"
          >
            {movie.title}
          </h1>
          <p className="mt-3 max-w-lg text-heading-lg text-body-dark">
            {movie.tagline}
          </p>
          <p className="mt-3 text-caption-md text-on-dark-mute">
            {movie.genre} · {movie.language} ·{" "}
            {formatDuration(movie.durationMinutes)} · {movie.rating}
          </p>
          <p className="mt-5 max-w-[520px] text-body-md text-body-dark">
            {movie.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBook}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-button-lg text-white transition-colors duration-150 hover:bg-primary-pressed focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
            >
              <Ticket className="h-5 w-5" aria-hidden="true" />
              Book Tickets
            </button>
            <button
              type="button"
              onClick={onTrailer}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-hairline-dark px-7 text-button-lg text-white transition-colors duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Watch Trailer
            </button>
          </div>

          <p className="mt-6 text-caption-md text-on-dark-mute">
            Tickets from{" "}
            <span className="font-sans font-semibold tabular-nums text-white">
              {formatPrice(400)}
            </span>{" "}
            · Audi 1 · IMAX Laser
          </p>
        </div>
      </Container>
    </section>
  );
}
