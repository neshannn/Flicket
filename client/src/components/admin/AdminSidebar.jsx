import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarClock,
  Film,
  LayoutDashboard,
  LogOut,
  MonitorPlay,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/screens", label: "Screens", icon: MonitorPlay },
  { to: "/admin/movies", label: "Movies", icon: Film },
  { to: "/admin/shows", label: "Showtimes", icon: CalendarClock },
];

export default function AdminSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside className="flex w-full flex-col bg-canvas-dark text-on-dark lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0">
      <div className="flex items-center gap-3 border-b border-hairline-dark px-6 py-5">
        <img src="/favicon.svg" alt="" width={32} height={32} className="h-8 w-8" />
        <div className="min-w-0">
          <p className="text-body-sm font-semibold text-white">Flicket</p>
          <p className="text-caption-sm tracking-[0.14em] text-mute-dark uppercase">
            Admin Console
          </p>
        </div>
      </div>

      <nav aria-label="Admin" className="flex flex-col gap-1 px-3 py-4">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-full px-4 py-2.5 text-caption-md font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none ${
                isActive
                  ? "bg-primary text-white"
                  : "text-on-dark-mute hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-hairline-dark px-4 py-4">
        <div className="rounded-md bg-surface-dark-card px-4 py-3">
          <p className="truncate text-caption-md font-medium text-white">
            {user?.full_name || "Administrator"}
          </p>
          <p className="truncate text-caption-sm text-mute-dark">{user?.email}</p>
        </div>

        <Link
          to="/"
          className="mt-3 flex items-center gap-2 rounded-full px-2 py-2 text-caption-md text-on-dark-mute transition-colors duration-150 hover:text-white focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:outline-none"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to site
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-1 flex w-full items-center gap-2 rounded-full px-2 py-2 text-caption-md text-on-dark-mute transition-colors duration-150 hover:text-white focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:outline-none"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
