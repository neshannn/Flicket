import { useState } from "react";
import { Check, Minus, Plus, Ticket } from "lucide-react";
import { formatPrice } from "../../data/mockMovies";
import Modal from "./Modal";

export default function BookingModal({ selection, onClose }) {
  const [seatCount, setSeatCount] = useState(1);
  const [confirmed, setConfirmed] = useState(false);

  const price = selection?.showtime.price ?? 0;
  const total = price * seatCount;
  const clamp = (value) => Math.min(6, Math.max(1, value));

  return (
    <Modal
      open={Boolean(selection)}
      onClose={onClose}
      labelledBy="booking-title"
      panelClassName="max-w-xl"
    >
      {selection ? (
        <div className="p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-caption-sm text-white">
            <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
            Secure Checkout
          </span>

          <h2 id="booking-title" className="mt-4 font-display text-heading-xl font-light text-on-dark">
            Book Tickets
          </h2>
          <p className="mt-1 text-body-sm text-body-dark">
            {selection.movie.title}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 rounded-md bg-surface-dark-card p-5">
            <div>
              <dt className="text-caption-md text-on-dark-mute">Show</dt>
              <dd className="mt-1 text-body-sm text-on-dark">
                {selection.showtime.dateLabel}
              </dd>
            </div>
            <div>
              <dt className="text-caption-md text-on-dark-mute">Time</dt>
              <dd className="mt-1 text-body-sm text-on-dark">
                {selection.showtime.time}
              </dd>
            </div>
            <div>
              <dt className="text-caption-md text-on-dark-mute">Format</dt>
              <dd className="mt-1 text-body-sm text-on-dark">
                {selection.showtime.format}
              </dd>
            </div>
            <div>
              <dt className="text-caption-md text-on-dark-mute">Screen</dt>
              <dd className="mt-1 text-body-sm text-on-dark">
                {selection.showtime.screen}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-caption-md text-on-dark-mute">Seats</p>
              <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setSeatCount(clamp(seatCount - 1))}
                  disabled={seatCount <= 1}
                  aria-label="Remove one seat"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-on-dark transition-colors duration-150 hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark-elevated focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span
                  aria-live="polite"
                  className="w-6 text-center font-sans text-button-md tabular-nums text-on-dark"
                >
                  {seatCount}
                </span>
                <button
                  type="button"
                  onClick={() => setSeatCount(clamp(seatCount + 1))}
                  disabled={seatCount >= 6}
                  aria-label="Add one seat"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-on-dark transition-colors duration-150 hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark-elevated focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="text-right">
              <p className="font-sans text-caption-md tabular-nums text-on-dark-mute">
                {formatPrice(price)} × {seatCount}
              </p>
              <p className="mt-1 font-sans text-heading-xl tabular-nums text-on-dark">
                {formatPrice(total)}
              </p>
            </div>
          </div>

          <div className="mt-8">
            {confirmed ? (
              <p
                role="status"
                className="flex items-start gap-2 rounded-md bg-primary/15 p-4 text-body-sm text-on-dark"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-link-dark"
                  aria-hidden="true"
                />
                Seat selection is the next screen we are building. Your show and
                seats are held for this session.
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmed(true)}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 text-button-lg text-white transition-colors duration-150 hover:bg-primary-pressed focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark-elevated focus-visible:outline-none"
              >
                <Ticket className="h-5 w-5" aria-hidden="true" />
                Continue to Seat Selection
              </button>
            )}
            <p className="mt-3 text-center text-caption-sm text-on-dark-mute">
              eSewa &amp; Khalti checkout · Instant QR e-ticket
            </p>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
