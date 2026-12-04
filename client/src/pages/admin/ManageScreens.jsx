import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import api from "../../services/api";
import ScreenLayoutPreview from "../../components/admin/ScreenLayoutPreview";
import {
  cardClass,
  dangerButton,
  errorBanner,
  inputClass,
  labelClass,
  primaryButton,
  successBanner,
} from "../../components/admin/adminStyles";

const FORMATS = ["2D", "3D", "IMAX"];
const EMPTY_FORM = { name: "", format: "2D", total_rows: 8, seats_per_row: 12 };

export default function ManageScreens() {
  const [screens, setScreens] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    api
      .get("/screens")
      .then((res) => {
        if (active) setScreens(res.data);
      })
      .catch(() => {
        if (active) setError("Unable to load screens. Is the server running?");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const res = await api.post("/screens", {
        name: form.name.trim(),
        format: form.format,
        total_rows: Number(form.total_rows),
        seats_per_row: Number(form.seats_per_row),
      });

      setScreens((current) => [...current, res.data]);
      setSuccess(`Auditorium “${res.data.name}” created.`);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create the auditorium.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (screen) => {
    if (!window.confirm(`Delete ${screen.name}? Its showtimes will be removed too.`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`/screens/${screen.id}`);
      setScreens((current) => current.filter((item) => item.id !== screen.id));
      setSuccess(`Auditorium “${screen.name}” deleted.`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete the auditorium.");
    }
  };

  return (
    <div>
      <p className="text-caption-sm tracking-[0.2em] text-mute-light uppercase">
        Auditoriums
      </p>
      <h1 className="mt-2 font-display text-display-md font-light text-balance text-ink">Manage Screens</h1>
      <p className="mt-3 max-w-xl text-body-sm text-body-light">
        Add auditoriums and preview the seat grid. Each row maps to a letter and
        each seat to a number when showtimes seed their seats.
      </p>

      {error ? (
        <p role="alert" className={`mt-6 ${errorBanner}`}>
          {error}
        </p>
      ) : null}
      {success ? (
        <p role="status" className={`mt-6 ${successBanner}`}>
          {success}
        </p>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className={cardClass}>
          <h2 className="font-display text-heading-lg font-light text-ink">Add Auditorium</h2>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="screen-name" className={labelClass}>
                Name
              </label>
              <input
                id="screen-name"
                type="text"
                required
                value={form.name}
                onChange={updateField("name")}
                placeholder="Audi 1 · IMAX Laser"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="screen-format" className={labelClass}>
                  Format
                </label>
                <select
                  id="screen-format"
                  value={form.format}
                  onChange={updateField("format")}
                  className={inputClass}
                >
                  {FORMATS.map((format) => (
                    <option key={format} value={format}>
                      {format}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="screen-rows" className={labelClass}>
                  Rows
                </label>
                <input
                  id="screen-rows"
                  type="number"
                  min={1}
                  max={26}
                  required
                  value={form.total_rows}
                  onChange={updateField("total_rows")}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="screen-seats" className={labelClass}>
                  Seats / Row
                </label>
                <input
                  id="screen-seats"
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={form.seats_per_row}
                  onChange={updateField("seats_per_row")}
                  className={inputClass}
                />
              </div>
            </div>

            <button type="submit" disabled={saving} className={`${primaryButton} w-full`}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {saving ? "Creating…" : "Create Auditorium"}
            </button>
          </form>
        </section>

        <section className={cardClass}>
          <h2 className="font-display text-heading-lg font-light text-ink">Live Layout Preview</h2>
          <div className="mt-5">
            <ScreenLayoutPreview
              totalRows={form.total_rows}
              seatsPerRow={form.seats_per_row}
              format={form.format}
            />
          </div>
        </section>
      </div>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-heading-lg font-light text-ink">Auditoriums</h2>
          <span className="font-sans text-caption-md tabular-nums text-mute-light">
            {screens.length} total
          </span>
        </div>

        {loading ? (
          <p className="mt-4 text-caption-md text-mute-light">Loading screens…</p>
        ) : screens.length === 0 ? (
          <p className="mt-4 rounded-md border border-hairline-light bg-surface-card p-6 text-caption-md text-body-light">
            No auditoriums yet. Add your first one above.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {screens.map((screen) => (
              <article key={screen.id} className="flex flex-col rounded-md bg-surface-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-sans text-heading-md text-ink">{screen.name}</h3>
                  <span className="inline-flex shrink-0 items-center rounded-full bg-primary px-2.5 py-1 text-caption-sm text-white">
                    {screen.format}
                  </span>
                </div>
                <p className="mt-3 font-sans text-caption-md tabular-nums text-body-light">
                  {screen.total_rows} rows × {screen.seats_per_row} seats
                </p>
                <p className="font-sans text-caption-md tabular-nums text-mute-light">
                  {screen.total_rows * screen.seats_per_row} seats total
                </p>
                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDelete(screen)}
                    className={dangerButton}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
