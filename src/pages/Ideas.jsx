import { useEffect, useMemo, useState } from "react";
import AOS from "aos";
import { FiPlus, FiStar, FiZap } from "react-icons/fi";
import API from "../api/axios";
import AppShell from "../components/AppShell";
import IdeaCard from "../components/IdeaCard";
import IdeaModal from "../components/IdeaModal";
import { IDEA_STATUSES } from "../utils/helpers";
import { toastError, toastSuccess } from "../utils/toast";

function Ideas() {
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const res = await API.get("/ideas");
      setIdeas(res.data.data || []);
    } catch (err) {
      toastError(err, "Failed to load ideas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return ideas.filter((idea) => {
      const hay = `${idea.title} ${idea.details} ${idea.technologies?.join(" ")}`.toLowerCase();
      const matchSearch = hay.includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || idea.status === statusFilter;
      const matchFav = !favoritesOnly || idea.isFavorite;
      return matchSearch && matchStatus && matchFav;
    });
  }, [ideas, search, statusFilter, favoritesOnly]);

  useEffect(() => {
    AOS.refresh();
  }, [filtered]);

  const deleteIdea = async (id) => {
    if (!window.confirm("Delete this idea?")) return;
    try {
      const res = await API.delete(`/ideas/${id}`);
      setIdeas((prev) => prev.filter((i) => i._id !== id));
      toastSuccess(res.data.message || "Idea deleted");
    } catch (err) {
      toastError(err, "Failed to delete idea");
    }
  };

  const toggleFavorite = async (idea) => {
    try {
      const res = await API.patch(`/ideas/${idea._id}/favorite`);
      setIdeas((prev) => prev.map((i) => (i._id === idea._id ? res.data.data : i)));
      toastSuccess(res.data.message || "Updated");
    } catch (err) {
      toastError(err, "Failed to update favorite");
    }
  };

  return (
    <AppShell search={search} setSearch={setSearch}>
      <div className="page-fill">
        <div className="page-title flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between" data-aos="fade-down">
          <div className="min-w-0">
            <p className="mb-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-300/80">
              <FiZap size={12} /> Idea lab
            </p>
            <h1 className="text-xl font-semibold text-white sm:text-2xl md:text-3xl">Project ideas</h1>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Catch sparks before they disappear — title, optional story, and tech stack.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setOpenModal(true);
            }}
            className="btn-idea inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm sm:w-auto"
          >
            <FiPlus /> New idea
          </button>
        </div>

        <div className="layout-grid ideas-layout">
          <aside className="glass-panel idea-filter-panel h-fit rounded-2xl p-4" data-aos="fade-right">
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-[var(--color-muted)]">
              Filters
            </p>

            <button
              type="button"
              onClick={() => setFavoritesOnly((v) => !v)}
              className={`mb-4 flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                favoritesOnly
                  ? "bg-amber-300/10 text-amber-200"
                  : "bg-white/5 text-[var(--color-muted)] hover:text-white"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <FiStar size={14} /> Pinned only
              </span>
              <span className="font-mono text-xs">{favoritesOnly ? "ON" : "OFF"}</span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`mb-1 block w-full rounded-lg px-3 py-2 text-left text-sm ${
                statusFilter === "all"
                  ? "bg-white/10 text-white"
                  : "text-[var(--color-muted)] hover:bg-white/5 hover:text-white"
              }`}
            >
              All ideas
            </button>

            {IDEA_STATUSES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`mb-1 block w-full rounded-lg px-3 py-2 text-left text-sm ${
                  statusFilter === s.id
                    ? "bg-amber-300/10 text-amber-100"
                    : "text-[var(--color-muted)] hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="block">{s.label}</span>
                <span className="filter-hint block text-[11px] opacity-70">{s.hint}</span>
              </button>
            ))}
          </aside>

          <div className="content-scroll">
            <div className="pb-4">
              <div className="mb-3 text-sm text-[var(--color-muted)]">
                Showing <span className="font-mono text-white">{filtered.length}</span> idea
                {filtered.length === 1 ? "" : "s"}
              </div>

              {loading ? (
                <div className="glass-panel rounded-2xl p-8 text-[var(--color-muted)]">
                  Loading ideas...
                </div>
              ) : filtered.length === 0 ? (
                <div className="idea-empty glass-panel rounded-2xl p-10 text-center" data-aos="zoom-in">
                  <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-amber-300/10 text-amber-200">
                    <FiZap size={22} />
                  </div>
                  <p className="text-white">No ideas here yet</p>
                  <p className="mt-1 text-sm text-[var(--color-muted)]">
                    Dump the rough thought now — polish later.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(null);
                      setOpenModal(true);
                    }}
                    className="btn-idea mt-5 inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm"
                  >
                    <FiPlus /> Capture idea
                  </button>
                </div>
              ) : (
                <div className="idea-grid">
                  {filtered.map((idea, index) => (
                    <div key={idea._id} data-aos="fade-up" data-aos-delay={Math.min(index * 60, 240)}>
                      <IdeaCard
                        idea={idea}
                        onEdit={(item) => {
                          setEditing(item);
                          setOpenModal(true);
                        }}
                        onDelete={deleteIdea}
                        onToggleFavorite={toggleFavorite}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <IdeaModal
        isOpen={openModal}
        idea={editing}
        onClose={() => {
          setOpenModal(false);
          setEditing(null);
        }}
        onSaved={(saved) => {
          setIdeas((prev) => {
            const exists = prev.some((i) => i._id === saved._id);
            if (exists) return prev.map((i) => (i._id === saved._id ? saved : i));
            return [saved, ...prev];
          });
        }}
      />
    </AppShell>
  );
}

export default Ideas;
