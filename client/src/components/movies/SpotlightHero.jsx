import { useEffect, useState } from "react";
import { Pause, Play, Ticket } from "lucide-react";
import Container from "../common/Container";
import { formatDuration, formatPrice } from "../../data/mockMovies";

const AUTO_ADVANCE_MS = 6500;
const MAX_SLIDES = 10;

function getBookableShowtime(movie) {
  return (
    movie.showtimes?.find((showtime) => showtime.occupancy !== "sold_out") ??
    movie.showtimes?.[0] ??
    null
  );
}

function getFromPrice(movie) {
  if (!movie.showtimes?.length) return null;
  return Math.min(...movie.showtimes.map((showtime) => showtime.price));
}

export default function SpotlightHero({ movies = [], onBook, onTrailer }) {
  const slides = movies.filter(Boolean).slice(0, MAX_SLIDES);
  const [slideIndex, setSlideIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);

    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const activeIndex = slides.length > 0 ? slideIndex % slides.length : 0;

  useEffect(() => {
    if (
      slides.length < 2 ||
      userPaused ||
      interacting ||
      reduceMotion
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setSlideIndex((current) => (current + 1) % slides.length);
    }, AUTO_ADVANCE_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, interacting, reduceMotion, slides.length, userPaused]);

  if (slides.length === 0) return null;

  const activeMovie = slides[activeIndex] ?? slides[0];
  const showtime = getBookableShowtime(activeMovie);
  const fromPrice = getFromPrice(activeMovie);
  const canAutoplay = slides.length > 1 && !reduceMotion;
  const carouselLabel =
    slides.length >= MAX_SLIDES
      ? `Top ${slides.length} movies now showing`
      : "Featured movies now showing";

  const showSlide = (index) => {
    setSlideIndex(((index % slides.length) + slides.length) % slides.length);
  };

  return (
    <section
      id="top"
      aria-roledescription="carousel"
      aria-label={carouselLabel}
      className="relative isolate overflow-hidden bg-canvas-dark text-on-dark"
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setInteracting(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          showSlide(activeIndex - 1);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          showSlide(activeIndex + 1);
        }
      }}
    >
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {slides.map((movie, index) => {
          const active = index === activeIndex;

          return (
            <img
              key={movie.id}
              src={movie.backdropUrl}
              alt=""
              width={1600}
              height={900}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
              style={{
                opacity: active ? 1 : 0,
                transform: active ? "scale(1.06)" : "scale(1)",
                transition: reduceMotion
                  ? "none"
                  : "opacity 1200ms ease, transform 7000ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          );
        })}
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-canvas-dark via-canvas-dark/80 to-canvas-dark/10"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-canvas-dark via-canvas-dark/20 to-transparent"
      />

      <Container className="relative flex min-h-[72vh] flex-col justify-center py-24">
        <div key={activeMovie.id} className="hero-copy-enter max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            {activeMovie.formats.map((format) => (
              <span
                key={format}
                className="inline-flex items-center rounded-full bg-primary px-2.5 py-1 text-caption-sm text-white"
              >
                {format}
              </span>
            ))}
            <span className="text-caption-sm tracking-[0.16em] text-body-dark uppercase">
              {slides.length >= MAX_SLIDES
                ? "Top 10 · Now Showing"
                : "Featured · Now Showing"}
            </span>
          </div>

          <h1
            id="hero-title"
            className="mt-4 font-display text-display-xl font-light text-balance text-white"
          >
            {activeMovie.title}
          </h1>
          <p className="mt-3 text-caption-md text-on-dark-mute">
            {activeMovie.genre} · {activeMovie.language} ·{" "}
            {formatDuration(activeMovie.durationMinutes)} · {activeMovie.rating}
          </p>
          {activeMovie.tagline ? (
            <p className="mt-4 max-w-lg text-heading-lg text-body-dark">
              {activeMovie.tagline}
            </p>
          ) : null}
          <p className="mt-5 max-w-[520px] text-body-md text-body-dark">
            {activeMovie.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onBook(activeMovie, showtime)}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-button-lg text-white transition-colors duration-150 hover:bg-primary-pressed focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
            >
              <Ticket className="h-5 w-5" aria-hidden="true" />
              Book Tickets
            </button>
            <button
              type="button"
              onClick={() => onTrailer(activeMovie)}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-hairline-dark px-7 text-button-lg text-white transition-colors duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Watch Trailer
            </button>
          </div>

          <p className="mt-6 text-caption-md text-on-dark-mute">
            {showtime ? (
              <>
                Tickets from{" "}
                <span className="font-sans font-semibold tabular-nums text-white">
                  {formatPrice(fromPrice ?? showtime.price)}
                </span>{" "}
                · {showtime.screen}
              </>
            ) : (
              <>
                {activeMovie.formats.join(" · ")} · Tickets on sale soon
              </>
            )}
          </p>
        </div>

        {slides.length > 1 ? (
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <div
              role="group"
              aria-label="Choose a featured movie"
              className="flex items-center gap-1"
            >
              {slides.map((movie, index) => {
                const active = index === activeIndex;

                return (
                  <button
                    key={movie.id}
                    type="button"
                    onClick={() => showSlide(index)}
                    aria-label={`Show ${movie.title}`}
                    aria-current={active ? "true" : undefined}
                    className="group inline-flex h-8 items-center justify-center rounded-full px-1 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1 rounded-full transition-all duration-300 ${
                        active
                          ? "w-8 bg-white"
                          : "w-3 bg-white/35 group-hover:bg-white/60"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <span className="font-sans text-caption-sm tabular-nums text-on-dark-mute">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(slides.length).padStart(2, "0")}
            </span>

            {canAutoplay ? (
              <button
                type="button"
                onClick={() => {
                  setUserPaused((current) => !current);
                  setInteracting(false);
                }}
                aria-label={userPaused ? "Resume slideshow" : "Pause slideshow"}
                className="ml-auto inline-flex h-9 items-center gap-2 rounded-full border border-hairline-dark px-4 text-caption-sm font-medium text-white transition-colors duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
              >
                {userPaused ? (
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {userPaused ? "Play" : "Pause"}
              </button>
            ) : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
