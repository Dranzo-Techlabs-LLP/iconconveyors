import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { telHref, waHref } from "../lib/contact";
import { api } from "./api";
import { Area, Field } from "./ui";

export type Enquiry = {
  id: string;
  created: string;
  status: "new" | "pending" | "completed" | "closed";
  source: "website" | "manual";
  name: string;
  note?: string;
} & Partial<
  Record<"phone" | "company" | "email" | "address" | "product" | "conveyorType" | "material" | "dimensions" | "message" | "page", string>
>;

const STATUS: Record<Enquiry["status"], { label: string; cls: string }> = {
  new: { label: "New", cls: "bg-accent-500 text-brand-950" },
  pending: { label: "Pending", cls: "bg-brand-500 text-white" },
  completed: { label: "Completed", cls: "bg-belt-500 text-white" },
  closed: { label: "Closed", cls: "bg-steel-200 text-brand-900" },
};
const DETAILS: [keyof Enquiry, string][] = [
  ["product", "Product"],
  ["conveyorType", "Type"],
  ["material", "Material"],
  ["dimensions", "Size"],
  ["address", "Location"],
  ["message", "Details"],
];
const EMPTY = { name: "", phone: "", company: "", email: "", product: "", message: "", status: "pending" };
const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function Enquiries() {
  const [rows, setRows] = useState<Enquiry[] | null>(null);
  const [filter, setFilter] = useState<Enquiry["status"] | "all">("all");
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Enquiry[]>("/api/enquiries")
      .then(setRows)
      .catch((e: Error) => setError(e.message));
  }, []);

  const shown = useMemo(() => (rows ?? []).filter((r) => filter === "all" || r.status === filter), [rows, filter]);
  const count = (s: Enquiry["status"] | "all") => (rows ?? []).filter((r) => s === "all" || r.status === s).length;

  async function change(id: string, patch: Partial<Pick<Enquiry, "status" | "note">>) {
    setError("");
    try {
      await api(`/api/enquiries/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
      setRows((list) => list && list.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the change");
    }
  }
  async function remove(r: Enquiry) {
    if (!confirm(`Delete the entry from ${r.name}? This cannot be undone.`)) return;
    setError("");
    try {
      await api(`/api/enquiries/${r.id}`, { method: "DELETE" });
      setRows((list) => list && list.filter((x) => x.id !== r.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete the entry");
    }
  }
  async function add(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const row = await api<Enquiry>("/api/enquiries/manual", { method: "POST", body: JSON.stringify(draft) });
      setRows((list) => [row, ...(list ?? [])]);
      setDraft(EMPTY);
      setAdding(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add the order");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-900 md:text-3xl">Enquiries and orders</h1>
          <p className="mt-1 text-sm text-brand-700/80">Enquiries from the website arrive here. Orders taken by phone can be added by hand.</p>
        </div>
        <button
          onClick={() => setAdding((v) => !v)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-700 px-5 text-sm font-semibold text-white hover:bg-brand-600"
        >
          <Plus className="size-4" /> Add an order
        </button>
      </div>

      {adding && (
        <form onSubmit={add} className="mt-5 grid gap-4 rounded-2xl border border-brand-100 bg-white p-5 sm:grid-cols-2">
          <Field label="Customer name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
          <Field label="Phone" value={draft.phone} onChange={(v) => setDraft({ ...draft, phone: v })} />
          <Field label="Company" value={draft.company} onChange={(v) => setDraft({ ...draft, company: v })} />
          <Field label="Product" value={draft.product} onChange={(v) => setDraft({ ...draft, product: v })} />
          <div className="sm:col-span-2">
            <Area label="Details" value={draft.message} onChange={(v) => setDraft({ ...draft, message: v })} />
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <select
              aria-label="Status"
              value={draft.status}
              onChange={(e) => setDraft({ ...draft, status: e.target.value })}
              className="h-11 rounded-xl border border-brand-100 bg-white px-3 text-sm"
            >
              {Object.entries(STATUS).map(([k, s]) => (
                <option key={k} value={k}>
                  {s.label}
                </option>
              ))}
            </select>
            <button disabled={busy} className="h-11 rounded-full bg-brand-700 px-6 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60">
              {busy ? "Saving…" : "Save order"}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {(["all", "new", "pending", "completed", "closed"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            aria-pressed={filter === s}
            className={`min-h-10 rounded-full border px-4 text-sm font-semibold ${
              filter === s ? "border-brand-900 bg-brand-900 text-white" : "border-brand-100 bg-white text-brand-800"
            }`}
          >
            {s === "all" ? "All" : STATUS[s].label} ({count(s)})
          </button>
        ))}
      </div>

      {error && <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      {!rows && !error && <p className="mt-8 text-brand-700/80">Loading…</p>}
      {rows && !shown.length && (
        <p className="mt-8 rounded-2xl border border-brand-100 bg-white p-6 text-brand-700">
          {rows.length ? "Nothing with this status." : "No enquiries yet. New ones appear here as soon as a visitor sends the form."}
        </p>
      )}

      <div className="mt-5 space-y-4">
        {shown.map((r) => (
          <article key={r.id} className="rounded-2xl border border-brand-100 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-brand-900">
                  {r.name}
                  {r.company && <span className="font-medium text-brand-700"> · {r.company}</span>}
                </h2>
                <p className="text-sm text-brand-700/80">
                  {when.format(new Date(r.created))} · {r.source === "manual" ? "Added by hand" : `Website${r.page ? `, from ${r.page}` : ""}`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label={`Status for ${r.name}`}
                  value={r.status}
                  onChange={(e) => change(r.id, { status: e.target.value as Enquiry["status"] })}
                  className={`h-10 rounded-full px-3 text-sm font-semibold ${STATUS[r.status].cls}`}
                >
                  {Object.entries(STATUS).map(([k, s]) => (
                    <option key={k} value={k} className="bg-white text-brand-900">
                      {s.label}
                    </option>
                  ))}
                </select>
                <button onClick={() => remove(r)} aria-label={`Delete ${r.name}`} className="grid size-10 place-items-center rounded-full text-red-600 hover:bg-red-50">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-brand-600">
              {r.phone && <a href={telHref(r.phone)}>{r.phone}</a>}
              {r.phone && (
                <a href={waHref(r.phone.replace(/\D/g, "").replace(/^0?(\d{10})$/, "91$1"), `Hello ${r.name}, `)} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              )}
              {r.email && (
                <a href={`mailto:${r.email}`} className="break-all">
                  {r.email}
                </a>
              )}
            </div>
            <dl className="mt-3 space-y-1 text-sm text-brand-900">
              {DETAILS.filter(([k]) => r[k]).map(([k, label]) => (
                <div key={k} className="sm:flex sm:gap-3">
                  <dt className="shrink-0 text-brand-700/80 sm:w-20">{label}</dt>
                  <dd className="whitespace-pre-wrap break-words">{r[k]}</dd>
                </div>
              ))}
            </dl>
            <input
              defaultValue={r.note ?? ""}
              aria-label={`Private note for ${r.name}`}
              placeholder="Private note, saved when you click away"
              maxLength={1000}
              onBlur={(e) => {
                const note = e.target.value.trim();
                if (note !== (r.note ?? "")) change(r.id, { note });
              }}
              className="mt-4 w-full rounded-xl border border-brand-100 bg-brand-50/50 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
            />
          </article>
        ))}
      </div>
    </div>
  );
}
