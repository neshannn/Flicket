import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  Eye,
  Map as MapIcon,
  Ticket,
  X,
} from "lucide-react";
import Navbar from "../../components/common/Navbar";
import { seatSortKey } from "../../components/booking/auditoriumLayout";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import {
  formatDateLabel,
  formatPrice,
  formatTimeLabel,
} from "../../utils/showtime";

const Auditorium3D = lazy(
  () => import("../../components/booking/Auditorium3D")
);

const POLL_INTERVAL_MS = 6000;
const MAX_SEATS = 10;

const CAMERA_MODES = [
  { id: "overview", label: "3D Overview", icon: Box },
  { id: "pov", label: "Seat POV", icon: Eye },
  { id: "top", label: "Top-Down 2D", icon: MapIcon },
];

const LEGEND = [
  { label: "Available", color: "#16a34a" },
  { label: "Selected", color: "#0070d1" },
  { label: "Locked", color: "#f5a623" },
  { label: "Booked", color: "#c81b3a" },
];

export default function SeatSelection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [show, setShow] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selected, setSelected] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [locking, setLocking] = useState(false);
  const [toast, setToast] = useState(null);
  const [conflictSeats, setConflictSeats] = useState([]);
  const [cameraMode, setCameraMode] = useState("overview");
  const [povSeat, setPovSeat] = useState(null);
  const conflictTimer = useRef(null);

  const loadSeats = useCallback(
    async ({ silent = false } = {}) => {
      try {
        const res = await api.get(`/shows/${id}/seats`);
        const data = res.data;

        setShow(data.show);
        setSeats(data.seats ?? []);
        setError("");

        setSelected((previous) => {
          if (previous.length === 0) return previous;

          const next = previous.filter((label) => {
            const seat = (data.seats ?? []).find(
              (item) => item.seat_label === label
            );
            if (!seat) return false;
            if (seat.status === "available") return true;
            if (
              seat.status === "locked" &&
              Number(seat.locked_by) === Number(user?.id)
            ) {
              return true;
            }
            return false;
          });

          return next.length === previous.length ? previous : next;
        });

        return data;
      } catch (err) {
        if (!silent) {
          setError(
            err.response?.status === 404
              ? "We could not find that show."
              : "Unable to load the auditorium. Please try again."
          );
        }
        return null;
      }
    },
    [id, user?.id]
  );

  useEffect(() => {
    let active = true;

    (async () => {
      const data = await loadSeats();

      if (active && data) {
        const ownLocked = (data.seats ?? [])
          .filter(
            (seat) =>
              seat.status === "locked" &&
              Number(seat.locked_by) === Number(user?.id)
          )
          .map((seat) => seat.seat_label)
          .slice(0, MAX_SEATS);

        if (ownLocked.length > 0) {
          setSelected(ownLocked);
          setPovSeat(ownLocked[0]);
        }
      }

      if (active) setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [loadSeats, user?.id]);

  useEffect(() => {
    if (loading) return undefined;

    const interval = window.setInterval(
      () => loadSeats({ silent: true }),
      POLL_INTERVAL_MS
    );
    const handleFocus = () => loadSeats({ silent: true });

    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadSeats, loading]);

  useEffect(() => {
    if (!show?.movie_id) return undefined;

    let active = true;

    api
      .get("/shows", { params: { movie_id: show.movie_id } })
      .then((res) => {
        if (active) setShowtimes(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setShowtimes([]);
      });

    return () => {
      active = false;
    };
  }, [show?.movie_id]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(
    () => () => {
      if (conflictTimer.current) window.clearTimeout(conflictTimer.current);
    },
    []
  );

  const selectedSorted = useMemo(
    () =>
      [...selected].sort((a, b) =>
        seatSortKey(a).localeCompare(seatSortKey(b))
      ),
    [selected]
  );

  const showtimeGroups = useMemo(() => {
    const sorted = [...showtimes].sort((a, b) =>
      `${a.show_date}${a.start_time}`.localeCompare(
        `${b.show_date}${b.start_time}`
      )
    );
    const groups = new Map();

    sorted.forEach((showtime) => {
      if (!groups.has(showtime.show_date)) {
        groups.set(showtime.show_date, []);
      }
      groups.get(showtime.show_date).push(showtime);
    });

    return [...groups.entries()].map(([date, items]) => ({
      date,
      shows: items,
    }));
  }, [showtimes]);

  const ticketPrice = Number(show?.ticket_price) || 0;
  const subtotal = ticketPrice * selected.length;
  const showFormat = show?.format ?? show?.screen_format ?? "2D";
  const focusSeat = povSeat ?? selectedSorted[0] ?? null;

  const toggleSeat = useCallback(
    (seat) => {
      const label = seat?.seat_label ?? seat;
      if (!label) return;

      setToast(null);
      setPovSeat(label);

      if (selected.includes(label)) {
        setSelected(selected.filter((item) => item !== label));
        return;
      }

      if (selected.length >= MAX_SEATS) {
        setToast({
          message: `You can lock up to ${MAX_SEATS} seats per booking.`,
        });
        return;
      }

      setSelected([...selected, label]);
    },
    [selected]
  );

  const handleCameraMode = (mode) => {
    setCameraMode(mode);
    if (mode === "pov" && !povSeat && selectedSorted[0]) {
      setPovSeat(selectedSorted[0]);
    }
  };

  const handleLockSeats = async () => {
    if (selected.length === 0 || locking) return;

    setLocking(true);
    setToast(null);

    try {
      const res = await api.post(`/shows/${id}/lock-seats`, {
        seat_labels: selected,
      });

      const payload = { ...res.data, show };
      sessionStorage.setItem(`flicket_checkout_${id}`, JSON.stringify(payload));

      navigate(`/checkout/${id}`, { state: payload });
    } catch (err) {
      if (err.response?.status === 409) {
        const data = err.response.data ?? {};
        const unavailable = Array.isArray(data.unavailableSeats)
          ? data.unavailableSeats
          : [];
        const flash = unavailable.length > 0 ? unavailable : selected;

        setConflictSeats(flash);
        setToast({
          message:
            data.message ||
            "One or more seats were just taken. Please choose again.",
          seats: flash,
        });
        setSelected((previous) =>
          unavailable.length > 0
            ? previous.filter((label) => !unavailable.includes(label))
            : []
        );

        if (conflictTimer.current) window.clearTimeout(conflictTimer.current);
        conflictTimer.current = window.setTimeout(
          () => setConflictSeats([]),
          3200
        );

        await loadSeats({ silent: true });
      } else {
        setToast({
          message:
            err.response?.data?.message ||
            "Unable to lock those seats. Please try again.",
        });
      }
    } finally {
      setLocking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas-dark text-on-dark">
        <Navbar />
        <div className="flex h-[calc(100vh-3rem)] items-center justify-center">
          <p className="font-sans text-body-sm text-body-dark">
            Loading auditorium…
          </p>
        </div>
      </div>
    );
  }

  if (error || !show) {
    return (
      <div className="min-h-screen bg-canvas-dark text-on-dark">
        <Navbar />
        <div className="flex h-[calc(100vh-3rem)] flex-col items-center justify-center px-6 text-center">
          <p className="font-sans text-caption-sm tracking-[0.2em] text-body-dark uppercase">
            Auditorium unavailable
          </p>
          <h1 className="mt-3 font-display text-display-md font-light text-white">
            {error || "We could not load this show."}
          </h1>
          <Link
            to="/"
            className="mt-8 inline-flex h-11 items-center rounded-full bg-primary px-6 font-sans text-button-md text-white transition-colors duration-150 hover:bg-primary-pressed focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
          >
            Back to movies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas-dark text-on-dark">
      <Navbar />

      <main className="lg:flex lg:h-[calc(100vh-3rem)] lg:overflow-hidden">
        <section className="relative h-[58vh] min-h-[420px] w-full overflow-hidden bg-canvas-dark lg:h-full lg:flex-[7]">
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center bg-canvas-dark">
                <p className="font-sans text-body-sm text-body-dark">
                  Loading 3D auditorium…
                </p>
              </div>
            }
          >
            <Auditorium3D
              show={show}
              seats={seats}
              selected={selected}
              currentUserId={user?.id}
              conflictSeats={conflictSeats}
              mode={cameraMode}
              focusSeat={focusSeat}
              onSelectSeat={toggleSeat}
            />
          </Suspense>

          <div className="pointer-events-none absolute inset-x-4 top-4 z-20 flex items-start justify-between gap-3">
            <div className="pointer-events-auto flex max-w-[calc(100%-3rem)] items-center gap-3 rounded-full border border-white/15 bg-black/55 px-3 py-2 backdrop-blur-md sm:px-4">
              <Link
                to={show.movie_id ? `/movies/${show.movie_id}` : "/"}
                aria-label="Back to movie"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/70 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:outline-none"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="min-w-0">
                <p className="truncate font-sans text-caption-sm font-medium text-white">
                  {show.title}
                </p>
                <p className="truncate font-sans text-[11px] text-white/60">
                  {show.screen_name} · {showFormat}
                </p>
              </div>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-2 font-sans text-[11px] text-white/70 backdrop-blur-md">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#16a34a]" />
              Live
            </span>
          </div>

          {toast ? (
            <div
              role="alert"
              className="absolute left-1/2 top-20 z-30 w-[min(92%,440px)] -translate-x-1/2 rounded-md border border-white/15 bg-[#c81b3a] px-4 py-3 text-white"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-sans text-caption-md font-semibold">
                    {toast.message}
                  </p>
                  {toast.seats?.length ? (
                    <p className="mt-1 font-sans text-caption-sm tabular-nums text-white/80">
                      Unavailable: {toast.seats.join(", ")}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  aria-label="Dismiss warning"
                  className="ml-auto inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/70 transition-colors duration-150 hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}

          <div className="absolute inset-x-4 bottom-4 z-20 flex justify-center">
            <div className="flex max-w-full flex-wrap items-center justify-center gap-2 rounded-[28px] border border-white/15 bg-black/55 px-3 py-2 backdrop-blur-md">
              <div
                role="group"
                aria-label="Camera mode"
                className="flex items-center gap-1 rounded-full bg-white/5 p-1"
              >
                {CAMERA_MODES.map((mode) => {
                  const Icon = mode.icon;
                  const active = cameraMode === mode.id;

                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => handleCameraMode(mode.id)}
                      aria-pressed={active}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-sans text-caption-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:outline-none ${
                        active
                          ? "bg-primary text-white"
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {mode.label}
                    </button>
                  );
                })}
              </div>

              <span className="hidden h-6 w-px bg-white/15 sm:block" />

              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-1">
                {LEGEND.map((item) => (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1.5 font-sans text-[11px] text-white/65"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <aside className="flex w-full flex-col border-t border-hairline-dark bg-[#121314] lg:h-full lg:w-[30%] lg:max-w-[440px] lg:border-l lg:border-t-0">
          <div className="flex-1 overflow-y-auto">
            <div className="p-5 sm:p-6">
              <p className="font-sans text-caption-sm tracking-[0.18em] text-on-dark-mute uppercase">
                {show.screen_name}
              </p>
              <h1 className="mt-2 font-display text-display-md font-light text-balance text-white">
                {show.title}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-primary px-2.5 py-1 font-sans text-caption-sm text-white">
                  {showFormat}
                </span>
                <span className="font-sans text-caption-sm tabular-nums text-on-dark-mute">
                  {formatDateLabel(show.show_date)} ·{" "}
                  {formatTimeLabel(show.start_time)}
                </span>
              </div>
            </div>

            <div className="border-t border-hairline-dark p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="font-sans text-caption-sm tracking-[0.18em] text-on-dark-mute uppercase">
                  Showtimes
                </p>
                <span className="font-sans text-caption-sm tabular-nums text-on-dark-mute">
                  {showtimes.length}
                </span>
              </div>

              <div className="mt-3 space-y-4">
                {showtimeGroups.length > 0 ? (
                  showtimeGroups.map((group) => (
                    <div key={group.date}>
                      <p className="font-sans text-caption-sm tabular-nums text-white/50">
                        {formatDateLabel(group.date)}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {group.shows.map((showtime) => {
                          const active =
                            Number(showtime.id) === Number(show.id);

                          return (
                            <button
                              key={showtime.id}
                              type="button"
                              onClick={() => {
                                if (!active) {
                                  navigate(`/shows/${showtime.id}/seats`);
                                }
                              }}
                              aria-current={active ? "true" : undefined}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-sans text-caption-sm tabular-nums transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:outline-none ${
                                active
                                  ? "border-primary bg-primary text-white"
                                  : "border-hairline-dark text-white/75 hover:border-white/40 hover:text-white"
                              }`}
                            >
                              {formatTimeLabel(showtime.start_time)}
                              <span
                                className={
                                  active ? "text-white/70" : "text-white/40"
                                }
                              >
                                {showtime.screen_format}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="font-sans text-caption-sm text-on-dark-mute">
                    No other showtimes for this movie.
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-hairline-dark p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="font-sans text-caption-sm tracking-[0.18em] text-on-dark-mute uppercase">
                  Selected seats
                </p>
                <span
                  className="font-sans text-caption-sm tabular-nums text-on-dark-mute"
                  aria-live="polite"
                >
                  {selected.length}/{MAX_SEATS}
                </span>
              </div>

              <div className="mt-3 flex min-h-[34px] flex-wrap gap-1.5">
                {selectedSorted.length > 0 ? (
                  selectedSorted.map((label) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleSeat({ seat_label: label })}
                      aria-label={`Remove seat ${label}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/15 px-2.5 py-1 font-sans text-caption-sm tabular-nums text-white transition-colors duration-150 hover:bg-primary/25 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:outline-none"
                    >
                      {label}
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ))
                ) : (
                  <p className="font-sans text-caption-sm text-on-dark-mute">
                    Tap a green seat to select it.
                  </p>
                )}
              </div>

              <p className="mt-3 font-sans text-caption-sm text-on-dark-mute">
                Seats are held for five minutes after you lock them.
              </p>
            </div>
          </div>

          <div className="border-t border-hairline-dark bg-[#121314] p-5 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-sans text-caption-sm text-on-dark-mute">
                  Subtotal
                </p>
                <p className="mt-1 font-sans text-heading-xl tabular-nums text-white">
                  {formatPrice(subtotal)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 font-sans text-caption-sm tabular-nums text-white/70">
                <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                {formatPrice(ticketPrice)} each
              </span>
            </div>

            <button
              type="button"
              onClick={handleLockSeats}
              disabled={selected.length === 0 || locking}
              className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-full bg-commerce px-6 font-sans text-button-lg text-white transition-colors duration-150 hover:bg-commerce-pressed focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#121314] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {locking ? "Locking seats…" : "Lock Seats & Proceed"}
            </button>

          </div>
        </aside>
      </main>
    </div>
  );
}
