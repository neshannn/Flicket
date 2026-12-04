import { ArrowRight } from "lucide-react";
import Container from "./Container";

export default function BlueCtaBand() {
  return (
    <section
      aria-labelledby="cta-title"
      className="bg-primary text-white"
    >
      <Container className="flex flex-col items-start justify-between gap-8 py-24 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <p className="text-caption-sm tracking-[0.24em] text-white/70 uppercase">
            One Multiplex. Every Format.
          </p>
          <h2
            id="cta-title"
            className="mt-3 font-display text-display-md font-light text-balance text-white"
          >
            Reserve Your Seat in Seconds
          </h2>
          <p className="mt-4 max-w-xl text-body-md text-white/80">
            Pick a showtime, see live seat status before you commit, and pay with
            eSewa or Khalti. Your QR e-ticket is ready the moment you confirm.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href="#movies"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-button-lg text-primary transition-colors duration-150 hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none"
          >
            Book Now
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href="#auditoriums"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-button-lg text-white transition-colors duration-150 hover:bg-ink-deep focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none"
          >
            Explore Auditoriums
          </a>
        </div>
      </Container>
    </section>
  );
}
