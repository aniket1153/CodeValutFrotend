import { useEffect, useMemo, useState } from "react";
import AOS from "aos";
import { FiPlus } from "react-icons/fi";
import API from "../api/axios";
import AppShell from "../components/AppShell";
import Sidebar from "../components/Sidebar";
import ResourceCard from "../components/ResourceCard";
import EditResourceModal from "../components/EditResourceModal";
import AddResourceModal from "../components/AddResourceModal";
import { toastError, toastSuccess } from "../utils/toast";

function Dashboard() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selected, setSelected] = useState(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const res = await API.get("/resources");
      setResources(res.data.data || []);
    } catch (err) {
      toastError(err, "Failed to fetch resources");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const languages = useMemo(
    () => [...new Set(resources.map((r) => r.language).filter(Boolean))],
    [resources]
  );

  const filtered = useMemo(() => {
    return resources.filter((item) => {
      const hay = `${item.title} ${item.description} ${item.fileName} ${item.note} ${item.code} ${item.tags?.join(" ")}`
        .toLowerCase();
      const matchSearch = hay.includes(search.toLowerCase());
      const matchType = typeFilter === "all" || item.type === typeFilter;
      const matchLang = languageFilter === "all" || item.language === languageFilter;
      const matchFav = !favoritesOnly || item.isFavorite;
      return matchSearch && matchType && matchLang && matchFav;
    });
  }, [resources, search, typeFilter, languageFilter, favoritesOnly]);

  useEffect(() => {
    AOS.refresh();
  }, [filtered]);

  const deleteResource = async (id) => {
    if (!window.confirm("Delete this resource?")) return;
    try {
      const res = await API.delete(`/resources/${id}`);
      setResources((prev) => prev.filter((r) => r._id !== id));
      toastSuccess(res.data.message || "Resource deleted successfully");
    } catch (err) {
      toastError(err, "Delete failed");
    }
  };

  const toggleFavorite = async (resource) => {
    try {
      const res = await API.patch(`/resources/${resource._id}/favorite`);
      setResources((prev) => prev.map((r) => (r._id === resource._id ? res.data.data : r)));
      toastSuccess(res.data.message || "Updated");
    } catch (err) {
      toastError(err, "Failed to update favorite");
    }
  };

  const toggleShare = async (resource) => {
    try {
      const res = await API.patch(`/resources/${resource._id}/share`);
      setResources((prev) => prev.map((r) => (r._id === resource._id ? res.data.data : r)));
      toastSuccess(res.data.message || "Share status updated");
      return res.data.data;
    } catch (err) {
      toastError(err, "Failed to update share");
      return resource;
    }
  };

  return (
    <AppShell search={search} setSearch={setSearch}>
      <div className="page-fill">
        <div className="page-title flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between" data-aos="fade-down">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl md:text-3xl">
              Your developer vault
            </h1>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Browse and manage resources. Add new ones anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpenAdd(true)}
            className="btn-primary inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm sm:w-auto"
          >
            <FiPlus /> Add resource
          </button>
        </div>

        <div className="layout-grid">
          <div className="sidebar-fixed" data-aos="fade-right">
            <Sidebar
              typeFilter={typeFilter}
              setTypeFilter={setTypeFilter}
              languageFilter={languageFilter}
              setLanguageFilter={setLanguageFilter}
              favoritesOnly={favoritesOnly}
              setFavoritesOnly={setFavoritesOnly}
              languages={languages}
            />
          </div>

          <div className="content-scroll">
            <section className="resource-list min-w-0 pb-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-lg font-medium text-white">
                  Resources{" "}
                  <span className="font-mono text-sm text-[var(--color-muted)]">
                    ({filtered.length})
                  </span>
                </h2>
              </div>

              {loading ? (
                <div className="glass-panel animate-pulse rounded-2xl p-8 text-[var(--color-muted)]">
                  Loading resources...
                </div>
              ) : filtered.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center" data-aos="zoom-in">
                  <p className="text-[var(--color-muted)]">No resources yet.</p>
                  <button
                    type="button"
                    onClick={() => setOpenAdd(true)}
                    className="btn-primary mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm"
                  >
                    <FiPlus /> Add your first resource
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filtered.map((item, index) => (
                    <div key={item._id} data-aos="fade-up" data-aos-delay={Math.min(index * 50, 200)}>
                      <ResourceCard
                        resource={item}
                        onEdit={(r) => {
                          setSelected(r);
                          setOpenEdit(true);
                        }}
                        onDelete={deleteResource}
                        onToggleFavorite={toggleFavorite}
                        onToggleShare={toggleShare}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      <AddResourceModal
        isOpen={openAdd}
        onClose={() => setOpenAdd(false)}
        onCreated={(item) => setResources((prev) => [item, ...prev])}
      />

      <EditResourceModal
        isOpen={openEdit}
        resource={selected}
        onClose={() => setOpenEdit(false)}
        onUpdated={(updated) =>
          setResources((prev) => prev.map((r) => (r._id === updated._id ? updated : r)))
        }
      />
    </AppShell>
  );
}

export default Dashboard;
