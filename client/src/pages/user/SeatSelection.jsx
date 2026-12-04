import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Ticket } from "lucide-react";
import Navbar from "../../components/common/Navbar";
import Container from "../../components/common/Container";
import SeatGrid from "../../components/booking/SeatGrid";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import {
  formatDateLabel,
  formatPrice,
  formatTimeLabel,
} from "../../utils/showtime";

const POLL_INTERVAL_MS = 6000;
const MAX_SEATS = 10;

function seatSortKey(label) {
  const match = /^([A-Za-z]+)(\d+)$/.exec(label ?? "");
  if (!match) return label ?? "";
  return `${match[1].toUpperCase().padStart(3, "0")}${String(
    Number(match[2])
  ).padStart(4, "0")}`;
}

export default function SeatSelection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [show, setShow] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(null);
  const [locking, setLocking] = useState(false);

  const loadSeats = useCallback(
    async ({ silent = false } = {}) => {
      try {
        const res = await api.get(`/shows/${id}/seats`);
        setShow(res.data.show);
        setSeats(res.data.seats ?? []);
        setError("");
        return res.data;
      } catch (err) {
        if (!silent) {
          setError(
            err.response?.status === 404
              ? "We could not find that show."
              : "Unable to load the seat map. Please try again."
          );
        }
        return null;
      }
    },
    [id]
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

        if (ownLocked.length > 0) setSelected(ownLocked);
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

  const selectedSorted = useMemo(
    () => [...selected].sort((a, b) => seatSortKey(a).localeCompare(seatSortKey(b))),
    [selected]
  );

  const ticketPrice = Number(show?.ticket_price) || 0;
  const subtotal = ticketPrice * selected.length;

  const toggleSeat = (label) => {
    setConflict(null);

    if (selected.includes(label)) {
      setSelected(selected.filter((item) => item !== label));
      return;
    }

    if (selected.length >= MAX_SEATS) {
      setConflict({
        message: `You can lock up to ${MAX_SEATS} seats per booking.`,
      });
      return;
    }

    setSelected([...selected, label]);
  };

  const handleLockSeats = async () => {
    if (selected.length === 0 || locking) return;

    setLocking(true);
    setConflict(null);

    try {
      const res = await api.post(`/shows/${id}/lock-seats`, {
        seat_labels: selected,
      });

      const payload = { ...res.data, show };
      sessionStorage.setItem(
        `flicket_checkout_${id}`,
        JSON.stringify(payload)
      );

      navigate(`/checkout/${id}`, { state: payload });
    } catch (err) {
      if (err.response?.status === 409) {
        setConflict(err.response.data);
        setSelected([]);
        await loadSeats({ silent: true });
      } else {
        setConflict({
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
        <Container className="flex min-h-[60vh] items-center justify-center">
          <p className="font-sans text-body-sm text-body-dark">
            Loading seat map…
          </p>
        </Container>
      </div>
    );
  }

  if (error || !show) {
    return (
      <div className="min-h-screen bg-canvas-dark text-on-dark">
        <Navbar />
        <Container className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <p className="font-sans text-caption-sm tracking-[0.2em] text-body-dark uppercase">
            Seat map unavailable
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
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas-light">
      <Navbar />

      <main className="pb-40">
        <section className="bg-canvas-dark py-12 text-on-dark">
          <Container>
            <Link
              to={show.movie_id ? `/movies/${show.movie_id}` : "/"}
              className="inline-flex items-center gap-2 rounded-sm font-sans text-caption-md text-body-dark transition-colors duration-150 hover:text-white focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to movie
            </Link>

            <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
              <div className="min-w-0">
                <p className="font-sans text-caption-sm tracking-[0.2em] text-body-dark uppercase">
                  {show.screen_name} · {show.format ?? show.screen_format}
                </p>
                <h1 className="mt-2 font-display text-display-lg font-light text-balance text-white">
                  {show.title}
                </h1>
                <p className="mt-2 font-sans text-caption-md tabular-nums text-on-dark-mute">
                  {formatDateLabel(show.show_date)} ·{" "}
                  {formatTimeLabel(show.start_time)}
                </p>
              </div>

              <div className="rounded-full border border-hairline-dark px-4 py-2">
                <p className="font-sans text-caption-sm text-on-dark-mute">
                  Seats selected
                </p>
                <p className="font-sans text-heading-md tabular-nums text-white">
                  {selected.length} / {MAX_SEATS}
                </p>
              </div>
            </div>
          </Container>
        </section>

        <section className="bg-canvas-light py-12 sm:py-16">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-heading-xl font-light text-ink">
                  Choose your seats
                </h2>
                <p className="mt-2 max-w-xl font-sans text-body-sm text-body-light">
                  Live availability refreshes every few seconds. Locked seats are
                  held for five minutes while you check out.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-surface-soft px-4 py-2 font-sans text-caption-sm text-mute-light">
                <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular-nums">
                  {formatPrice(ticketPrice)} per seat
                </span>
              </span>
            </div>

            {conflict ? (
              <div
                role="alert"
                className="mt-6 flex gap-3 rounded-md border border-warning/50 bg-warning/5 px-4 py-3 text-warning"
              >
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-sans text-body-sm font-medium">
                    {conflict.message}
                  </p>
                  {Array.isArray(conflict.unavailableSeats) &&
                  conflict.unavailableSeats.length > 0 ? (
                    <p className="mt-1 font-sans text-caption-sm tabular-nums">
                      Unavailable: {conflict.unavailableSeats.join(", ")}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="mt-8 rounded-md border border-hairline-light bg-canvas-light p-4 sm:p-8">
              <SeatGrid
                seats={seats}
                selected={selected}
                onToggle={toggleSeat}
                currentUserId={user?.id}
              />
            </div>
          </Container>
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline-dark bg-canvas-dark text-on-dark">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="min-w-0">
            <p className="font-sans text-caption-sm text-on-dark-mute">
              Selected seats
            </p>
            <p className="mt-0.5 truncate font-sans text-body-sm tabular-nums text-white">
              {selectedSorted.length > 0 ? selectedSorted.join(", ") : "None yet"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="text-right">
              <p className="font-sans text-caption-sm text-on-dark-mute">
                Subtotal
              </p>
              <p className="font-sans text-heading-md tabular-nums text-white">
                {formatPrice(subtotal)}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLockSeats}
              disabled={selected.length === 0 || locking}
              className="inline-flex h-11 items-center justify-center rounded-full bg-commerce px-6 font-sans text-button-md text-white transition-colors duration-150 hover:bg-commerce-pressed focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {locking ? "Locking seats…" : "Lock Seats & Proceed"}
            </button>
          </div>
        </Container>
      </div>
    </div>
  );
}
