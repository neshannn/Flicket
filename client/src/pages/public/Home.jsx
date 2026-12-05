import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import Container from "../../components/common/Container";
import DateStrip from "../../components/common/DateStrip";
import FilterChip from "../../components/common/FilterChip";
import BlueCtaBand from "../../components/common/BlueCtaBand";
import TrailerModal from "../../components/common/TrailerModal";
import SpotlightHero from "../../components/movies/SpotlightHero";
import MovieCard from "../../components/movies/MovieCard";
import TrendingRail from "../../components/movies/TrendingRail";
import AuditoriumSection from "../../components/movies/AuditoriumSection";
import {
  FORMAT_OPTIONS,
  GENRE_OPTIONS,
  LANGUAGE_OPTIONS,
  getShowtimesFor,
  movies as fallbackMovies,
  showDates,
  spotlightMovie as fallbackSpotlightMovie,
} from "../../data/mockMovies";
import api from "../../services/api";

const FALLBACK_TRAILER =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

const FULL_DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

function apiTimeLabel(value) {
  if (!value) return "";
  const [hours = 0, minutes = 0] = String(value)
    .split(":")
    .map((part) => Number(part) || 0);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`;
}

function mapApiShow(show) {
  const available = Number(show.available_seats ?? 0);

  return {
    id: `show-${show.id}`,
    showId: show.id,
    date: show.show_date,
    dateLabel: show.show_date
      ? FULL_DATE_FORMAT.format(new Date(`${show.show_date}T00:00:00`))
      : "",
    time: apiTimeLabel(show.start_time),
    format: show.screen_format,
    screen: `${show.screen_name} · ${show.screen_format}`,
    price: Number(show.ticket_price) || 0,
    occupancy: available === 0 ? "sold_out" : "available",
  };
}

function buildApiCatalog(apiMovies, apiShows) {
  const showsByMovie = new Map();

  (apiShows ?? []).forEach((show) => {
    if (!showsByMovie.has(show.movie_id)) showsByMovie.set(show.movie_id, []);
    showsByMovie.get(show.movie_id).push(mapApiShow(show));
  });

  const catalog = (apiMovies ?? []).map((movie, index) => {
    const showtimes = (showsByMovie.get(movie.id) ?? []).sort((a, b) =>
      `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
    );
    const formats = [...new Set(showtimes.map((show) => show.format).filter(Boolean))];
    const seed = `movie-${movie.id}`;
    const poster = movie.poster_url || `https://picsum.photos/seed/${seed}-poster/800/1000`;

    return {
      id: String(movie.id),
      title: movie.title,
      tagline: movie.description ? movie.description.slice(0, 90) : "",
      description: movie.description || "",
      genre: movie.genre || "Uncategorized",
      language: movie.language || "—",
      durationMinutes: Number(movie.duration_minutes) || 0,
      formats: formats.length > 0 ? formats : ["2D"],
      rating: "NR",
      status: movie.status,
      spotlight: false,
      rank: index + 1,
      releaseDate: movie.release_date || null,
      posterUrl: poster,
      backdropUrl:
        movie.poster_url || `https://picsum.photos/seed/${seed}-still/1600/900`,
      trailerUrl: FALLBACK_TRAILER,
      showtimes,
    };
  });

  const spotlight =
    catalog.find((movie) => movie.status === "now_showing") ?? catalog[0];
  if (spotlight) spotlight.spotlight = true;

  return catalog;
}

function FilterGroup({ label, options, value, onChange }) {
  return (
    <div>
      <p className="text-caption-sm tracking-[0.12em] text-mute-light uppercase">
        {label}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <FilterChip
            key={option}
            active={value === option}
            onClick={() => onChange(option)}
          >
            {option}
          </FilterChip>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const isSearching = query.length > 0;
  const [status, setStatus] = useState("now_showing");
  const [dateIso, setDateIso] = useState(showDates[0].iso);
  const [format, setFormat] = useState("All");
  const [genre, setGenre] = useState("All");
  const [language, setLanguage] = useState("All");
  const [trailerMovie, setTrailerMovie] = useState(null);
  const [toast, setToast] = useState("");
  const [catalogMovies, setCatalogMovies] = useState(fallbackMovies);
  const toastTimer = useRef(null);

  useEffect(() => {
    if (!toast) return undefined;
    toastTimer.current = window.setTimeout(() => setToast(""), 5000);
    return () => window.clearTimeout(toastTimer.current);
  }, [toast]);

  useEffect(() => {
    let active = true;

    async function loadCatalog() {
      try {
        const [moviesRes, showsRes] = await Promise.all([
          api.get("/movies"),
          api.get("/shows"),
        ]);

        if (active && Array.isArray(moviesRes.data) && moviesRes.data.length > 0) {
          setCatalogMovies(buildApiCatalog(moviesRes.data, showsRes.data));
        }
      } catch {
        // Keep the bundled fallback catalogue when the API is unavailable.
      }
    }

    loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isSearching) return;
    document
      .getElementById("movies")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [isSearching, query]);

  const spotlightMovie =
    catalogMovies.find((movie) => movie.spotlight) ??
    catalogMovies.find((movie) => movie.status === "now_showing") ??
    catalogMovies[0] ??
    fallbackSpotlightMovie;

  const trendingMovies = useMemo(
    () => catalogMovies.filter((movie) => movie.status === "now_showing").slice(0, 8),
    [catalogMovies]
  );

  const spotlightShowtime =
    spotlightMovie?.showtimes?.find((show) => show.occupancy !== "sold_out") ??
    spotlightMovie?.showtimes?.[0] ??
    null;

  const notify = (message) => {
    window.clearTimeout(toastTimer.current);
    setToast(message);
  };

  const selectedDate =
    showDates.find((date) => date.iso === dateIso) ?? showDates[0];

  const nowCount = catalogMovies.filter((movie) => movie.status === "now_showing").length;
  const soonCount = catalogMovies.filter((movie) => movie.status === "coming_soon").length;

  const filtersActive =
    format !== "All" || genre !== "All" || language !== "All";

  const resetFilters = () => {
    setFormat("All");
    setGenre("All");
    setLanguage("All");
  };

  const clearSearch = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("q");
    setSearchParams(next, { replace: true });
  };

  const catalog = useMemo(() => {
    const needle = query.toLowerCase();

    return catalogMovies.filter((movie) => {
      if (needle) {
        const haystack = [
          movie.title,
          movie.genre,
          movie.language,
          movie.description,
          ...(movie.formats ?? []),
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(needle)) return false;
      } else if (movie.status !== status) {
        return false;
      }

      if (genre !== "All" && movie.genre !== genre) return false;
      if (language !== "All" && movie.language !== language) return false;
      if (format !== "All" && !movie.formats.includes(format)) return false;
      return true;
    });
  }, [catalogMovies, status, genre, language, format, query]);

  const openBooking = (movie, showtime) => {
    if (showtime?.showId) {
      navigate(`/shows/${showtime.showId}/seats`);
      return;
    }

    navigate(`/movies/${movie.id}`);
  };

  const handleRemind = (movie) => {
    notify(`We will nudge you when ${movie.title} tickets open.`);
  };

  return (
    <div className="bg-canvas-light">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-primary px-5 py-3 text-button-md text-white transition-transform duration-150 focus:translate-y-0 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-light focus-visible:outline-none"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content">
        <SpotlightHero
          movie={spotlightMovie}
          onBook={() => openBooking(spotlightMovie, spotlightShowtime)}
          onTrailer={() => setTrailerMovie(spotlightMovie)}
        />

        <section
          id="movies"
          aria-labelledby="catalog-title"
          className="bg-canvas-light py-24"
        >
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-caption-sm tracking-[0.2em] text-mute-light uppercase">
                  {isSearching ? "Search" : "In Cinemas Now"}
                </p>
                <h2
                  id="catalog-title"
                  className="mt-2 font-display text-display-lg font-light text-balance text-ink"
                >
                  {isSearching
                    ? "Search Results"
                    : status === "now_showing"
                      ? "Now Showing"
                      : "Coming Soon"}
                </h2>
                <p className="mt-3 max-w-xl text-body-sm text-body-light">
                  {isSearching
                    ? `${catalog.length} ${
                        catalog.length === 1 ? "film" : "films"
                      } matching “${query}” across Now Showing and Coming Soon.`
                    : status === "now_showing"
                      ? "Seven days of programming across IMAX Laser, 3D Dolby Atmos and Standard 2D. Filter once, then jump straight into seat selection."
                      : "Lock in the films ahead of release and set a reminder so you are first into the seat map."}
                </p>
              </div>

              {isSearching ? (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="inline-flex h-10 items-center rounded-full border border-ash-light px-5 text-button-md text-ink transition-colors duration-150 hover:border-ink focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-light focus-visible:outline-none"
                >
                  Clear Search
                </button>
              ) : (
                <div
                  role="group"
                  aria-label="Choose listing"
                  className="inline-flex rounded-full bg-surface-soft p-1"
                >
                  <button
                    type="button"
                    onClick={() => setStatus("now_showing")}
                    aria-pressed={status === "now_showing"}
                    className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-button-md transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-soft focus-visible:outline-none ${
                      status === "now_showing"
                        ? "bg-canvas-light text-ink ring-1 ring-ink/10"
                        : "text-ink/60 hover:text-ink"
                    }`}
                  >
                    Now Showing
                    <span className="font-sans text-caption-sm tabular-nums text-primary">{nowCount}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus("coming_soon")}
                    aria-pressed={status === "coming_soon"}
                    className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-button-md transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-soft focus-visible:outline-none ${
                      status === "coming_soon"
                        ? "bg-canvas-light text-ink ring-1 ring-ink/10"
                        : "text-ink/60 hover:text-ink"
                    }`}
                  >
                    Coming Soon
                    <span className="font-sans text-caption-sm tabular-nums text-primary">{soonCount}</span>
                  </button>
                </div>
              )}
            </div>

            <div
              id="showtimes"
              className="mt-10 rounded-md bg-surface-soft p-4 sm:p-6"
            >
              <div>
                <p className="mb-2 text-caption-sm tracking-[0.12em] text-mute-light uppercase">
                  Date
                </p>
                <DateStrip selected={dateIso} onSelect={setDateIso} />
              </div>

              <div className="mt-6 grid gap-5 lg:grid-cols-3">
                <FilterGroup
                  label="Screen Format"
                  options={FORMAT_OPTIONS}
                  value={format}
                  onChange={setFormat}
                />
                <FilterGroup
                  label="Genre"
                  options={GENRE_OPTIONS}
                  value={genre}
                  onChange={setGenre}
                />
                <FilterGroup
                  label="Language"
                  options={LANGUAGE_OPTIONS}
                  value={language}
                  onChange={setLanguage}
                />
              </div>

              {filtersActive ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 inline-flex h-9 items-center rounded-full px-3 text-button-md text-link-light transition-colors duration-150 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-soft focus-visible:outline-none"
                >
                  Clear filters
                </button>
              ) : null}
            </div>

            {catalog.length > 0 ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {catalog.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    showtimes={getShowtimesFor(movie, dateIso, format)}
                    dateLabel={selectedDate.full}
                    onBook={openBooking}
                    onTrailer={setTrailerMovie}
                    onRemind={handleRemind}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-md border border-hairline-light bg-surface-card p-12 text-center">
                <h3 className="font-display text-heading-lg font-light text-ink">
                  {isSearching ? "No Films Found" : "Nothing Matches Those Filters"}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-body-sm text-body-light">
                  {isSearching
                    ? `We could not find anything matching “${query}”. Try a different title, genre or language.`
                    : "Try a different date, screen format, genre or language — or reset to see every film in this listing."}
                </p>
                <button
                  type="button"
                  onClick={
                    isSearching
                      ? () => {
                          clearSearch();
                          resetFilters();
                        }
                      : resetFilters
                  }
                  className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-button-md text-white transition-colors duration-150 hover:bg-primary-pressed focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card focus-visible:outline-none"
                >
                  {isSearching ? "Clear Search" : "Reset Filters"}
                </button>
              </div>
            )}
          </Container>
        </section>

        <TrendingRail
          movies={trendingMovies}
          onBook={(movie) => openBooking(movie)}
          onTrailer={setTrailerMovie}
        />

        <AuditoriumSection />

        <BlueCtaBand />
      </main>

      <Footer />

      <TrailerModal
        movie={trailerMovie}
        onClose={() => setTrailerMovie(null)}
      />

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[105] flex justify-center px-4"
      >
        {toast ? (
          <span className="pointer-events-auto rounded-full bg-ink px-5 py-3 text-caption-md font-medium text-white">
            {toast}
          </span>
        ) : null}
      </div>
    </div>
  );
}
