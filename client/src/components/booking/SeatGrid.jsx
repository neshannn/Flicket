import { Lock } from "lucide-react";

const SEAT_PATTERN = /^([A-Za-z]+)(\d+)$/;

const STATE_STYLES = {
  available:
    "border-ash-light bg-surface-card text-ink hover:border-primary hover:bg-canvas-light",
  selected: "border-primary bg-primary text-white",
  locked:
    "cursor-not-allowed border-[#f5a623] bg-[#f5a623]/15 text-[#8a5a00]",
  booked:
    "cursor-not-allowed border-transparent bg-ash-light/50 text-mute-light",
};

const STATE_LABELS = {
  available: "available",
  selected: "selected",
  locked: "locked by another user",
  booked: "booked",
};

function parseSeat(seat, index) {
  const match = SEAT_PATTERN.exec(seat.seat_label ?? "");
  return {
    ...seat,
    row: match ? match[1].toUpperCase() : seat.seat_label?.charAt(0) ?? "",
    number: match ? Number(match[2]) : index + 1,
  };
}

function resolveState(seat, selected, currentUserId) {
  if (selected.includes(seat.seat_label)) return "selected";
  if (seat.status === "booked") return "booked";
  if (seat.status === "locked") {
    return Number(seat.locked_by) === Number(currentUserId)
      ? "available"
      : "locked";
  }
  return "available";
}

export default function SeatGrid({
  seats = [],
  selected = [],
  onToggle,
  currentUserId,
}) {
  const parsedSeats = seats.map(parseSeat);
  const rows = new Map();

  parsedSeats.forEach((seat) => {
    if (!rows.has(seat.row)) rows.set(seat.row, []);
    rows.get(seat.row).push(seat);
  });

  const rowKeys = [...rows.keys()].sort((a, b) => a.localeCompare(b));
  const maxNumber = parsedSeats.reduce(
    (max, seat) => Math.max(max, seat.number),
    0
  );
  const aisleAfter = Math.ceil(maxNumber / 2);

  const renderSeat = (seat) => {
    const state = resolveState(seat, selected, currentUserId);
    const disabled = state === "locked" || state === "booked";

    return (
      <button
        key={seat.id ?? seat.seat_label}
        type="button"
        disabled={disabled}
        onClick={() => onToggle?.(seat.seat_label)}
        aria-pressed={state === "selected"}
        aria-label={`Seat ${seat.seat_label}, ${STATE_LABELS[state]}`}
        className={`inline-flex h-6 w-6 items-center justify-center rounded-sm border font-sans text-[9px] font-medium tabular-nums transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-light focus-visible:outline-none sm:h-7 sm:w-7 sm:text-[10px] ${STATE_STYLES[state]}`}
      >
        {state === "locked" ? (
          <Lock className="h-3 w-3" aria-hidden="true" />
        ) : (
          seat.number
        )}
      </button>
    );
  };

  if (parsedSeats.length === 0) {
    return (
      <p className="rounded-md border border-hairline-light bg-surface-card p-10 text-center font-sans text-body-sm text-body-light">
        No seats are available for this show.
      </p>
    );
  }

  return (
    <div>
      <div className="mx-auto mb-10 max-w-2xl">
        <div className="flex h-11 items-center justify-center rounded-[100%] border-t-2 border-primary/30 bg-primary/5 [transform:perspective(420px)_rotateX(30deg)]">
          <span className="font-sans text-caption-sm tracking-[0.4em] text-mute-light uppercase">
            Screen This Way
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="mx-auto inline-block min-w-full space-y-1.5">
          {rowKeys.map((row) => {
            const rowSeats = rows.get(row);
            const left = rowSeats.filter((seat) => seat.number <= aisleAfter);
            const right = rowSeats.filter((seat) => seat.number > aisleAfter);

            return (
              <div
                key={row}
                className="flex items-center justify-center gap-1 sm:gap-1.5"
              >
                <span className="w-4 shrink-0 text-right font-sans text-[10px] tabular-nums text-mute-light">
                  {row}
                </span>
                <div className="flex gap-1">{left.map(renderSeat)}</div>
                <div className="w-5 shrink-0 sm:w-8" aria-hidden="true" />
                <div className="flex gap-1">{right.map(renderSeat)}</div>
                <span className="w-4 shrink-0 text-left font-sans text-[10px] tabular-nums text-mute-light">
                  {row}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <span className="inline-flex items-center gap-2 font-sans text-caption-sm text-mute-light">
          <span className="h-3 w-3 rounded-sm border border-ash-light bg-surface-card" />
          Available
        </span>
        <span className="inline-flex items-center gap-2 font-sans text-caption-sm text-mute-light">
          <span className="h-3 w-3 rounded-sm border border-primary bg-primary" />
          Selected
        </span>
        <span className="inline-flex items-center gap-2 font-sans text-caption-sm text-mute-light">
          <span className="inline-flex h-3 w-3 items-center justify-center rounded-sm border border-[#f5a623] bg-[#f5a623]/15">
            <Lock className="h-2 w-2 text-[#8a5a00]" aria-hidden="true" />
          </span>
          Locked by another user
        </span>
        <span className="inline-flex items-center gap-2 font-sans text-caption-sm text-mute-light">
          <span className="h-3 w-3 rounded-sm bg-ash-light/50" />
          Booked
        </span>
      </div>
    </div>
  );
}
