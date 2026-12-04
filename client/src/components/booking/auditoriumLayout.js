export const SEAT_SPACING = 0.64;
export const CENTRAL_AISLE = 1.2;
export const ROW_SPACING = 1.18;
export const ROW_RISE = 0.3;
export const FRONT_ROW_Z = -2.2;
export const SCREEN_Z = -9;

const SEAT_PATTERN = /^([A-Za-z]+)(\d+)$/;

export function seatSortKey(label) {
  const match = SEAT_PATTERN.exec(label ?? "");
  if (!match) return label ?? "";
  return `${match[1].toUpperCase().padStart(3, "0")}${String(
    Number(match[2])
  ).padStart(4, "0")}`;
}

export function buildSeatLayout(seats = [], show = {}) {
  const rowsMap = new Map();

  seats.forEach((seat, index) => {
    const match = SEAT_PATTERN.exec(seat.seat_label ?? "");
    const row = match
      ? match[1].toUpperCase()
      : String.fromCharCode(65 + Math.floor(index / 12));
    const number = match ? Number(match[2]) : (index % 12) + 1;

    if (!rowsMap.has(row)) rowsMap.set(row, []);
    rowsMap.get(row).push({ ...seat, row, number });
  });

  const rowKeys = [...rowsMap.keys()].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );

  const maxSeatsInRow = rowKeys.reduce(
    (max, row) => Math.max(max, rowsMap.get(row).length),
    1
  );
  const seatsPerRow = Number(show?.seats_per_row) || maxSeatsInRow;
  const leftCount = Math.ceil(seatsPerRow / 2);
  const totalWidth = seatsPerRow * SEAT_SPACING + CENTRAL_AISLE;
  const aisleCenter =
    -totalWidth / 2 + leftCount * SEAT_SPACING + CENTRAL_AISLE / 2;

  const xFor = (number) => {
    if (number <= leftCount) {
      return -totalWidth / 2 + (number - 0.5) * SEAT_SPACING;
    }

    return (
      -totalWidth / 2 +
      leftCount * SEAT_SPACING +
      CENTRAL_AISLE +
      (number - leftCount - 0.5) * SEAT_SPACING
    );
  };

  const rows = [];
  const layoutSeats = [];

  rowKeys.forEach((row, rowIndex) => {
    const rowSeats = rowsMap
      .get(row)
      .slice()
      .sort((a, b) => a.number - b.number);
    const z = FRONT_ROW_Z + rowIndex * ROW_SPACING;
    const y = rowIndex * ROW_RISE;

    rows.push({ row, index: rowIndex, z, y });

    rowSeats.forEach((seat) => {
      layoutSeats.push({
        ...seat,
        position: [xFor(seat.number), y, z],
      });
    });
  });

  const rowCount = Math.max(rowKeys.length, 1);
  const depth = (rowCount - 1) * ROW_SPACING + ROW_SPACING;
  const centerZ = FRONT_ROW_Z + ((rowCount - 1) * ROW_SPACING) / 2;
  const backZ = FRONT_ROW_Z + (rowCount - 1) * ROW_SPACING;

  return {
    rows,
    seats: layoutSeats,
    seatsPerRow,
    leftCount,
    totalWidth,
    aisleCenter,
    rowCount,
    depth,
    centerZ,
    backZ,
    frontZ: FRONT_ROW_Z,
    xFor,
  };
}

export function findSeatByLabel(layout, label) {
  if (!layout || !label) return null;
  return layout.seats.find((seat) => seat.seat_label === label) ?? null;
}

export function fallbackFocusSeat(layout) {
  if (!layout || layout.seats.length === 0) return null;

  const middleRow = Math.floor(layout.rowCount / 2);
  const rowSeats = layout.seats.filter((seat) => {
    const row = seat.row;
    return layout.rows[middleRow]?.row === row;
  });
  const pool = rowSeats.length > 0 ? rowSeats : layout.seats;

  return pool[Math.floor(pool.length / 2)] ?? layout.seats[0];
}
