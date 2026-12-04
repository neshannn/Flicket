const ROW_LABELS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export default function ScreenLayoutPreview({
  totalRows = 8,
  seatsPerRow = 12,
  format = "2D",
}) {
  const rows = Math.min(26, Math.max(0, Math.floor(Number(totalRows) || 0)));
  const cols = Math.min(50, Math.max(0, Math.floor(Number(seatsPerRow) || 0)));
  const totalSeats = rows * cols;

  return (
    <div className="rounded-md bg-canvas-dark p-5 text-on-dark">
      <div className="flex items-center justify-between gap-4">
        <p className="font-sans text-caption-sm tracking-[0.16em] tabular-nums text-on-dark-mute uppercase">
          {format} · {rows} rows × {cols} seats
        </p>
        <p className="font-sans text-caption-sm tabular-nums text-on-dark-mute">
          {totalSeats} seats
        </p>
      </div>

      <div className="mt-4 rounded-t-md bg-primary/20 px-6 py-1.5 text-center text-[10px] font-medium tracking-[0.4em] text-link-dark uppercase">
        Screen
      </div>

      {rows > 0 && cols > 0 ? (
        <div className="mt-4 overflow-x-auto pb-1">
          <div className="mx-auto inline-block min-w-full space-y-1.5">
            {Array.from({ length: rows }, (_, rowIndex) => (
              <div key={rowIndex} className="flex items-center justify-center gap-2">
                <span className="w-3 shrink-0 text-right text-[10px] text-on-dark-mute">
                  {ROW_LABELS[rowIndex] ?? rowIndex + 1}
                </span>
                <div className="flex gap-1">
                  {Array.from({ length: cols }, (_, seatIndex) => (
                    <span
                      key={seatIndex}
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-[2px] bg-primary/70"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-6 pb-2 text-center text-caption-md text-on-dark-mute">
          Set rows and seats per row to preview the layout.
        </p>
      )}

      <div className="mt-5 flex items-center justify-center gap-2 text-[10px] tracking-[0.1em] text-on-dark-mute uppercase">
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[2px] bg-primary/70" />
        Seat
        <span aria-hidden="true" className="ml-3 h-2.5 w-5 rounded-[2px] bg-primary/20" />
        Screen
      </div>
    </div>
  );
}
