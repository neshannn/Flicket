import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import Container from "../common/Container";
import { formatPrice } from "../../data/mockMovies";

const PAGE_SIZE = 4;

export default function TrendingRail({ movies, onBook, onTrailer }) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(movies.length / PAGE_SIZE));
  const visible = movies.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const go = (direction) => {
    setPage((current) => (current + direction + pageCount) % pageCount);
  };

  return (
    <section
      aria-labelledby="trending-title"
      className="bg-gradient-to-b from-canvas-dark to-surface-dark-elevated py-24 text-on-dark"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-caption-sm tracking-[0.2em] text-on-dark-mute uppercase">
              Now Showing &amp; Top Trending
            </p>
            <h2
              id="trending-title"
              className="mt-2 font-display text-display-lg font-light text-balance text-white"
            >
              This Week&rsquo;s Most Booked
            </h2>
          </div>
          <a
            href="#movies"
            className="rounded-sm text-body-strong text-link-dark transition-colors duration-150 hover:text-white focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
          >
            View all movies
          </a>
        </div>

        <div className="relative mt-10">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {visible.map((movie) => (
              <article
                key={movie.id}
                className="relative overflow-hidden rounded-md bg-surface-dark-card"
              >
                <div className="relative aspect-video">
                  <img
                    src={movie.backdropUrl}
                    alt=""
                    width={1600}
                    height={900}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-90 transition-opacity duration-150 hover:opacity-100"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-canvas-dark via-canvas-dark/30 to-transparent"
                  />
                  <span className="absolute left-3 top-3 inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-canvas-dark/70 px-1.5 font-sans text-caption-sm font-semibold tabular-nums text-white">
                    {String(movie.rank).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => onTrailer(movie)}
                    aria-label={`Play trailer for ${movie.title}`}
                    className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(255,255,255,0.16)] text-white transition-colors duration-150 hover:bg-[rgba(255,255,255,0.28)] focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark-card focus-visible:outline-none"
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  </button>

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                    <div className="min-w-0">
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
                      <h3 className="mt-2 truncate font-display text-body-sm font-light text-white">
                        <Link
                          to={`/movies/${movie.id}`}
                          className="rounded-sm transition-colors duration-150 hover:text-link-dark focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark-card focus-visible:outline-none"
                        >
                          {movie.title}
                        </Link>
                      </h3>
                      <p className="mt-0.5 truncate font-sans text-caption-sm tabular-nums text-on-dark-mute">
                        From {formatPrice(400)} · {movie.language}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBook(movie)}
                      className="inline-flex h-9 shrink-0 items-center rounded-full bg-primary px-4 text-button-md text-white transition-colors duration-150 hover:bg-primary-pressed focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark-card focus-visible:outline-none"
                    >
                      Book
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {pageCount > 1 ? (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous trending movies"
                className="absolute top-1/2 -left-4 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(255,255,255,0.16)] text-white transition-colors duration-150 hover:bg-[rgba(255,255,255,0.28)] focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none lg:inline-flex"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next trending movies"
                className="absolute top-1/2 -right-4 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(255,255,255,0.16)] text-white transition-colors duration-150 hover:bg-[rgba(255,255,255,0.28)] focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none lg:inline-flex"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="mt-8 flex justify-center gap-1">
                {Array.from({ length: pageCount }, (_, index) => {
                  const active = index === page;
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setPage(index)}
                      aria-label={`Go to slide ${index + 1}`}
                      aria-current={active ? "true" : undefined}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full transition-colors duration-150 ${
                          active ? "bg-on-dark" : "bg-ash-dark"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
