import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CreditCard,
  Lock,
  Wallet,
} from "lucide-react";
import Navbar from "../../components/common/Navbar";
import Container from "../../components/common/Container";
import CheckoutTimer from "../../components/booking/CheckoutTimer";
import api from "../../services/api";
import {
  formatDateLabel,
  formatPrice,
  formatTimeLabel,
} from "../../utils/showtime";

const GATEWAYS = [
  { id: "esewa", name: "eSewa", description: "Mobile wallet" },
  { id: "khalti", name: "Khalti", description: "Digital wallet" },
];

export default function Checkout() {
  const { showId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [gateway, setGateway] = useState("esewa");
  const [payNotice, setPayNotice] = useState("");
  const [releaseError, setReleaseError] = useState("");
  const [releasing, setReleasing] = useState(false);
  const [expired, setExpired] = useState(false);
  const redirectTimer = useRef(null);

  const storageKey = `flicket_checkout_${showId}`;

  const checkout = useMemo(() => {
    if (location.state?.locked_seats) return location.state;

    try {
      const raw = sessionStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [location.state, storageKey]);

  const handleExpire = useCallback(() => {
    setExpired(true);

    if (redirectTimer.current) window.clearTimeout(redirectTimer.current);
    redirectTimer.current = window.setTimeout(() => {
      sessionStorage.removeItem(storageKey);
      navigate(`/shows/${showId}/seats`, { replace: true });
    }, 2500);
  }, [navigate, showId, storageKey]);

  useEffect(
    () => () => {
      if (redirectTimer.current) window.clearTimeout(redirectTimer.current);
    },
    []
  );

  if (!checkout) {
    return (
      <div className="min-h-screen bg-canvas-dark text-on-dark">
        <Navbar />
        <Container className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <p className="font-sans text-caption-sm tracking-[0.2em] text-body-dark uppercase">
            Checkout
          </p>
          <h1 className="mt-3 font-display text-display-md font-light text-white">
            No locked seats found
          </h1>
          <p className="mt-3 max-w-md font-sans text-body-sm text-body-dark">
            Your seat hold may have expired. Return to the seat map to choose
            again.
          </p>
          <Link
            to={`/shows/${showId}/seats`}
            className="mt-8 inline-flex h-11 items-center rounded-full bg-primary px-6 font-sans text-button-md text-white transition-colors duration-150 hover:bg-primary-pressed focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
          >
            Back to seat map
          </Link>
        </Container>
      </div>
    );
  }

  const show = checkout.show ?? {};
  const seats = Array.isArray(checkout.locked_seats)
    ? checkout.locked_seats
    : [];
  const total = Number(checkout.total_amount) || 0;
  const screenLabel = [show.screen_name, show.screen_format ?? show.format]
    .filter(Boolean)
    .join(" • ");

  const handleCancel = async () => {
    setReleasing(true);
    setReleaseError("");

    try {
      await api.post(`/shows/${showId}/release-seats`);
      sessionStorage.removeItem(storageKey);
      navigate(`/shows/${showId}/seats`, { replace: true });
    } catch (err) {
      setReleaseError(
        err.response?.data?.message ||
          "Unable to release the seats. Please try again."
      );
    } finally {
      setReleasing(false);
    }
  };

  const handlePay = () => {
    const method = GATEWAYS.find((item) => item.id === gateway)?.name;
    setPayNotice(
      `${method} payment is wired up in Step 5. Your seats stay locked until the timer runs out.`
    );
  };

  return (
    <div className="min-h-screen bg-canvas-light">
      <Navbar />

      <main>
        <section className="bg-canvas-dark py-14 text-on-dark">
          <Container>
            <Link
              to={`/shows/${showId}/seats`}
              className="inline-flex items-center gap-2 rounded-sm font-sans text-caption-md text-body-dark transition-colors duration-150 hover:text-white focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to seat map
            </Link>

            <h1 className="mt-5 font-display text-display-lg font-light text-balance text-white">
              Checkout
            </h1>
            <p className="mt-2 max-w-xl font-sans text-body-sm text-body-dark">
              Review your seats and complete the booking before the hold
              expires.
            </p>
          </Container>
        </section>

        <section className="bg-canvas-light py-14 sm:py-20">
          <Container>
            {expired ? (
              <div
                role="alert"
                className="mb-6 flex gap-3 rounded-md border border-warning/50 bg-warning/5 px-4 py-3 text-warning"
              >
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0"
                  aria-hidden="true"
                />
                <p className="font-sans text-body-sm font-medium">
                  Your 5-minute seat hold expired. Returning you to the seat map
                  to choose again…
                </p>
              </div>
            ) : null}

            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-8">
              <section
                aria-labelledby="summary-heading"
                className="rounded-md bg-surface-card p-6 sm:p-8"
              >
                <h2
                  id="summary-heading"
                  className="font-display text-heading-lg font-light text-ink"
                >
                  Order Summary
                </h2>

                <div className="mt-6">
                  <p className="font-display text-heading-xl font-light text-ink">
                    {show.title ?? "Selected show"}
                  </p>
                  <p className="mt-1 font-sans text-caption-md text-body-light">
                    {screenLabel || "Screen"}
                  </p>
                </div>

                <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <dt className="font-sans text-caption-sm tracking-[0.08em] text-mute-light uppercase">
                      Date
                    </dt>
                    <dd className="mt-1 font-sans text-body-sm tabular-nums text-ink">
                      {formatDateLabel(show.show_date) || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-sans text-caption-sm tracking-[0.08em] text-mute-light uppercase">
                      Time
                    </dt>
                    <dd className="mt-1 font-sans text-body-sm tabular-nums text-ink">
                      {formatTimeLabel(show.start_time) || "—"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6">
                  <p className="font-sans text-caption-sm tracking-[0.08em] text-mute-light uppercase">
                    Locked seats
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {seats.map((label) => (
                      <span
                        key={label}
                        className="inline-flex items-center rounded-full bg-canvas-light px-2.5 py-1 font-sans text-caption-sm tabular-nums text-ink"
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex items-end justify-between gap-4 border-t border-hairline-light pt-5">
                  <div>
                    <p className="font-sans text-caption-sm tracking-[0.08em] text-mute-light uppercase">
                      Total amount
                    </p>
                    <p className="mt-1 font-sans text-caption-sm tabular-nums text-mute-light">
                      {seats.length} {seats.length === 1 ? "seat" : "seats"}
                    </p>
                  </div>
                  <p className="font-sans text-heading-xl tabular-nums text-ink">
                    {formatPrice(total)}
                  </p>
                </div>
              </section>

              <section
                aria-labelledby="payment-heading"
                className="rounded-md bg-surface-dark-card p-6 text-on-dark sm:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2
                      id="payment-heading"
                      className="font-display text-heading-lg font-light text-white"
                    >
                      Payment
                    </h2>
                    <p className="mt-1 inline-flex items-center gap-1.5 font-sans text-caption-sm text-on-dark-mute">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Seats held securely
                    </p>
                  </div>
                  <CheckoutTimer
                    lockedUntil={checkout.locked_until}
                    onExpire={handleExpire}
                  />
                </div>

                <div className="mt-7">
                  <p className="font-sans text-caption-sm tracking-[0.08em] text-on-dark-mute uppercase">
                    Choose a gateway
                  </p>
                  <div
                    role="radiogroup"
                    aria-label="Payment method"
                    className="mt-3 grid gap-2 sm:grid-cols-2"
                  >
                    {GATEWAYS.map((item) => {
                      const active = gateway === item.id;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => {
                            setGateway(item.id);
                            setPayNotice("");
                          }}
                          className={`flex items-center gap-3 rounded-md border px-3.5 py-3 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark-card focus-visible:outline-none ${
                            active
                              ? "border-primary bg-primary/10"
                              : "border-hairline-dark hover:border-white/40"
                          }`}
                        >
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                            <Wallet className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-sans text-body-sm font-medium text-white">
                              {item.name}
                            </span>
                            <span className="block font-sans text-caption-sm text-on-dark-mute">
                              {item.description}
                            </span>
                          </span>
                          <span className="ml-auto inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/30">
                            {active ? (
                              <Check
                                className="h-3 w-3 text-link-dark"
                                aria-hidden="true"
                              />
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {payNotice ? (
                  <p
                    role="status"
                    className="mt-5 rounded-md border border-primary/30 bg-primary/10 px-4 py-3 font-sans text-caption-md text-white"
                  >
                    {payNotice}
                  </p>
                ) : null}

                {releaseError ? (
                  <p
                    role="alert"
                    className="mt-5 rounded-md border border-warning/50 bg-warning/10 px-4 py-3 font-sans text-caption-md text-warning"
                  >
                    {releaseError}
                  </p>
                ) : null}

                <button
                  type="button"
                  onClick={handlePay}
                  disabled={expired}
                  className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-commerce px-6 font-sans text-button-lg text-white transition-colors duration-150 hover:bg-commerce-pressed focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark-card focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CreditCard className="h-5 w-5" aria-hidden="true" />
                  Pay Now
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={releasing}
                  className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-hairline-dark px-6 font-sans text-button-md text-white transition-colors duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark-card focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {releasing ? "Releasing seats…" : "Cancel & Release Seats"}
                </button>

                <p className="mt-4 text-center font-sans text-caption-sm text-on-dark-mute">
                  eSewa &amp; Khalti checkout · Instant QR e-ticket
                </p>
              </section>
            </div>
          </Container>
        </section>
      </main>
    </div>
  );
}
