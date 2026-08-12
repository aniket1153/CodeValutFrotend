import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiCopy } from "react-icons/fi";
import API from "../api/axios";
import AppShell from "../components/AppShell";
import ResourceCard from "../components/ResourceCard";
import { copyText } from "../utils/helpers";
import { toastError, toastSuccess } from "../utils/toast";

function PackDetail() {
  const { id } = useParams();
  const [pack, setPack] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/packs/${id}`);
        setPack(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load pack");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const copyBundle = async () => {
    try {
      const res = await API.get(`/packs/${id}/bundle`);
      await copyText(res.data.data.bundle || "");
      toastSuccess(res.data.message || "Code bundle copied");
    } catch (err) {
      toastError(err, "Failed to copy bundle");
    }
  };

  return (
    <AppShell showSearch={false}>
      <div className="page-fill">
        <div className="page-title">
          <Link to="/packs" className="mb-2 inline-flex items-center gap-1.5 text-sm text-[var(--color-muted)] hover:text-white">
            <FiArrowLeft /> Back to packs
          </Link>
        </div>

        {loading && <div className="glass-panel rounded-2xl p-8 text-[var(--color-muted)]">Loading...</div>}
        {error && <div className="glass-panel rounded-2xl p-8 text-[var(--color-danger)]">{error}</div>}

        {pack && (
          <>
            <div className="page-title animate-fade-up flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="mb-1 font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-accent-2)]">
                  Context pack
                </p>
                <h1 className="text-2xl font-semibold text-white md:text-3xl">{pack.title}</h1>
                {pack.description && (
                  <p className="mt-1 max-w-2xl text-sm text-[var(--color-muted)]">{pack.description}</p>
                )}
              </div>
              <button type="button" onClick={copyBundle} className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2">
                <FiCopy /> Copy all code
              </button>
            </div>

            <div className="content-scroll">
              <div className="stagger space-y-4 pb-4">
                {(pack.resources || []).map((resource) => (
                  <ResourceCard key={resource._id} resource={resource} readOnly />
                ))}
                {(!pack.resources || pack.resources.length === 0) && (
                  <div className="glass-panel rounded-2xl p-8 text-[var(--color-muted)]">
                    This pack has no resources yet.
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

export default PackDetail;
