import {
  FiCopy,
  FiEdit2,
  FiShare2,
  FiStar,
  FiTrash2,
} from "react-icons/fi";
import {
  copyText,
  shareUrl,
  youtubeEmbedUrl,
} from "../utils/helpers";
import { useForwardWheel } from "../hooks/useForwardWheel";
import { toastSuccess } from "../utils/toast";

const typeBadge = {
  code: "text-[var(--color-accent)] bg-[rgba(34,211,166,0.12)]",
  note: "text-[var(--color-accent-2)] bg-[rgba(56,189,248,0.12)]",
  youtube: "text-[var(--color-danger)] bg-[rgba(248,113,113,0.12)]",
  file: "text-[var(--color-warn)] bg-[rgba(251,191,36,0.12)]",
};

function NestedScroll({ className, children }) {
  const ref = useForwardWheel();
  return (
    <pre ref={ref} className={className}>
      {children}
    </pre>
  );
}

function ResourceCard({
  resource,
  onEdit,
  onDelete,
  onToggleFavorite,
  onToggleShare,
  readOnly = false,
}) {
  const handleCopy = async () => {
    const text =
      resource.type === "note"
        ? resource.note
        : resource.type === "youtube"
          ? resource.youtubeUrl
          : resource.code || resource.fileName;
    await copyText(text || "");
    toastSuccess("Copied to clipboard");
  };

  const handleShare = async () => {
    const updated = await onToggleShare?.(resource);
    const slug = updated?.shareSlug || resource.shareSlug;
    if (updated?.isPublic && slug) {
      const url = shareUrl("r", slug);
      await copyText(url);
      toastSuccess("Share link copied");
    }
  };

  return (
    <article className="glass-panel group w-full max-w-full min-w-0 overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-0.5 hover:border-[rgba(34,211,166,0.35)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-line)] p-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className={`rounded-md px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${typeBadge[resource.type] || typeBadge.code}`}>
              {resource.type}
            </span>
            {resource.language && (resource.type === "code" || resource.type === "file") && (
              <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] capitalize text-[var(--color-muted)]">
                {resource.language}
              </span>
            )}
            {resource.isFavorite && (
              <span className="inline-flex items-center gap-1 text-xs text-[var(--color-warn)]">
                <FiStar size={11} /> pinned
              </span>
            )}
            {resource.isPublic && (
              <span className="text-xs text-[var(--color-accent-2)]">public</span>
            )}
          </div>
          <h3 className="text-lg font-semibold text-white">{resource.title}</h3>
          {resource.description && (
            <p className="mt-1 text-sm text-[var(--color-muted)]">{resource.description}</p>
          )}
          {resource.fileName && (
            <p className="mt-1 font-mono text-xs text-[var(--color-warn)]">{resource.fileName}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <ActionBtn onClick={handleCopy} title="Copy">
            <FiCopy size={13} />
          </ActionBtn>
          {!readOnly && (
            <>
              <ActionBtn onClick={() => onToggleFavorite?.(resource)} title="Favorite">
                <FiStar size={13} />
              </ActionBtn>
              <ActionBtn onClick={handleShare} title="Share">
                <FiShare2 size={13} />
              </ActionBtn>
              <ActionBtn onClick={() => onEdit?.(resource)} title="Edit">
                <FiEdit2 size={13} />
              </ActionBtn>
              <ActionBtn danger onClick={() => onDelete?.(resource._id)} title="Delete">
                <FiTrash2 size={13} />
              </ActionBtn>
            </>
          )}
        </div>
      </div>

      <div className="min-w-0 bg-[#070d18]">
        {resource.type === "youtube" ? (
          <div className="p-4">
            {youtubeEmbedUrl(resource.youtubeUrl) ? (
              <div className="aspect-video overflow-hidden rounded-xl border border-[var(--color-line)]">
                <iframe
                  title={resource.title}
                  src={youtubeEmbedUrl(resource.youtubeUrl)}
                  className="h-full w-full"
                  allowFullScreen
                />
              </div>
            ) : (
              <a
                href={resource.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="break-all text-[var(--color-accent-2)] underline"
              >
                {resource.youtubeUrl}
              </a>
            )}
          </div>
        ) : resource.type === "note" ? (
          <NestedScroll className="code-block p-4 font-mono text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">
            {resource.note}
          </NestedScroll>
        ) : (
          <NestedScroll className="code-block p-4 font-mono text-[13px] leading-relaxed text-emerald-300/90">
            <code>{resource.code || "// empty"}</code>
          </NestedScroll>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 p-4">
        <div className="flex flex-wrap gap-2">
          {resource.tags?.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-white/5 px-2 py-1 font-mono text-[11px] text-[var(--color-muted)]"
            >
              #{tag}
            </span>
          ))}
        </div>
        <span className="text-[11px] text-[var(--color-muted)]">
          {new Date(resource.updatedAt || resource.createdAt).toLocaleString()}
        </span>
      </div>
    </article>
  );
}

function ActionBtn({ children, onClick, danger, title }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded-lg border transition ${
        danger
          ? "border-transparent text-[var(--color-danger)] hover:bg-[rgba(248,113,113,0.1)]"
          : "border-[var(--color-line)] text-[var(--color-muted)] hover:border-white/20 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

export default ResourceCard;
