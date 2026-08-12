import {
  FiEdit2,
  FiStar,
  FiTrash2,
} from "react-icons/fi";

const statusStyle = {
  spark: "text-amber-200 bg-amber-300/10 border-amber-300/30",
  exploring: "text-sky-200 bg-sky-400/10 border-sky-400/30",
  building: "text-emerald-200 bg-emerald-400/10 border-emerald-400/30",
  shipped: "text-teal-100 bg-teal-400/10 border-teal-400/30",
  paused: "text-slate-300 bg-white/5 border-white/10",
};

function IdeaCard({ idea, onEdit, onDelete, onToggleFavorite }) {
  return (
    <article className="idea-card group">
      <div className="idea-card-glow" />
      <div className="relative z-[1] p-5">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                statusStyle[idea.status] || statusStyle.spark
              }`}
            >
              {idea.status}
            </span>
            {idea.isFavorite && (
              <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                <FiStar size={11} /> pinned
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <IconBtn onClick={() => onToggleFavorite?.(idea)} title="Favorite">
              <FiStar size={13} />
            </IconBtn>
            <IconBtn onClick={() => onEdit?.(idea)} title="Edit">
              <FiEdit2 size={13} />
            </IconBtn>
            <IconBtn danger onClick={() => onDelete?.(idea._id)} title="Delete">
              <FiTrash2 size={13} />
            </IconBtn>
          </div>
        </div>

        <h3 className="text-xl font-semibold tracking-tight text-white group-hover:text-amber-100">
          {idea.title}
        </h3>

        {idea.details ? (
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-300/90">
            {idea.details}
          </p>
        ) : (
          <p className="mt-3 text-sm italic text-[var(--color-muted)]">
            No details yet — just a spark.
          </p>
        )}

        {idea.technologies?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {idea.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-cyan-400/20 bg-cyan-400/5 px-2.5 py-1 font-mono text-[11px] text-cyan-200/90"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 text-[11px] text-[var(--color-muted)]">
          Updated {new Date(idea.updatedAt || idea.createdAt).toLocaleString()}
        </div>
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

export default IdeaCard;
