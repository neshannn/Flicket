const CLEANING_BUFFER_MINUTES = 20;

const pad = (value) => String(value).padStart(2, '0');

/**
 * Adds the movie duration plus the cleaning buffer to a start time.
 * Times are HH:MM:SS strings; a value that crosses midnight wraps to 00:00:00.
 */
export function calculateEndTime(startTime, durationMinutes, bufferMinutes = CLEANING_BUFFER_MINUTES) {
  if (!startTime) return null;

  const [hours = 0, minutes = 0, seconds = 0] = String(startTime)
    .split(':')
    .map((part) => Number(part) || 0);

  const totalMinutes = hours * 60 + minutes + Number(durationMinutes || 0) + Number(bufferMinutes || 0);
  const endHours = Math.floor(totalMinutes / 60) % 24;
  const endMinutes = ((totalMinutes % 60) + 60) % 60;

  return `${pad(endHours)}:${pad(endMinutes)}:${pad(seconds)}`;
}

/**
 * Interval Scheduling overlap detection.
 * Returns the first existing show that collides with [newStart, newEnd), or null.
 */
export function hasShowConflict(existingShows, newStart, newEnd) {
  if (!Array.isArray(existingShows)) return null;

  for (const show of existingShows) {
    const existingStart = String(show.start_time);
    const existingEnd = String(show.end_time);

    if (newStart < existingEnd && newEnd > existingStart) {
      return show;
    }
  }

  return null;
}

export { CLEANING_BUFFER_MINUTES };
