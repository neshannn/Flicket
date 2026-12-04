import { useEffect, useRef, useState } from "react";

const pad = (value) => String(value).padStart(2, "0");

function toTimestamp(value) {
  if (!value) return null;
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;

  const raw = String(value);
  const normalized = raw.includes("T") ? raw : raw.replace(" ", "T");
  const ms = new Date(normalized).getTime();
  return Number.isNaN(ms) ? null : ms;
}

function remainingSeconds(expiry) {
  if (!expiry) return 0;
  return Math.max(0, Math.ceil((expiry - Date.now()) / 1000));
}

export default function CheckoutTimer({ lockedUntil, onExpire }) {
  const expiryRef = useRef(toTimestamp(lockedUntil));
  const onExpireRef = useRef(onExpire);
  const expiredRef = useRef(false);
  const [remaining, setRemaining] = useState(() =>
    remainingSeconds(toTimestamp(lockedUntil))
  );

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    expiryRef.current = toTimestamp(lockedUntil);
    expiredRef.current = false;

    const tick = () => {
      const next = remainingSeconds(expiryRef.current);
      setRemaining(next);

      if (next <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpireRef.current?.();
      }
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [lockedUntil]);

  const expired = remaining <= 0;
  const warning = remaining > 0 && remaining <= 60;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const label = `${pad(minutes)}:${pad(seconds)}`;

  return (
    <div role="timer" aria-label="Time remaining to complete checkout">
      <p
        className={`font-sans text-display-md font-medium tabular-nums transition-colors duration-150 ${
          expired || warning ? "text-warning" : "text-white"
        }`}
      >
        {label}
      </p>
      <p className="mt-1 font-sans text-caption-sm text-on-dark-mute">
        {expired ? "Seat hold expired" : "Seat hold remaining"}
      </p>
    </div>
  );
}
