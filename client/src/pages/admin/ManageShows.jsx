import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CalendarClock, Trash2 } from "lucide-react";
import api from "../../services/api";
import {
  calculateEndTime,
  formatDateLabel,
  formatDateTimeLabel,
  formatPrice,
  formatTimeLabel,
  todayIso,
} from "../../utils/showtime";
import {
  cardClass,
  dangerButton,
  errorBanner,
  inputClass,
  labelClass,
  primaryButton,
  successBanner,
} from "../../components/admin/adminStyles";

const CLEANING_BUFFER = 20;

const EMPTY_FORM = {
  movie_id: "",
  screen_id: "",
  show_date: todayIso(),
  start_time: "",
  booking_deadline: "",
  ticket_price: "",
};

export default function ManageShows() {
  const [shows, setShows] = useState([]);
  const [movies, setMovies] = useState([]);
  const [screens, setScreens] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [conflict, setConflict] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [showsRes, moviesRes, screensRes] = await Promise.all([
          api.get("/shows"),
          api.get("/movies"),
          api.get("/screens"),
        ]);
        if (active) {
          setShows(showsRes.data);
          setMovies(moviesRes.data);
          setScreens(screensRes.data);
        }
      } catch {
        if (active) setError("Unable to load scheduling data. Is the server running?");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const selectedMovie = movies.find(
    (movie) => String(movie.id) === String(form.movie_id)
  );

  const computedEndTime =
    selectedMovie && form.start_time
      ? calculateEndTime(form.start_time, selectedMovie.duration_minutes, CLEANING_BUFFER)
      : "";

  const updateField = (field) => (event) => {
    setConflict(null);
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const groupedShows = useMemo(() => {
    const groups = new Map();

    [...shows]
      .sort((a, b) => {
        if (a.show_date !== b.show_date) return a.show_date.localeCompare(b.show_date);
        return a.start_time.localeCompare(b.start_time);
      })
      .forEach((show) => {
        if (!groups.has(show.show_date)) groups.set(show.show_date, []);
        groups.get(show.show_date).push(show);
      });

    return [...groups.entries()];
  }, [shows]);

  const refreshShows = async () => {
    const res = await api.get("/shows");
    setShows(res.data);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setConflict(null);
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const res = await api.post("/shows", {
        movie_id: Number(form.movie_id),
        screen_id: Number(form.screen_id),
        show_date: form.show_date,
        start_time: form.start_time,
        booking_deadline: form.booking_deadline || null,
        ticket_price: Number(form.ticket_price),
      });

      await refreshShows();
      setSuccess(
        `Show scheduled · ${formatTimeLabel(res.data.start_time)}–${formatTimeLabel(res.data.end_time)} · Bookings close ${formatDateTimeLabel(res.data.booking_deadline)} · ${res.data.seats_created} seats seeded.`
      );
      setForm((current) => ({
        ...current,
        start_time: "",
        booking_deadline: "",
        ticket_price: "",
      }));
    } catch (err) {
      const data = err.response?.data;
      if (err.response?.status === 409) {
        setConflict(data);
      } else {
        setError(data?.message || "Unable to schedule the show.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (show) => {
    if (!window.confirm(`Delete the ${show.movie_title} showtime?`)) return;

    try {
      await api.delete(`/shows/${show.id}`);
      setShows((current) => current.filter((item) => item.id !== show.id));
      setSuccess("Showtime deleted.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete the showtime.");
    }
  };

  const cannotSchedule = movies.length === 0 || screens.length === 0;

  return (
    <div>
      <p className="text-caption-sm tracking-[0.2em] text-mute-light uppercase">
        Scheduling
      </p>
      <h1 className="mt-2 font-display text-display-md font-light text-balance text-ink">Manage Showtimes</h1>
      <p className="mt-3 max-w-xl text-body-sm text-body-light">
        Every showtime reserves its slot plus a {CLEANING_BUFFER}-minute cleaning
        buffer and automatically seeds the full seat map. Showtimes drop off
        listings automatically once their booking deadline passes.
      </p>

      {conflict ? (
        <div
          role="alert"
          className="mt-6 flex gap-3 rounded-md border border-warning/50 bg-warning/5 px-4 py-4 text-warning"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-heading-md">Schedule conflict</p>
            <p className="mt-1 text-caption-md">{conflict.message}</p>
            {conflict.conflict ? (
              <p className="mt-1 text-caption-sm">
                Collides with {conflict.conflict.movie_title} ·{" "}
                {formatTimeLabel(conflict.conflict.start_time)}–
                {formatTimeLabel(conflict.conflict.end_time)}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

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
        <div className="flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="font-display text-heading-lg font-light text-ink">Schedule a Show</h2>
        </div>

        {cannotSchedule ? (
          <p className="mt-4 text-caption-md text-body-light">
            Add at least one movie and one screen before scheduling a showtime.
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <label htmlFor="show-movie" className={labelClass}>
              Movie
            </label>
            <select
              id="show-movie"
              required
              value={form.movie_id}
              onChange={updateField("movie_id")}
              className={inputClass}
            >
              <option value="">Select a movie</option>
              {movies.map((movie) => (
                <option key={movie.id} value={movie.id}>
                  {movie.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="show-screen" className={labelClass}>
              Screen
            </label>
            <select
              id="show-screen"
              required
              value={form.screen_id}
              onChange={updateField("screen_id")}
              className={inputClass}
            >
              <option value="">Select a screen</option>
              {screens.map((screen) => (
                <option key={screen.id} value={screen.id}>
                  {screen.name} · {screen.format}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="show-date" className={labelClass}>
              Date
            </label>
            <input
              id="show-date"
              type="date"
              required
              value={form.show_date}
              onChange={updateField("show_date")}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="show-start" className={labelClass}>
              Start Time
            </label>
            <input
              id="show-start"
              type="time"
              required
              value={form.start_time}
              onChange={updateField("start_time")}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="show-deadline" className={labelClass}>
              Booking Deadline
            </label>
            <input
              id="show-deadline"
              type="datetime-local"
              value={form.booking_deadline}
              max={
                form.show_date && form.start_time
                  ? `${form.show_date}T${form.start_time}`
                  : undefined
              }
              onChange={updateField("booking_deadline")}
              className={inputClass}
            />
            <p className="mt-1 text-caption-sm text-mute-light">
              Optional. Defaults to the show start time.
            </p>
          </div>

          <div>
            <label htmlFor="show-price" className={labelClass}>
              Ticket Price (NPR)
            </label>
            <input
              id="show-price"
              type="number"
              min={0}
              step="0.01"
              required
              value={form.ticket_price}
              onChange={updateField("ticket_price")}
              className={inputClass}
            />
          </div>

          <div>
            <span className={labelClass}>Auto End Time</span>
            <div className="flex h-11 items-center justify-between gap-2 rounded-sm border border-dashed border-ash-light bg-canvas-light px-4">
              <span className="font-sans text-body-sm tabular-nums text-ink">
                {computedEndTime ? formatTimeLabel(computedEndTime) : "—"}
              </span>
              <span className="text-caption-sm text-mute-light">
                +{CLEANING_BUFFER}m buffer
              </span>
            </div>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <button
              type="submit"
              disabled={saving || cannotSchedule}
              className={`${primaryButton} w-full sm:w-auto`}
            >
              {saving ? "Scheduling…" : "Schedule Show"}
            </button>
          </div>
        </form>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-heading-lg font-light text-ink">Active Schedule</h2>
          <span className="font-sans text-caption-md tabular-nums text-mute-light">
            {shows.length} showtimes
          </span>
        </div>

        {loading ? (
          <p className="mt-4 text-caption-md text-mute-light">Loading schedule…</p>
        ) : groupedShows.length === 0 ? (
          <p className="mt-4 rounded-md border border-hairline-light bg-surface-card p-6 text-caption-md text-body-light">
            No showtimes scheduled yet.
          </p>
        ) : (
          <div className="mt-4 space-y-5">
            {groupedShows.map(([date, items]) => (
              <div key={date} className="overflow-hidden rounded-md bg-surface-card">
                <div className="flex items-center justify-between gap-4 border-b border-hairline-light px-5 py-3">
                  <h3 className="font-sans text-heading-md text-ink">{formatDateLabel(date)}</h3>
                  <span className="font-sans text-caption-sm tabular-nums text-mute-light">
                    {items.length} {items.length === 1 ? "show" : "shows"}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full text-left">
                    <thead>
                      <tr className="text-caption-sm tracking-[0.08em] text-mute-light uppercase">
                        <th className="px-5 py-3 font-medium">Time</th>
                        <th className="px-5 py-3 font-medium">Book By</th>
                        <th className="px-5 py-3 font-medium">Movie</th>
                        <th className="px-5 py-3 font-medium">Screen</th>
                        <th className="px-5 py-3 font-medium">Format</th>
                        <th className="px-5 py-3 font-medium">Price</th>
                        <th className="px-5 py-3 font-medium">Seats</th>
                        <th className="px-5 py-3" />
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((show) => (
                        <tr key={show.id} className="border-t border-hairline-light">
                          <td className="whitespace-nowrap px-5 py-3 font-sans text-caption-md tabular-nums text-ink">
                            {formatTimeLabel(show.start_time)} –{" "}
                            {formatTimeLabel(show.end_time)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3 font-sans text-caption-md tabular-nums text-body-light">
                            {formatDateTimeLabel(show.booking_deadline)}
                          </td>
                          <td className="px-5 py-3 text-caption-md text-ink">
                            {show.movie_title}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3 text-caption-md text-body-light">
                            {show.screen_name}
                          </td>
                          <td className="px-5 py-3">
                            <span className="inline-flex items-center rounded-full bg-primary px-2.5 py-1 text-caption-sm text-white">
                              {show.screen_format}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3 font-sans text-caption-md tabular-nums text-ink">
                            {formatPrice(show.ticket_price)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3 font-sans text-caption-md tabular-nums text-body-light">
                            {show.available_seats} available
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDelete(show)}
                              className={dangerButton}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
