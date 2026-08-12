import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api/axios";
import ResourceCard from "../components/ResourceCard";

function SharePage() {
  const { kind, slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const path =
          kind === "p" ? `/public/packs/${slug}` : `/public/resources/${slug}`;
        const res = await API.get(path);
        setData(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Shared item not found");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [kind, slug]);

  const isPack = kind === "p";

  return (
    <div className="app-shell grid-noise">
      <header className="app-header">
        <div className="app-container flex items-center justify-between py-4">
          <div>
            <div className="text-lg font-semibold text-white">CodeVault</div>
            <div className="text-xs text-[var(--color-muted)]">Shared {isPack ? "pack" : "resource"}</div>
          </div>
          <Link to="/login" className="text-sm text-[var(--color-accent-2)] hover:text-white">
            Open app →
          </Link>
        </div>
      </header>

      <main className="app-container app-main">
        <div className="content-scroll">
          {loading && (
            <div className="glass-panel animate-pulse rounded-2xl p-8 text-[var(--color-muted)]">
              Loading shared content...
            </div>
          )}
          {error && (
            <div className="glass-panel rounded-2xl p-8 text-[var(--color-danger)]">{error}</div>
          )}

          {!loading && !error && data && (
            <div className="animate-fade-up space-y-5 pb-4">
              {isPack ? (
                <>
                  <div>
                    <p className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-accent-2)]">
                      Public pack
                    </p>
                    <h1 className="text-3xl font-semibold text-white">{data.title}</h1>
                    {data.description && (
                      <p className="mt-2 text-[var(--color-muted)]">{data.description}</p>
                    )}
                  </div>
                  {(data.resources || []).map((resource) => (
                    <ResourceCard key={resource._id} resource={resource} readOnly />
                  ))}
                </>
              ) : (
                <ResourceCard resource={data} readOnly />
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default SharePage;
