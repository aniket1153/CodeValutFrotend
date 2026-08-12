import { useEffect, useState } from "react";
import { FiEdit3 } from "react-icons/fi";
import API from "../api/axios";
import CodeEditor from "./CodeEditor";
import ModalCloseButton from "./ModalCloseButton";
import { LANGUAGES, RESOURCE_TYPES } from "../utils/helpers";
import { toastError, toastSuccess } from "../utils/toast";

function EditResourceModal({ isOpen, resource, onClose, onUpdated }) {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !resource) return;
    setForm({
      title: resource.title || "",
      type: resource.type || "code",
      language: resource.language || "javascript",
      code: resource.code || "",
      note: resource.note || "",
      youtubeUrl: resource.youtubeUrl || "",
      fileName: resource.fileName || "",
      description: resource.description || "",
      tags: resource.tags?.join(", ") || "",
    });
  }, [isOpen, resource]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !form) return null;

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.put(`/resources/${resource._id}`, {
        ...form,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      toastSuccess(res.data.message || "Resource updated successfully");
      onUpdated?.(res.data.data);
      onClose();
    } catch (err) {
      toastError(err, "Update failed");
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
      >
        <div className="modal-header">
          <h2 className="inline-flex items-center gap-2 text-xl font-semibold text-white">
            <FiEdit3 className="text-[var(--color-accent-2)]" /> Edit resource
          </h2>
          <ModalCloseButton onClick={onClose} />
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RESOURCE_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setField("type", t.id)}
                className={`rounded-lg border px-2 py-2 text-sm ${
                  form.type === t.id
                    ? "border-[var(--color-accent)] text-[var(--color-accent)]"
                    : "border-[var(--color-line)] text-[var(--color-muted)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <input
            className="input-field"
            value={form.title}
            onChange={(e) => setField("title", e.target.value)}
            required
          />
          <input
            className="input-field"
            value={form.description}
            onChange={(e) => setField("description", e.target.value)}
            placeholder="Description"
          />

          {(form.type === "code" || form.type === "file") && (
            <select
              className="input-field"
              value={form.language}
              onChange={(e) => setField("language", e.target.value)}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          )}

          {form.type === "file" && (
            <input
              className="input-field font-mono"
              value={form.fileName}
              onChange={(e) => setField("fileName", e.target.value)}
              placeholder="file name"
            />
          )}

          {form.type === "youtube" && (
            <input
              className="input-field"
              value={form.youtubeUrl}
              onChange={(e) => setField("youtubeUrl", e.target.value)}
            />
          )}

          {form.type === "note" && (
            <textarea
              className="input-field min-h-40 font-mono text-sm"
              value={form.note}
              onChange={(e) => setField("note", e.target.value)}
            />
          )}

          {(form.type === "code" || form.type === "file") && (
            <CodeEditor
              language={form.language}
              value={form.code}
              onChange={(v) => setField("code", v)}
              height="260px"
            />
          )}

          <input
            className="input-field"
            value={form.tags}
            onChange={(e) => setField("tags", e.target.value)}
            placeholder="tags"
          />

          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--color-line)] px-4 py-2.5 text-sm text-[var(--color-muted)]"
            >
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary rounded-xl px-5 py-2.5">
              {loading ? "Saving..." : "Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditResourceModal;
