import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock3, Languages, Tag } from "lucide-react";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import Container from "../../components/common/Container";
import ShowtimeSelector from "../../components/movies/ShowtimeSelector";
import { movies as fallbackMovies } from "../../data/mockMovies";
import api from "../../services/api";

function formatRuntime(minutes) {
  const value = Number(minutes) || 0;
  const hours = Math.floor(value / 60);
  const remainder = value % 60;
  if (hours === 0) return `${remainder}m`;
  return remainder === 0 ? `${hours}h` : `${hours}h ${remainder}m`;
}

function normalizeMovie(movie) {
  const shows = Array.isArray(movie.shows) ? movie.shows : [];
  const derivedFormats = [
    ...new Set(shows.map((show) => show.screen_format).filter(Boolean)),
  ];

  return {
    ...movie,
    posterUrl:
      movie.poster_url ??
      movie.posterUrl ??
      `https://picsum.photos/seed/movie-${movie.id}-poster/800/1000`,
    duration: movie.duration_minutes ?? movie.durationMinutes ?? 0,
    formats:
      Array.isArray(movie.formats) && movie.formats.length > 0
        ? movie.formats
        : derivedFormats,
    shows,
  };
}

export default function MovieDetails() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadMovie() {
      setLoading(true);
      setError("");

      try {
        const res = await api.get(`/movies/${id}`);
        if (active) setMovie(normalizeMovie(res.data));
      } catch (err) {
        const fallback = fallbackMovies.find(
          (item) => item.id === id || String(item.title) === id
        );

        if (!active) return;

        if (fallback) {
          setMovie(normalizeMovie({ ...fallback, shows: [] }));
        } else {
          setError(
            err.response?.status === 404
              ? "We could not find that movie."
              : "Unable to load this movie right now."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMovie();
    return () => {
      active = false;
    };
  }, [id]);

  const metadata = useMemo(() => {
    if (!movie) return [];
    return [
      movie.genre,
      movie.language,
      movie.duration ? formatRuntime(movie.duration) : null,
    ].filter(Boolean);
  }, [movie]);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas-dark text-on-dark">
        <Navbar />
        <Container className="flex min-h-[60vh] items-center justify-center">
          <p className="font-sans text-body-sm text-body-dark">
            Loading movie…
          </p>
        </Container>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-canvas-dark text-on-dark">
        <Navbar />
        <Container className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <p className="text-caption-sm tracking-[0.2em] text-body-dark uppercase">
            Movie not found
          </p>
          <h1 className="mt-3 font-display text-display-md font-light text-white">
            {error || "We could not load this movie."}
          </h1>
          <Link
            to="/"
            className="mt-8 inline-flex h-11 items-center rounded-full bg-primary px-6 font-sans text-button-md text-white transition-colors duration-150 hover:bg-primary-pressed focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
          >
            Back to movies
          </Link>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas-light">
      <Navbar />

      <main>
        <section className="bg-canvas-dark py-16 text-on-dark sm:py-20">
          <Container>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-sm font-sans text-caption-md text-body-dark transition-colors duration-150 hover:text-white focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to movies
            </Link>

            <div className="mt-8 grid gap-10 md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr] lg:gap-14">
              <img
                src={movie.posterUrl}
                alt={`${movie.title} poster`}
                width={800}
                height={1000}
                className="w-full max-w-[280px] rounded-md object-cover"
              />

              <div className="min-w-0">
                {movie.formats.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {movie.formats.map((format) => (
                      <span
                        key={format}
                        className="inline-flex items-center rounded-full bg-primary px-2.5 py-1 font-sans text-caption-sm text-white"
                      >
                        {format}
                      </span>
                    ))}
                  </div>
                ) : null}

                <h1 className="mt-4 font-display text-display-xl font-light text-balance text-white">
                  {movie.title}
                </h1>

                {metadata.length > 0 ? (
                  <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-sans text-caption-md text-on-dark-mute">
                    {movie.genre ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                        {movie.genre}
                      </span>
                    ) : null}
                    {movie.language ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                        {movie.language}
                      </span>
                    ) : null}
                    {movie.duration ? (
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatRuntime(movie.duration)}
                      </span>
                    ) : null}
                  </p>
                ) : null}

                {movie.description ? (
                  <p className="mt-5 max-w-2xl font-sans text-body-md text-body-dark">
                    {movie.description}
                  </p>
                ) : null}
              </div>
            </div>
          </Container>
        </section>

        <section
          aria-labelledby="showtime-heading"
          className="bg-canvas-light py-24"
        >
          <Container>
            <p className="font-sans text-caption-sm tracking-[0.2em] text-mute-light uppercase">
              Select a showtime
            </p>
            <h2
              id="showtime-heading"
              className="mt-2 font-display text-display-md font-light text-balance text-ink"
            >
              Choose your screening
            </h2>
            <p className="mt-3 max-w-xl font-sans text-body-sm text-body-light">
              Pick a date, then a screen. Seats are held for five minutes once
              you lock them.
            </p>

            <ShowtimeSelector shows={movie.shows} />
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}
