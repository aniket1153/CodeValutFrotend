import { useEffect, useMemo, useState } from "react";
import { FiZap } from "react-icons/fi";
import API from "../api/axios";
import ModalCloseButton from "./ModalCloseButton";
import { IDEA_STATUSES, TECH_SUGGESTIONS } from "../utils/helpers";
import { toastError, toastSuccess } from "../utils/toast";

function IdeaModal({ isOpen, onClose, onSaved, idea }) {
  const isEdit = Boolean(idea);
  const [form, setForm] = useState({
    title: "",
    details: "",
    technologies: "",
    status: "spark",
  });
  const [loading, setLoading] = useState(false);
  const [techInput, setTechInput] = useState("");

  const techList = useMemo(
    () =>
      form.technologies
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [form.technologies]
  );

  useEffect(() => {
    if (!isOpen) return;
    if (idea) {
      setForm({
        title: idea.title || "",
        details: idea.details || "",
        technologies: idea.technologies?.join(", ") || "",
        status: idea.status || "spark",
      });
    } else {
      setForm({ title: "", details: "", technologies: "", status: "spark" });
    }
    setTechInput("");
  }, [isOpen, idea]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const addTech = (tech) => {
    const next = new Set(techList.map((t) => t.toLowerCase()));
    if (next.has(tech.toLowerCase())) return;
    const merged = [...techList, tech];
    setForm((p) => ({ ...p, technologies: merged.join(", ") }));
  };

  const removeTech = (tech) => {
    setForm((p) => ({
      ...p,
      technologies: techList.filter((t) => t !== tech).join(", "),
    }));
  };

  const commitTechInput = () => {
    const value = techInput.trim();
    if (!value) return;
    addTech(value);
    setTechInput("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      title: form.title,
      details: form.details,
      status: form.status,
      technologies: techList,
    };
    try {
      const res = isEdit
        ? await API.put(`/ideas/${idea._id}`, payload)
        : await API.post("/ideas", payload);
      toastSuccess(res.data.message || (isEdit ? "Idea updated" : "Idea captured"));
      onSaved?.(res.data.data);
      onClose?.();
    } catch (err) {
      toastError(err, "Failed to save idea");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-root animate-fade-in" onClick={onClose}>
      <div
        className="modal-panel idea-modal animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-header">
          <div>
            <p className="mb-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-300/80">
              <FiZap size={12} /> Idea lab
            </p>
            <h2 className="text-xl font-semibold text-white">
              {isEdit ? "Refine idea" : "Capture a spark"}
            </h2>
          </div>
          <ModalCloseButton onClick={onClose} />
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-4">
          <input
            className="input-field text-lg"
            placeholder="What's the idea?"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            required
            autoFocus
          />

          <textarea
            className="input-field min-h-36 leading-relaxed"
            placeholder="Optional details — problem, users, twist, why it matters..."
            value={form.details}
            onChange={(e) => setForm((p) => ({ ...p, details: e.target.value }))}
          />

          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.16em] text-[var(--color-muted)]">
              Status
            </p>
            <div className="flex flex-wrap gap-2">
              {IDEA_STATUSES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, status: s.id }))}
                  className={`rounded-full border px-3 py-1.5 text-xs transition ${
                    form.status === s.id
                      ? "border-amber-300/50 bg-amber-300/10 text-amber-200"
                      : "border-[var(--color-line)] text-[var(--color-muted)] hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.16em] text-[var(--color-muted)]">
              Technologies
            </p>
            <div className="mb-2 flex flex-wrap gap-2">
              {techList.map((tech) => (
                <button
                  key={tech}
                  type="button"
                  onClick={() => removeTech(tech)}
                  className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 font-mono text-xs text-cyan-200"
                  title="Remove"
                >
                  {tech} ×
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                className="input-field"
                placeholder="Add tech then Enter"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    commitTechInput();
                  }
                }}
              />
              <button
                type="button"
                onClick={commitTechInput}
                className="rounded-xl border border-[var(--color-line)] px-4 text-sm text-[var(--color-muted)] hover:text-white"
              >
                Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TECH_SUGGESTIONS.filter(
                (t) => !techList.some((x) => x.toLowerCase() === t.toLowerCase())
              ).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => addTech(t)}
                  className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-[var(--color-muted)] hover:bg-white/10 hover:text-white"
                >
                  + {t}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--color-line)] px-4 py-2.5 text-sm text-[var(--color-muted)]"
            >
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-idea rounded-xl px-5 py-2.5">
              {loading ? "Saving..." : isEdit ? "Update idea" : "Save spark"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default IdeaModal;
