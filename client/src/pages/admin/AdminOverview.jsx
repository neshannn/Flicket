import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, Film, MonitorPlay } from "lucide-react";
import api from "../../services/api";

const CARDS = [
  {
    key: "screens",
    to: "/admin/screens",
    label: "Screens",
    description: "Create auditoriums and preview seat layouts.",
    icon: MonitorPlay,
  },
  {
    key: "movies",
    to: "/admin/movies",
    label: "Movies",
    description: "Add films and manage their release status.",
    icon: Film,
  },
  {
    key: "shows",
    to: "/admin/shows",
    label: "Showtimes",
    description: "Schedule interval-checked showtimes with seat seeding.",
    icon: CalendarClock,
  },
];

export default function AdminOverview() {
  const [counts, setCounts] = useState({ screens: null, movies: null, shows: null });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [screens, movies, shows] = await Promise.all([
          api.get("/screens"),
          api.get("/movies"),
          api.get("/shows"),
        ]);
        if (active) {
          setCounts({
            screens: screens.data.length,
            movies: movies.data.length,
            shows: shows.data.length,
          });
        }
      } catch {
        if (active) setCounts({ screens: 0, movies: 0, shows: 0 });
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <p className="text-caption-sm tracking-[0.2em] text-mute-light uppercase">
        Admin Console
      </p>
      <h1 className="mt-2 font-display text-display-md font-light text-balance text-ink">Overview</h1>
      <p className="mt-3 max-w-xl text-body-sm text-body-light">
        Manage your auditoriums, catalogue and schedule. Every showtime seeds its
        full seat map automatically.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {CARDS.map(({ key, to, label, description, icon: Icon }) => (
          <Link
            key={key}
            to={to}
            className="group flex flex-col rounded-md bg-surface-card p-6 transition-colors duration-150 hover:bg-surface-soft focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-canvas-light text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="mt-5 font-sans text-heading-xl tabular-nums text-ink">
              {counts[key] ?? "—"}
            </span>
            <span className="mt-1 font-display text-heading-lg font-light text-ink">{label}</span>
            <span className="mt-2 text-caption-md text-body-light">{description}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
