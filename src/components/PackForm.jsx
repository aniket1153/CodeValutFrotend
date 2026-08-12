import { useMemo, useState } from "react";
import API from "../api/axios";
import { toastError, toastSuccess } from "../utils/toast";

function PackForm({ resources = [], onCreated, initial, onUpdated, onCancel }) {
  const isEdit = Boolean(initial);
  const [form, setForm] = useState({
    title: initial?.title || "",
    description: initial?.description || "",
    tags: initial?.tags?.join(", ") || "",
    resources: initial?.resources?.map((r) => r._id || r) || [],
  });
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return resources.filter((r) =>
      `${r.title} ${r.type} ${r.fileName || ""} ${r.tags?.join(" ")}`
        .toLowerCase()
        .includes(q)
    );
  }, [resources, query]);

  const toggleResource = (id) => {
    setForm((prev) => ({
      ...prev,
      resources: prev.resources.includes(id)
        ? prev.resources.filter((x) => x !== id)
        : [...prev.resources, id],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      title: form.title,
      description: form.description,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      resources: form.resources,
    };

    try {
      if (isEdit) {
        const res = await API.put(`/packs/${initial._id}`, payload);
        toastSuccess(res.data.message || "Pack updated successfully");
        onUpdated?.(res.data.data);
      } else {
        const res = await API.post("/packs", payload);
        toastSuccess(res.data.message || "Pack created successfully");
        setForm({ title: "", description: "", tags: "", resources: [] });
        onCreated?.(res.data.data);
      }
    } catch (err) {
      toastError(err, "Failed to save pack");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel animate-fade-up rounded-2xl p-5">
      <h2 className="text-xl font-semibold text-white">
        {isEdit ? "Edit pack" : "Create context pack"}
      </h2>
      <p className="mt-1 mb-4 text-sm text-[var(--color-muted)]">
        Bundle code + notes + videos + files for one problem.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          className="input-field"
          placeholder="Pack title e.g. JWT Auth Fix"
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          required
        />
        <textarea
          className="input-field min-h-24"
          placeholder="What problem does this pack solve?"
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
        />
        <input
          className="input-field"
          placeholder="tags: auth, jwt, express"
          value={form.tags}
          onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
        />

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm text-[var(--color-muted)]">
              Attach resources ({form.resources.length})
            </p>
            <input
              className="input-field max-w-[180px] py-1.5 text-sm"
              placeholder="Filter..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="max-h-56 space-y-1 overflow-auto rounded-xl border border-[var(--color-line)] p-2 scrollbar-thin">
            {filtered.length === 0 ? (
              <p className="p-3 text-sm text-[var(--color-muted)]">No resources yet. Create some first.</p>
            ) : (
              filtered.map((r) => {
                const selected = form.resources.includes(r._id);
                return (
                  <button
                    key={r._id}
                    type="button"
                    onClick={() => toggleResource(r._id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                      selected
                        ? "bg-[rgba(34,211,166,0.12)] text-[var(--color-accent)]"
                        : "hover:bg-white/5 text-[var(--color-muted)]"
                    }`}
                  >
                    <span className="truncate">
                      <span className="mr-2 font-mono text-[10px] uppercase opacity-70">{r.type}</span>
                      {r.title}
                    </span>
                    <span className="font-mono text-xs">{selected ? "✓" : "+"}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="flex gap-2">
          {isEdit && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-[var(--color-line)] px-4 py-3 text-sm text-[var(--color-muted)]"
            >
              Cancel
            </button>
          )}
          <button type="submit" disabled={loading} className="btn-primary flex-1 rounded-xl py-3">
            {loading ? "Saving..." : isEdit ? "Update pack" : "Create pack"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default PackForm;
