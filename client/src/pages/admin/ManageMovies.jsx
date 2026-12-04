import { useEffect, useState } from "react";
import { Film, Pencil, Plus, Trash2, X } from "lucide-react";
import api from "../../services/api";
import { formatDateLabel } from "../../utils/showtime";
import {
  cardClass,
  dangerButton,
  errorBanner,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
  statusLabels,
  successBanner,
  textareaClass,
} from "../../components/admin/adminStyles";

const STATUSES = ["now_showing", "coming_soon", "archived"];

const EMPTY_FORM = {
  title: "",
  description: "",
  genre: "",
  language: "",
  duration_minutes: 120,
  poster_url: "",
  release_date: "",
  status: "now_showing",
};

const STATUS_STYLES = {
  now_showing: "bg-primary text-white",
  coming_soon: "bg-canvas-light text-ink ring-1 ring-ink/10",
  archived: "bg-ash-light/40 text-mute-light",
};

export default function ManageMovies() {
  const [movies, setMovies] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    api
      .get("/movies")
      .then((res) => {
        if (active) setMovies(res.data);
      })
      .catch(() => {
        if (active) setError("Unable to load movies. Is the server running?");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const startEdit = (movie) => {
    setError("");
    setSuccess("");
    setEditingId(movie.id);
    setForm({
      title: movie.title ?? "",
      description: movie.description ?? "",
      genre: movie.genre ?? "",
      language: movie.language ?? "",
      duration_minutes: movie.duration_minutes ?? 120,
      poster_url: movie.poster_url ?? "",
      release_date: movie.release_date ?? "",
      status: movie.status ?? "now_showing",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      genre: form.genre.trim() || null,
      language: form.language.trim() || null,
      duration_minutes: Number(form.duration_minutes),
      poster_url: form.poster_url.trim() || null,
      release_date: form.release_date || null,
      status: form.status,
    };

    try {
      if (editingId) {
        const res = await api.put(`/movies/${editingId}`, payload);
        setMovies((current) =>
          current.map((movie) => (movie.id === editingId ? res.data : movie))
        );
        setSuccess(`“${res.data.title}” updated.`);
      } else {
        const res = await api.post("/movies", payload);
        setMovies((current) => [res.data, ...current]);
        setSuccess(`“${res.data.title}” added to the catalogue.`);
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save the movie.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (movie) => {
    if (!window.confirm(`Delete ${movie.title}? Its showtimes will be removed too.`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`/movies/${movie.id}`);
      setMovies((current) => current.filter((item) => item.id !== movie.id));
      if (editingId === movie.id) resetForm();
      setSuccess(`“${movie.title}” deleted.`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete the movie.");
    }
  };

  return (
    <div>
      <p className="text-caption-sm tracking-[0.2em] text-mute-light uppercase">
        Catalogue
      </p>
      <h1 className="mt-2 font-display text-display-md font-light text-balance text-ink">Manage Movies</h1>
      <p className="mt-3 max-w-xl text-body-sm text-body-light">
        Add films, update their status and keep the public catalogue current.
      </p>

      {error ? (
        <p role="alert" className={`mt-6 ${errorBanner}`}>
          {error}
        </p>
      ) : null}
      {success ? (
        <p role="status" className={`mt-6 ${successBanner}`}>
          {success}
        </p>
      ) : null}

      <section className={`mt-8 ${cardClass}`}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-heading-lg font-light text-ink">
            {editingId ? "Edit Movie" : "Add Movie"}
          </h2>
          {editingId ? (
            <button type="button" onClick={resetForm} className={secondaryButton}>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Cancel edit
            </button>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="movie-title" className={labelClass}>
              Title
            </label>
            <input
              id="movie-title"
              type="text"
              required
              value={form.title}
              onChange={updateField("title")}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="movie-description" className={labelClass}>
              Description
            </label>
            <textarea
              id="movie-description"
              rows={3}
              value={form.description}
              onChange={updateField("description")}
              className={textareaClass}
            />
          </div>

          <div>
            <label htmlFor="movie-genre" className={labelClass}>
              Genre
            </label>
            <input
              id="movie-genre"
              type="text"
              value={form.genre}
              onChange={updateField("genre")}
              placeholder="Sci-Fi"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="movie-language" className={labelClass}>
              Language
            </label>
            <input
              id="movie-language"
              type="text"
              value={form.language}
              onChange={updateField("language")}
              placeholder="English"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="movie-duration" className={labelClass}>
              Duration (minutes)
            </label>
            <input
              id="movie-duration"
              type="number"
              min={1}
              required
              value={form.duration_minutes}
              onChange={updateField("duration_minutes")}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="movie-status" className={labelClass}>
              Status
            </label>
            <select
              id="movie-status"
              value={form.status}
              onChange={updateField("status")}
              className={inputClass}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="movie-release" className={labelClass}>
              Release Date
            </label>
            <input
              id="movie-release"
              type="date"
              value={form.release_date}
              onChange={updateField("release_date")}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="movie-poster" className={labelClass}>
              Poster URL
            </label>
            <input
              id="movie-poster"
              type="url"
              value={form.poster_url}
              onChange={updateField("poster_url")}
              placeholder="https://…"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <button type="submit" disabled={saving} className={`${primaryButton} w-full sm:w-auto`}>
              {editingId ? (
                <Pencil className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              {saving ? "Saving…" : editingId ? "Save Changes" : "Add Movie"}
            </button>
          </div>
        </form>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-heading-lg font-light text-ink">Catalogue</h2>
          <span className="font-sans text-caption-md tabular-nums text-mute-light">
            {movies.length} total
          </span>
        </div>

        {loading ? (
          <p className="mt-4 text-caption-md text-mute-light">Loading movies…</p>
        ) : movies.length === 0 ? (
          <p className="mt-4 rounded-md border border-hairline-light bg-surface-card p-6 text-caption-md text-body-light">
            No movies yet. Add your first film above.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            {movies.map((movie) => (
              <article key={movie.id} className="flex gap-4 rounded-md bg-surface-card p-4">
                <div className="h-28 w-20 shrink-0 overflow-hidden rounded-sm bg-canvas-dark">
                  {movie.poster_url ? (
                    <img
                      src={movie.poster_url}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-primary">
                      <Film className="h-6 w-6" aria-hidden="true" />
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-2 font-sans text-heading-md text-ink">
                      {movie.title}
                    </h3>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-caption-sm ${STATUS_STYLES[movie.status] ?? STATUS_STYLES.archived}`}
                    >
                      {statusLabels[movie.status] ?? movie.status}
                    </span>
                  </div>

                  <p className="mt-1 text-caption-md text-body-light">
                    {[movie.genre, movie.language, `${movie.duration_minutes} min`]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="text-caption-sm text-mute-light">
                    {movie.release_date
                      ? `Releases ${formatDateLabel(movie.release_date)}`
                      : "No release date"}
                  </p>

                  <div className="mt-auto flex justify-end gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => startEdit(movie)}
                      className={secondaryButton}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(movie)}
                      className={dangerButton}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
