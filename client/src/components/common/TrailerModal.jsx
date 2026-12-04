import { formatDuration } from "../../data/mockMovies";
import Modal from "./Modal";

export default function TrailerModal({ movie, onClose }) {
  return (
    <Modal
      open={Boolean(movie)}
      onClose={onClose}
      labelledBy="trailer-title"
      panelClassName="max-w-4xl"
    >
      {movie ? (
        <div>
          <div className="aspect-video w-full bg-black">
            <video
              key={movie.id}
              controls
              playsInline
              preload="metadata"
              poster={movie.backdropUrl}
              className="h-full w-full"
            >
              <source src={movie.trailerUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              {movie.formats.map((format) => (
                <span
                  key={format}
                  className="inline-flex items-center rounded-full bg-primary px-2.5 py-1 text-caption-sm text-white"
                >
                  {format}
                </span>
              ))}
            </div>

            <h2
              id="trailer-title"
              className="mt-3 font-display text-heading-xl font-light text-on-dark"
            >
              {movie.title}
            </h2>
            <p className="mt-1 text-caption-md text-on-dark-mute">
              {movie.genre} · {movie.language} ·{" "}
              {formatDuration(movie.durationMinutes)} · {movie.rating}
            </p>
            <p className="mt-4 max-w-2xl text-body-sm text-body-dark">
              {movie.description}
            </p>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
