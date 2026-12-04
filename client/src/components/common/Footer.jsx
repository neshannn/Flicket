import {
  AtSign,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import Container from "./Container";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Now Showing", href: "#movies" },
      { label: "Coming Soon", href: "#movies" },
      { label: "Showtimes", href: "#showtimes" },
      { label: "Auditoriums", href: "#auditoriums" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "#top" },
      { label: "Contact Us", href: "#top" },
      { label: "Refund Policy", href: "#top" },
      { label: "Accessibility", href: "#top" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", href: "#top" },
      { label: "Register", href: "#top" },
      { label: "My Bookings", href: "#top" },
      { label: "Gift Cards", href: "#top" },
    ],
  },
];

const SOCIALS = [
  { label: "Flicket on Instagram", Icon: AtSign },
  { label: "Flicket on WhatsApp", Icon: MessageCircle },
  { label: "Flicket on Telegram", Icon: Send },
  { label: "Flicket website", Icon: Globe },
];

const footerLink =
  "rounded-sm text-caption-md text-white/75 transition-colors duration-150 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer id="footer" className="bg-primary text-white">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <a
              href="#top"
              aria-label="Flicket home"
              translate="no"
              className="inline-flex items-center gap-2 rounded-sm text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-primary">
                <span className="text-[15px] font-bold">F</span>
              </span>
              <span className="text-[19px] font-semibold tracking-[0.18em]">
                FLICKET
              </span>
            </a>
            <p className="mt-4 text-caption-md text-white/75">
              One multiplex, every format. IMAX Laser, 3D Dolby Atmos and
              Standard 2D under a single roof — with instant QR e-tickets and
              eSewa or Khalti checkout.
            </p>

            <div className="mt-6 flex items-center gap-2">
              {SOCIALS.map(({ label, Icon }) => (
                <a
                  key={label}
                  href="#top"
                  aria-label={label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-150 hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="font-sans text-caption-sm font-semibold tracking-[0.14em] text-white uppercase">
                {column.title}
              </h2>
              <ul className="mt-4 flex flex-col gap-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className={footerLink}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 grid gap-6 border-t border-white/20 pt-6 md:grid-cols-2">
          <ul className="flex flex-col gap-3 text-caption-md text-white/75">
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              Durbar Marg, Kathmandu
            </li>
            <li className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              Daily · 9:00 AM – 1:00 AM
            </li>
          </ul>
          <ul className="flex flex-col gap-3 text-caption-md text-white/75 md:items-end">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <a href="tel:+97714000700" className={footerLink}>
                +977 1 4000 700
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <a href="mailto:hello@flicket.com" className={footerLink}>
                hello@flicket.com
              </a>
            </li>
          </ul>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-white/20 pt-6 text-caption-sm text-white/70 md:flex-row md:items-center md:justify-between">
          <p>© {CURRENT_YEAR} Flicket. Single multiplex · Kathmandu.</p>
          <ul className="flex flex-wrap items-center gap-5">
            <li>
              <a href="#top" className={footerLink}>
                Privacy
              </a>
            </li>
            <li>
              <a href="#top" className={footerLink}>
                Terms
              </a>
            </li>
            <li>
              <a href="#top" className={footerLink}>
                Cookies
              </a>
            </li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}
