// Central mock catalogue for Flicket.
// Shape mirrors the future MySQL schema so this file can be swapped for
// API responses without touching the presentation layer.

const WEEKDAY_FORMAT = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const MONTH_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short" });
const FULL_DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

const NPR_FORMAT = new Intl.NumberFormat("en-NP", {
  style: "currency",
  currency: "NPR",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

function toLocalIso(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Seven rolling programming days, generated from the local clock so the strip
// always begins on "Today".
export const showDates = Array.from({ length: 7 }, (_, offset) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offset);

  return {
    iso: toLocalIso(date),
    weekday: WEEKDAY_FORMAT.format(date),
    month: MONTH_FORMAT.format(date),
    day: date.getDate(),
    full: FULL_DATE_FORMAT.format(date),
    isToday: offset === 0,
  };
});

export const FORMAT_OPTIONS = ["All", "2D", "3D", "IMAX"];
export const GENRE_OPTIONS = [
  "All",
  "Sci-Fi",
  "Action",
  "Drama",
  "Thriller",
  "Romance",
  "Adventure",
];
export const LANGUAGE_OPTIONS = ["All", "English", "Nepali", "Hindi"];

export const SCREEN_BY_FORMAT = {
  IMAX: "Audi 1 · IMAX Laser",
  "3D": "Audi 2 · 3D Dolby Atmos",
  "2D": "Audi 3 · Standard 2D",
};

const PRICE_BY_FORMAT = {
  IMAX: 650,
  "3D": 520,
  "2D": 400,
};

const OCCUPANCY_CYCLE = ["available", "filling", "available", "sold_out"];

const baseMovies = [
  {
    id: "dune-part-three",
    title: "Dune: Part Three",
    tagline: "The desert remembers every name.",
    description:
      "Paul Atreides returns to a fractured Arrakis where prophecy, politics and the last of the great sandworms decide the fate of the known universe.",
    genre: "Sci-Fi",
    language: "English",
    durationMinutes: 166,
    formats: ["IMAX", "3D", "2D"],
    rating: "PG-13",
    status: "now_showing",
    spotlight: true,
    rank: 1,
    releaseDate: "2026-11-20",
    seed: "dune-three",
    trailerUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  },
  {
    id: "neon-horizon",
    title: "Neon Horizon",
    tagline: "Every city has a frequency.",
    description:
      "A courier running contraband memories across a flooded megacity uncovers a signal that can rewrite the skyline — and everyone living under it.",
    genre: "Sci-Fi",
    language: "English",
    durationMinutes: 132,
    formats: ["3D", "2D"],
    rating: "PG-13",
    status: "now_showing",
    spotlight: false,
    rank: 2,
    releaseDate: "2026-11-27",
    seed: "neon-horizon",
    trailerUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  },
  {
    id: "the-last-monsoon",
    title: "The Last Monsoon",
    tagline: "Some seasons never really end.",
    description:
      "Three generations of a Kathmandu family gather for one final harvest as the rain, and the city they built around it, begins to change forever.",
    genre: "Drama",
    language: "Nepali",
    durationMinutes: 118,
    formats: ["2D"],
    rating: "U/A",
    status: "now_showing",
    spotlight: false,
    rank: 3,
    releaseDate: "2026-11-14",
    seed: "last-monsoon",
    trailerUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  },
  {
    id: "ember-sky",
    title: "Ember Sky",
    tagline: "The last flight out is the one you build.",
    description:
      "A grounded test pilot and a rogue engineer race a collapsing regime to launch a machine that could carry a city above the smoke.",
    genre: "Action",
    language: "Hindi",
    durationMinutes: 148,
    formats: ["IMAX", "2D"],
    rating: "PG-13",
    status: "now_showing",
    spotlight: false,
    rank: 4,
    releaseDate: "2026-11-22",
    seed: "ember-sky",
    trailerUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  },
  {
    id: "silent-cartography",
    title: "Silent Cartography",
    tagline: "Draw the road you are afraid to take.",
    description:
      "A mapmaker tracing a vanished highway through the mid-hills discovers that the villages missing from every chart share one terrible secret.",
    genre: "Thriller",
    language: "Nepali",
    durationMinutes: 110,
    formats: ["2D", "3D"],
    rating: "A",
    status: "now_showing",
    spotlight: false,
    rank: 5,
    releaseDate: "2026-11-18",
    seed: "silent-cartography",
    trailerUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
  },
  {
    id: "paper-moons",
    title: "Paper Moons",
    tagline: "A love story folded into letters.",
    description:
      "Two strangers keep meeting at the same midnight post office, leaving letters they never intend to send — until one of them does.",
    genre: "Romance",
    language: "English",
    durationMinutes: 104,
    formats: ["2D"],
    rating: "U/A",
    status: "coming_soon",
    spotlight: false,
    rank: 6,
    releaseDate: "2026-12-12",
    seed: "paper-moons",
    trailerUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  },
  {
    id: "quantum-reef",
    title: "Quantum Reef",
    tagline: "Go deeper than the physics allows.",
    description:
      "A marine biologist discovers a coral formation that reacts to observation, pulling her crew into a trench where time runs in circles.",
    genre: "Adventure",
    language: "English",
    durationMinutes: 121,
    formats: ["3D", "IMAX"],
    rating: "PG",
    status: "coming_soon",
    spotlight: false,
    rank: 7,
    releaseDate: "2026-12-19",
    seed: "quantum-reef",
    trailerUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
  },
  {
    id: "starforge",
    title: "Starforge",
    tagline: "Build a sun. Lose a world.",
    description:
      "An orbital smith races to reignite a dying star while the people below decide whether being saved is worth the price of being ruled.",
    genre: "Sci-Fi",
    language: "Hindi",
    durationMinutes: 140,
    formats: ["IMAX", "3D"],
    rating: "PG-13",
    status: "coming_soon",
    spotlight: false,
    rank: 8,
    releaseDate: "2026-12-25",
    seed: "starforge",
    trailerUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  },
];

const SHOW_TIMES = ["10:30 AM", "1:15 PM", "4:00 PM", "6:45 PM", "9:30 PM"];

function buildShowtimes(movie, dateIndex) {
  if (movie.status !== "now_showing") return [];

  return SHOW_TIMES.map((time, timeIndex) => {
    const format = movie.formats[(dateIndex + timeIndex) % movie.formats.length];
    const seed = (dateIndex * 3 + timeIndex * 2 + movie.rank) % OCCUPANCY_CYCLE.length;
    const occupancy = OCCUPANCY_CYCLE[seed];
    const date = showDates[dateIndex];

    return {
      id: `${movie.id}-${date.iso}-${timeIndex}`,
      date: date.iso,
      dateLabel: date.full,
      time,
      format,
      screen: SCREEN_BY_FORMAT[format],
      price: PRICE_BY_FORMAT[format],
      occupancy,
    };
  });
}

export const movies = baseMovies.map((movie) => ({
  ...movie,
  posterUrl: `https://picsum.photos/seed/${movie.seed}-poster/800/1000`,
  backdropUrl: `https://picsum.photos/seed/${movie.seed}-still/1600/900`,
  showtimes: showDates.flatMap((_, dateIndex) => buildShowtimes(movie, dateIndex)),
}));

export const spotlightMovie =
  movies.find((movie) => movie.spotlight) ?? movies[0];

export const trendingMovies = [...movies]
  .filter((movie) => movie.status === "now_showing")
  .sort((a, b) => a.rank - b.rank)
  .slice(0, 8);

export function getShowtimesFor(movie, dateIso, format = "All") {
  return movie.showtimes.filter(
    (showtime) =>
      showtime.date === dateIso &&
      (format === "All" || showtime.format === format),
  );
}

export function getFirstBookableShowtime(movie, dateIso, format = "All") {
  return getShowtimesFor(movie, dateIso, format).find(
    (showtime) => showtime.occupancy !== "sold_out",
  );
}

export function formatPrice(value) {
  return NPR_FORMAT.format(value);
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (hours === 0) return `${remainder}m`;
  return remainder === 0 ? `${hours}h` : `${hours}h ${remainder}m`;
}
