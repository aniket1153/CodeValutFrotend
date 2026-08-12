import { RESOURCE_TYPES } from "../utils/helpers";

function Sidebar({
  typeFilter,
  setTypeFilter,
  languageFilter,
  setLanguageFilter,
  favoritesOnly,
  setFavoritesOnly,
  languages = [],
}) {
  return (
    <aside className="glass-panel resource-filter-panel h-full min-w-0 rounded-2xl p-3 sm:p-4">
      <h2 className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-muted)] lg:mb-4">
        Filters
      </h2>

      <button
        type="button"
        onClick={() => setFavoritesOnly((v) => !v)}
        className={`mb-3 flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition lg:mb-4 ${
          favoritesOnly
            ? "bg-[rgba(251,191,36,0.12)] text-[var(--color-warn)]"
            : "bg-white/5 text-[var(--color-muted)] hover:text-white"
        }`}
      >
        <span>Favorites</span>
        <span className="font-mono text-xs">{favoritesOnly ? "ON" : "OFF"}</span>
      </button>

      <p className="mb-2 text-xs text-[var(--color-muted)]">Type</p>
      <div className="filter-chip-row mb-3 lg:mb-5 lg:space-y-1">
        <FilterBtn active={typeFilter === "all"} onClick={() => setTypeFilter("all")}>
          All types
        </FilterBtn>
        {RESOURCE_TYPES.map((t) => (
          <FilterBtn
            key={t.id}
            active={typeFilter === t.id}
            onClick={() => setTypeFilter(t.id)}
          >
            {t.label}
          </FilterBtn>
        ))}
      </div>

      <p className="mb-2 text-xs text-[var(--color-muted)]">Language</p>
      <div className="filter-chip-row max-h-40 overflow-auto lg:max-h-56 lg:space-y-1">
        <FilterBtn active={languageFilter === "all"} onClick={() => setLanguageFilter("all")}>
          All languages
        </FilterBtn>
        {languages.map((lang) => (
          <FilterBtn
            key={lang}
            active={languageFilter === lang}
            onClick={() => setLanguageFilter(lang)}
          >
            <span className="capitalize">{lang}</span>
          </FilterBtn>
        ))}
      </div>
    </aside>
  );
}

function FilterBtn({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-3 py-2 text-left text-sm transition lg:block lg:w-full ${
        active
          ? "bg-[rgba(56,189,248,0.12)] text-[var(--color-accent-2)]"
          : "bg-white/5 text-[var(--color-muted)] hover:bg-white/5 hover:text-white lg:bg-transparent"
      }`}
    >
      {children}
    </button>
  );
}

export default Sidebar;
