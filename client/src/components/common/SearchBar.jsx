import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { getMovieRating } from "../../utils/movieSearchTrie";

const VARIANTS = {
  light: {
    field:
      "border-ash-light bg-surface-soft text-ink placeholder:text-mute-light focus:border-ink focus:bg-canvas-light",
    icon: "text-mute-light",
    clear: "text-mute-light hover:bg-ink/5 hover:text-ink",
    panel: "border-hairline-light bg-canvas-light",
    option: "hover:bg-surface-soft",
    optionActive: "bg-surface-soft",
    title: "text-ink",
    badge: "bg-surface-soft text-ink",
    meta: "text-mute-light",
    tag: "border-ash-light text-mute-light",
    focus:
      "focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-light",
  },
  dark: {
    field:
      "border-hairline-dark bg-white/10 text-white placeholder:text-white/50 focus:border-white",
    icon: "text-white/50",
    clear: "text-white/60 hover:bg-white/10 hover:text-white",
    panel: "border-hairline-dark bg-surface-dark-elevated",
    option: "hover:bg-white/5",
    optionActive: "bg-white/10",
    title: "text-white",
    badge: "bg-white/10 text-white",
    meta: "text-on-dark-mute",
    tag: "border-hairline-dark text-on-dark-mute",
    focus:
      "focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark",
  },
};

function highlightMatch(title, query) {
  const text = String(title ?? "");
  const needle = String(query ?? "")
    .trim()
    .toLowerCase();
  if (!needle) return text;

  const index = text.toLowerCase().indexOf(needle);
  if (index === -1) return text;

  return (
    <>
      {text.slice(0, index)}
      <span className="text-primary">
        {text.slice(index, index + needle.length)}
      </span>
      {text.slice(index + needle.length)}
    </>
  );
}

export default function SearchBar({
  id,
  value,
  onChange,
  onSubmit,
  onClear,
  onNavigate,
  trie,
  variant = "light",
  size = "compact",
  className = "",
}) {
  const inputRef = useRef(null);
  const formRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const navigate = useNavigate();
  const styles = VARIANTS[variant];
  const height = size === "comfortable" ? "h-11" : "h-9";

  const results = useMemo(() => {
    if (!trie || !open) return [];
    return trie.search(value);
  }, [trie, value, open]);

  const isOpen = open && results.length > 0;

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (formRef.current && !formRef.current.contains(event.target)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    document
      .getElementById(`${id}-option-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, id, isOpen]);

  const closePanel = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const selectMovie = (movie) => {
    closePanel();
    onNavigate?.();
    navigate(`/movies/${movie.id}`);
  };

  const handleChange = (event) => {
    onChange(event.target.value);
    setOpen(true);
    setActiveIndex(-1);
  };

  const handleFocus = () => {
    if (value.trim()) setOpen(true);
  };

  const handleClear = () => {
    closePanel();
    onClear();
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      closePanel();
      return;
    }

    if (!results.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) =>
        index <= 0 ? results.length - 1 : index - 1
      );
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      selectMovie(results[activeIndex]);
    }
  };

  return (
    <form
      ref={formRef}
      role="search"
      onSubmit={(event) => {
        closePanel();
        onSubmit(event);
      }}
      className={`relative ${className}`}
    >
      <label htmlFor={id} className="sr-only">
        Search movies by title, genre or language
      </label>
      <Search
        aria-hidden="true"
        className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${styles.icon}`}
      />
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={value}
        onChange={handleChange}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={`${id}-suggestions`}
        aria-autocomplete="list"
        aria-activedescendant={
          isOpen && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined
        }
        placeholder="Search title or genre…"
        autoComplete="off"
        enterKeyHint="search"
        className={`w-full appearance-none rounded-full border pl-9 pr-9 font-display text-caption-md outline-none transition-colors duration-150 [&::-webkit-search-cancel-button]:appearance-none ${height} ${styles.field}`}
      />
      {value ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className={`absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${styles.clear}`}
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}

      {isOpen ? (
        <ul
          id={`${id}-suggestions`}
          role="listbox"
          aria-label="Movie suggestions"
          className={`absolute left-0 top-full z-50 mt-2 max-h-[60vh] w-80 max-w-[calc(100vw_-_3rem)] overflow-y-auto rounded-md border ${styles.panel}`}
        >
          {results.map((movie, index) => {
            const poster =
              movie.posterUrl ??
              movie.poster_url ??
              `https://picsum.photos/seed/movie-${movie.id}-poster/80/120`;
            const formats =
              Array.isArray(movie.formats) && movie.formats.length > 0
                ? movie.formats.slice(0, 3)
                : ["2D"];
            const rating = getMovieRating(movie);
            const isActive = index === activeIndex;

            return (
              <li
                key={movie.id}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={isActive}
                onMouseEnter={() => setActiveIndex(index)}
                className={`transition-colors duration-150 ${
                  isActive ? styles.optionActive : styles.option
                }`}
              >
                <div className="flex items-center gap-3 px-3 py-2">
                  <Link
                    to={`/movies/${movie.id}`}
                    onClick={() => {
                      closePanel();
                      onNavigate?.();
                    }}
                    className={`flex min-w-0 flex-1 items-center gap-3 rounded-sm focus-visible:ring-2 focus-visible:outline-none ${styles.focus}`}
                  >
                    <img
                      src={poster}
                      alt=""
                      width={40}
                      height={56}
                      loading="lazy"
                      className="h-14 w-10 shrink-0 rounded-sm object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate font-display text-caption-md font-semibold ${styles.title}`}
                      >
                        {highlightMatch(movie.title, value)}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 font-sans text-caption-sm tabular-nums ${styles.badge}`}
                        >
                          ★ {rating.toFixed(1)}
                        </span>
                        {formats.map((format) => (
                          <span
                            key={format}
                            className={`rounded-full border px-1.5 py-0.5 font-sans text-[10px] font-medium tracking-[0.06em] uppercase ${styles.tag}`}
                          >
                            {format}
                          </span>
                        ))}
                      </span>
                    </span>
                  </Link>
                  <Link
                    to={`/movies/${movie.id}`}
                    onClick={() => {
                      closePanel();
                      onNavigate?.();
                    }}
                    aria-label={`Book ${movie.title}`}
                    className={`inline-flex h-7 shrink-0 items-center rounded-full bg-primary px-3 font-display text-caption-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-pressed focus-visible:ring-2 focus-visible:outline-none ${styles.focus}`}
                  >
                    Book
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </form>
  );
}
