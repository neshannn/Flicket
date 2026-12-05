import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Menu, X } from "lucide-react";
import Container from "./Container";
import { useAuth } from "../../context/AuthContext";

const NAV_LINKS = [
  { label: "Movies", href: "#movies" },
  { label: "Showtimes", href: "#showtimes" },
  { label: "Auditoriums", href: "#auditoriums" },
];

const linkFocus =
  "focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none rounded-full";

const navLinkBase =
  "font-display text-caption-md font-medium tracking-[0.02em] text-ink transition-colors duration-150 hover:text-ink-deep";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!profileOpen) return undefined;

    const handlePointerDown = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMenuOpen(false);
    navigate("/");
  };

  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "Account";
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-50 border-b border-ash-light bg-canvas-light text-ink">
      <Container className="flex h-12 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-7">
          <a
            href="#top"
            aria-label="Flicket home"
            translate="no"
            className={`flex shrink-0 items-center ${linkFocus}`}
          >
            <img
              src="/favicon.svg"
              alt="Flicket"
              width={36}
              height={36}
              className="h-9 w-9"
            />
          </a>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`${navLinkBase} ${linkFocus}`}
              >
                {link.label}
              </a>
            ))}
            <Link to="/my-bookings" className={`${navLinkBase} ${linkFocus}`}>
              My Bookings
            </Link>
          </nav>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              {isAdmin ? (
                <Link
                  to="/admin"
                  className={`inline-flex h-8 items-center rounded-full px-3 font-display text-caption-md font-medium text-ink transition-colors duration-150 hover:text-ink-deep ${linkFocus}`}
                >
                  Admin
                </Link>
              ) : null}
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  className={`inline-flex h-8 items-center gap-2 rounded-full border border-ash-light pl-1 pr-3 font-display text-caption-md font-medium text-ink transition-colors duration-150 hover:border-ink ${linkFocus}`}
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
                    {initial}
                  </span>
                  <span className="max-w-[9rem] truncate">{firstName}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-mute-light transition-transform duration-150 ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {profileOpen ? (
                  <div
                    role="menu"
                    aria-label="Account menu"
                    className="absolute right-0 top-full z-50 mt-2 w-60 rounded-md border border-hairline-light bg-canvas-light p-2"
                  >
                    <div className="px-3 pb-3 pt-2">
                      <p className="truncate text-caption-md font-semibold text-ink">
                        {user.full_name}
                      </p>
                      <p className="truncate text-caption-sm text-mute-light">
                        {user.email}
                      </p>
                    </div>
                    <div className="border-t border-hairline-light pt-2">
                      <Link
                        role="menuitem"
                        to="/my-bookings"
                        onClick={() => setProfileOpen(false)}
                        className="flex h-9 items-center rounded-md px-3 font-display text-caption-md font-medium text-ink transition-colors duration-150 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                      >
                        My Bookings
                      </Link>
                      {isAdmin ? (
                        <Link
                          role="menuitem"
                          to="/admin"
                          onClick={() => setProfileOpen(false)}
                          className="flex h-9 items-center rounded-md px-3 font-display text-caption-md font-medium text-ink transition-colors duration-150 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                        >
                          Admin Dashboard
                        </Link>
                      ) : null}
                      <button
                        role="menuitem"
                        type="button"
                        onClick={handleLogout}
                        className="flex h-9 w-full items-center gap-2 rounded-md px-3 text-left font-display text-caption-md font-medium text-ink transition-colors duration-150 hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        Sign out
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`inline-flex h-8 items-center rounded-full px-3 font-display text-caption-md font-medium text-ink transition-colors duration-150 hover:text-ink-deep ${linkFocus}`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex h-8 items-center rounded-full bg-ink px-4 font-display text-button-md text-white transition-colors duration-150 hover:bg-ink-deep focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-ink/5 lg:hidden ${linkFocus}`}
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </Container>

      {menuOpen ? (
        <div
          id="mobile-nav"
          className="border-t border-hairline-dark bg-canvas-dark lg:hidden"
        >
          <Container className="flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`py-2 font-display text-caption-md font-medium text-white/80 hover:text-white ${linkFocus}`}
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/my-bookings"
              onClick={() => setMenuOpen(false)}
              className={`py-2 text-left text-caption-md font-medium text-white/80 hover:text-white ${linkFocus}`}
            >
              My Bookings
            </Link>
            {user ? (
              <div className="mt-3 rounded-md border border-hairline-dark p-3">
                <p className="truncate text-caption-md font-semibold text-white">
                  {user.full_name}
                </p>
                <p className="truncate text-caption-sm text-white/60">
                  {user.email}
                </p>
                <div className="mt-2 flex flex-col">
                  <Link
                    to="/my-bookings"
                    onClick={() => setMenuOpen(false)}
                    className="py-2 font-display text-caption-md font-medium text-white/80 hover:text-white"
                  >
                    My Bookings
                  </Link>
                  {isAdmin ? (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="py-2 font-display text-caption-md font-medium text-white/80 hover:text-white"
                    >
                      Admin Dashboard
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 py-2 text-left text-caption-md font-medium text-white/80 hover:text-white"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className={`inline-flex h-9 flex-1 items-center justify-center rounded-full border border-hairline-dark font-display text-button-md text-white hover:bg-white/10 ${linkFocus}`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className={`inline-flex h-9 flex-1 items-center justify-center rounded-full bg-ink font-display text-button-md text-white hover:bg-ink-deep focus-visible:ring-2 focus-visible:ring-link-dark focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-dark focus-visible:outline-none`}
                >
                  Register
                </Link>
              </div>
            )}
          </Container>
        </div>
      ) : null}
    </header>
  );
}
