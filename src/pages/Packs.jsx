import { useEffect, useMemo, useState } from "react";
import AOS from "aos";
import { FiStar } from "react-icons/fi";
import API from "../api/axios";
import AppShell from "../components/AppShell";
import PackForm from "../components/PackForm";
import PackCard from "../components/PackCard";
import { copyText } from "../utils/helpers";
import { toastError, toastSuccess } from "../utils/toast";

function Packs() {
  const [packs, setPacks] = useState([]);
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const [packsRes, resourcesRes] = await Promise.all([
        API.get("/packs"),
        API.get("/resources"),
      ]);
      setPacks(packsRes.data.data || []);
      setResources(resourcesRes.data.data || []);
    } catch (err) {
      toastError(err, "Failed to load packs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return packs.filter((p) => {
      const hay = `${p.title} ${p.description} ${p.tags?.join(" ")}`.toLowerCase();
      const matchSearch = hay.includes(search.toLowerCase());
      const matchFav = !favoritesOnly || p.isFavorite;
      return matchSearch && matchFav;
    });
  }, [packs, search, favoritesOnly]);

  useEffect(() => {
    AOS.refresh();
  }, [filtered]);

  const deletePack = async (id) => {
    if (!window.confirm("Delete this pack?")) return;
    try {
      const res = await API.delete(`/packs/${id}`);
      setPacks((prev) => prev.filter((p) => p._id !== id));
      if (editing?._id === id) setEditing(null);
      toastSuccess(res.data.message || "Pack deleted successfully");
    } catch (err) {
      toastError(err, "Failed to delete pack");
    }
  };

  const toggleFavorite = async (pack) => {
    try {
      const res = await API.patch(`/packs/${pack._id}/favorite`);
      setPacks((prev) => prev.map((p) => (p._id === pack._id ? res.data.data : p)));
      toastSuccess(res.data.message || "Updated");
    } catch (err) {
      toastError(err, "Failed to update favorite");
    }
  };

  const toggleShare = async (pack) => {
    try {
      const res = await API.patch(`/packs/${pack._id}/share`);
      setPacks((prev) => prev.map((p) => (p._id === pack._id ? res.data.data : p)));
      toastSuccess(res.data.message || "Share status updated");
      return res.data.data;
    } catch (err) {
      toastError(err, "Failed to update share");
      return pack;
    }
  };

  const copyBundle = async (pack) => {
    try {
      const res = await API.get(`/packs/${pack._id}/bundle`);
      await copyText(res.data.data.bundle || "");
      toastSuccess(res.data.message || "Code bundle copied");
    } catch (err) {
      toastError(err, "Failed to copy bundle");
    }
  };

  return (
    <AppShell search={search} setSearch={setSearch}>
      <div className="page-fill">
        <div className="page-title flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between" data-aos="fade-down">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold text-white sm:text-2xl md:text-3xl">Context packs</h1>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              One problem → code + notes + videos + files together.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-sm transition sm:w-auto ${
              favoritesOnly
                ? "border-[var(--color-warn)] text-[var(--color-warn)]"
                : "border-[var(--color-line)] text-[var(--color-muted)]"
            }`}
          >
            <FiStar /> {favoritesOnly ? "Showing favorites" : "Show favorites"}
          </button>
        </div>

        <div className="content-scroll">
          <div className="packs-layout">
            <div className="form-col" data-aos="fade-right">
              {editing ? (
                <PackForm
                  key={editing._id}
                  initial={editing}
                  resources={resources}
                  onUpdated={(pack) => {
                    setPacks((prev) => prev.map((p) => (p._id === pack._id ? pack : p)));
                    setEditing(null);
                  }}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <PackForm
                  resources={resources}
                  onCreated={(pack) => setPacks((prev) => [pack, ...prev])}
                />
              )}
            </div>

            <section className="resource-list min-w-0 space-y-4">
              {loading ? (
                <div className="glass-panel rounded-2xl p-8 text-[var(--color-muted)]">Loading packs...</div>
              ) : filtered.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-[var(--color-muted)]" data-aos="zoom-in">
                  No packs yet. Create your first context pack.
                </div>
              ) : (
                <div className="space-y-4">
                  {filtered.map((pack, index) => (
                    <div key={pack._id} data-aos="fade-up" data-aos-delay={Math.min(index * 50, 200)}>
                      <PackCard
                        pack={pack}
                        onDelete={deletePack}
                        onToggleFavorite={toggleFavorite}
                        onToggleShare={toggleShare}
                        onCopyBundle={copyBundle}
                        onEdit={(p) => setEditing(p)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default Packs;
