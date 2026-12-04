import { Film, Glasses, Monitor, QrCode, ShieldCheck, Wallet } from "lucide-react";
import Container from "../common/Container";

const AUDITORIUMS = [
  {
    format: "IMAX",
    name: "IMAX Laser",
    room: "Audi 1 · 26m screen",
    Icon: Monitor,
    copy: "A floor-to-ceiling laser canvas with 12-channel surround, tuned so every grain of sand lands in the back row.",
    specs: ["26m × 14m screen", "4K laser projection", "12-channel sound"],
  },
  {
    format: "3D",
    name: "3D Dolby Atmos",
    room: "Audi 2 · 64 speakers",
    Icon: Glasses,
    copy: "Active-shutter 3D paired with Dolby Atmos object audio — depth you can hear moving above and behind you.",
    specs: ["RealD active 3D", "Dolby Atmos 64-channel", "Recliner seating"],
  },
  {
    format: "2D",
    name: "Standard 2D",
    room: "Audi 3 & 4 · Everyday",
    Icon: Film,
    copy: "Crisp 4K projection and comfortable sightlines for the films that just need a quiet, big room.",
    specs: ["4K DLP projection", "Wide sightline seating", "Accessible row"],
  },
];

export default function AuditoriumSection() {
  return (
    <section
      id="auditoriums"
      aria-labelledby="auditoriums-title"
      className="bg-canvas-light py-24"
    >
      <Container>
        <div className="max-w-2xl">
          <p className="text-caption-sm tracking-[0.2em] text-mute-light uppercase">
            Auditoriums
          </p>
          <h2
            id="auditoriums-title"
            className="mt-2 font-display text-display-md font-light text-balance text-ink"
          >
            Three Ways to Disappear Into a Story
          </h2>
          <p className="mt-4 text-body-md text-body-light">
            One multiplex, three distinct rooms. Pick the format that matches the
            film — every auditorium is bookable from the same seat map.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {AUDITORIUMS.map(({ format, name, room, Icon, copy, specs }) => (
            <article
              key={name}
              className="flex flex-col rounded-md bg-surface-card p-8"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-canvas-light text-primary">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center rounded-full bg-primary px-2.5 py-1 text-caption-sm text-white">
                  {format}
                </span>
              </div>
              <h3 className="mt-6 font-display text-heading-lg font-light text-ink">{name}</h3>
              <p className="mt-1 font-sans text-caption-sm tracking-[0.12em] tabular-nums text-mute-light uppercase">
                {room}
              </p>
              <p className="mt-3 text-body-sm text-body-light">{copy}</p>
              <ul className="mt-5 flex flex-col gap-2">
                {specs.map((spec) => (
                  <li
                    key={spec}
                    className="flex items-start gap-2 text-caption-md text-ink/70"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                    />
                    {spec}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-10 overflow-hidden rounded-md bg-surface-dark-elevated text-on-dark">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-gold-start via-gold-mid to-gold-end"
          />
          <div className="flex flex-col gap-8 p-8 md:flex-row md:items-center md:justify-between md:p-12">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 text-caption-sm tracking-[0.16em] text-on-dark-mute uppercase">
                <QrCode className="h-4 w-4 text-gold-start" aria-hidden="true" />
                Instant E-Tickets
              </span>
              <h3 className="mt-3 font-display text-heading-xl font-light text-white">
                Scan. Pay. Watch.
              </h3>
              <p className="mt-3 text-body-md text-body-dark">
                Your QR e-ticket is issued the moment checkout clears. Pay with
                eSewa or Khalti and skip the box office entirely.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-hairline-dark px-4 py-2 text-caption-md text-white">
                  <Wallet className="h-4 w-4" aria-hidden="true" />
                  eSewa
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-hairline-dark px-4 py-2 text-caption-md text-white">
                  <Wallet className="h-4 w-4" aria-hidden="true" />
                  Khalti
                </span>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-caption-md text-white">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Verified checkout
              </span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
