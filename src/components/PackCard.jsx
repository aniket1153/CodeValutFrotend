import { Link } from "react-router-dom";
import {
  FiCopy,
  FiEdit2,
  FiExternalLink,
  FiShare2,
  FiStar,
  FiTrash2,
} from "react-icons/fi";
import { copyText, shareUrl } from "../utils/helpers";
import { toastSuccess } from "../utils/toast";

function PackCard({ pack, onDelete, onToggleFavorite, onToggleShare, onEdit, onCopyBundle }) {
  const handleShare = async () => {
    const updated = await onToggleShare?.(pack);
    const slug = updated?.shareSlug || pack.shareSlug;
    if (updated?.isPublic && slug) {
      await copyText(shareUrl("p", slug));
      toastSuccess("Share link copied");
    }
  };

  return (
    <article className="glass-panel rounded-2xl p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[rgba(56,189,248,0.35)]">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs">
            <span className="rounded-md bg-[rgba(56,189,248,0.12)] px-2 py-0.5 font-mono uppercase tracking-wider text-[var(--color-accent-2)]">
              pack
            </span>
            {pack.isFavorite && (
              <span className="inline-flex items-center gap-1 text-[var(--color-warn)]">
                <FiStar size={11} />
              </span>
            )}
            {pack.isPublic && <span className="text-[var(--color-accent)]">public</span>}
          </div>
          <h3 className="text-xl font-semibold text-white">{pack.title}</h3>
          {pack.description && (
            <p className="mt-1 text-sm text-[var(--color-muted)]">{pack.description}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <IconBtn onClick={() => onToggleFavorite?.(pack)} title="Favorite">
            <FiStar size={13} />
          </IconBtn>
          <IconBtn onClick={handleShare} title="Share">
            <FiShare2 size={13} />
          </IconBtn>
          <IconBtn onClick={() => onCopyBundle?.(pack)} title="Copy code">
            <FiCopy size={13} />
          </IconBtn>
          <IconBtn onClick={() => onEdit?.(pack)} title="Edit">
            <FiEdit2 size={13} />
          </IconBtn>
          <IconBtn danger onClick={() => onDelete?.(pack._id)} title="Delete">
            <FiTrash2 size={13} />
          </IconBtn>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(pack.resources || []).slice(0, 6).map((r) => (
          <span
            key={r._id || r}
            className="rounded-lg border border-[var(--color-line)] px-2 py-1 font-mono text-[11px] text-[var(--color-muted)]"
          >
            {(r.type || "res").toUpperCase()} · {r.title || "resource"}
          </span>
        ))}
        {(pack.resources?.length || 0) > 6 && (
          <span className="text-xs text-[var(--color-muted)]">+{pack.resources.length - 6} more</span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {pack.tags?.map((tag) => (
            <span key={tag} className="font-mono text-[11px] text-[var(--color-muted)]">#{tag}</span>
          ))}
        </div>
        <Link
          to={`/packs/${pack._id}`}
          className="inline-flex items-center gap-1 text-sm text-[var(--color-accent-2)] transition hover:text-white"
        >
          Open pack <FiExternalLink size={13} />
        </Link>
      </div>
    </article>
  );
}

function IconBtn({ children, onClick, danger, title }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded-lg border transition ${
        danger
          ? "border-transparent text-[var(--color-danger)] hover:bg-[rgba(248,113,113,0.1)]"
          : "border-[var(--color-line)] text-[var(--color-muted)] hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

export default PackCard;
