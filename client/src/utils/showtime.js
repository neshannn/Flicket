const pad = (value) => String(value).padStart(2, "0");

export function calculateEndTime(startTime, durationMinutes, bufferMinutes = 20) {
  if (!startTime) return "";

  const [hours = 0, minutes = 0] = String(startTime)
    .split(":")
    .map((part) => Number(part) || 0);

  const total =
    hours * 60 + minutes + Number(durationMinutes || 0) + Number(bufferMinutes || 0);

  const endHours = Math.floor(total / 60) % 24;
  const endMinutes = ((total % 60) + 60) % 60;

  return `${pad(endHours)}:${pad(endMinutes)}`;
}

export function formatTimeLabel(value) {
  if (!value) return "";

  const [hours = 0, minutes = 0] = String(value)
    .split(":")
    .map((part) => Number(part) || 0);

  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${pad(minutes)} ${period}`;
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

export function formatDateLabel(iso) {
  if (!iso) return "";
  return DATE_FORMAT.format(new Date(`${iso}T00:00:00`));
}

const DATE_TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatDateTimeLabel(value) {
  if (!value) return "";

  const date = new Date(String(value).replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return String(value);

  return DATE_TIME_FORMAT.format(date);
}

const NPR_FORMAT = new Intl.NumberFormat("en-NP", {
  style: "currency",
  currency: "NPR",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

export function formatPrice(value) {
  return NPR_FORMAT.format(Number(value) || 0);
}

export function todayIso() {
  const date = new Date();
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
