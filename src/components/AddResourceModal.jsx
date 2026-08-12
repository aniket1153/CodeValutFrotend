import { useEffect, useState } from "react";
import { FiPlus } from "react-icons/fi";
import API from "../api/axios";
import CodeEditor from "./CodeEditor";
import ModalCloseButton from "./ModalCloseButton";
import { LANGUAGES, RESOURCE_TYPES } from "../utils/helpers";
import { toastError, toastSuccess } from "../utils/toast";

const initialState = {
  title: "",
  type: "code",
  language: "javascript",
  code: "",
  note: "",
  youtubeUrl: "",
  fileName: "",
  description: "",
  tags: "",
};

function AddResourceModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setForm(initialState);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post("/resources", {
        ...form,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      toastSuccess(res.data.message || "Resource created successfully");
      onCreated?.(res.data.data);
      onClose?.();
    } catch (err) {
      toastError(err, "Failed to create resource");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-root animate-fade-in" onClick={onClose}>
      <div
        className="modal-panel animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-resource-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="add-resource-title" className="inline-flex items-center gap-2 text-xl font-semibold text-white">
              <FiPlus className="text-[var(--color-accent)]" /> Add resource
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Code, note, YouTube, or file — saved to your vault.
            </p>
          </div>
          <ModalCloseButton onClick={onClose} />
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RESOURCE_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setField("type", t.id)}
                className={`rounded-xl border px-3 py-2.5 text-left transition ${
                  form.type === t.id
                    ? "border-[var(--color-accent)] bg-[rgba(34,211,166,0.1)]"
                    : "border-[var(--color-line)] hover:border-white/20"
                }`}
              >
                <div className="text-sm font-medium text-white">{t.label}</div>
                <div className="text-[11px] text-[var(--color-muted)]">{t.hint}</div>
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              className="input-field"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
              required
              autoFocus
            />
            <input
              className="input-field"
              placeholder="Short description"
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
            />
          </div>

          {(form.type === "code" || form.type === "file") && (
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                className="input-field capitalize"
                value={form.language}
                onChange={(e) => setField("language", e.target.value)}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
              {form.type === "file" ? (
                <input
                  className="input-field font-mono"
                  placeholder="File name e.g. authMiddleware.js"
                  value={form.fileName}
                  onChange={(e) => setField("fileName", e.target.value)}
                  required
                />
              ) : (
                <input
                  className="input-field"
                  placeholder="tags: react, jwt, mongodb"
                  value={form.tags}
                  onChange={(e) => setField("tags", e.target.value)}
                />
              )}
            </div>
          )}

          {form.type === "youtube" && (
            <input
              className="input-field"
              placeholder="https://youtube.com/watch?v=..."
              value={form.youtubeUrl}
              onChange={(e) => setField("youtubeUrl", e.target.value)}
              required
            />
          )}

          {form.type === "note" && (
            <textarea
              className="input-field min-h-44 font-mono text-sm"
              placeholder="Write your note / explanation..."
              value={form.note}
              onChange={(e) => setField("note", e.target.value)}
              required
            />
          )}

          {(form.type === "code" || form.type === "file") && (
            <CodeEditor
              language={form.language}
              value={form.code}
              onChange={(val) => setField("code", val)}
              height="260px"
            />
          )}

          {(form.type === "file" || form.type === "youtube" || form.type === "note") && (
            <input
              className="input-field"
              placeholder="tags: react, jwt, mongodb"
              value={form.tags}
              onChange={(e) => setField("tags", e.target.value)}
            />
          )}

          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--color-line)] px-4 py-2.5 text-sm text-[var(--color-muted)] hover:text-white"
            >
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary rounded-xl px-5 py-2.5">
              {loading ? "Saving..." : "Save resource"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddResourceModal;
