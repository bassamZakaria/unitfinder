import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchUnits, type Unit, type UnitQuery } from "./api/client";
import { Filters } from "./components/Filters";
import { InterestDialog } from "./components/InterestDialog";
import { UnitCard } from "./components/UnitCard";
import { useI18n } from "./i18n";

const PAGE_SIZE = 9;

export const App = () => {
  const { t, toggle } = useI18n();
  const [query, setQuery] = useState<UnitQuery>({ sort: "price_asc", page: 1, page_size: PAGE_SIZE });
  const [selected, setSelected] = useState<Unit | null>(null);

  const units = useQuery({
    queryKey: ["units", query],
    queryFn: () => fetchUnits(query),
    placeholderData: keepPreviousData,
  });

  const page = query.page ?? 1;
  const pageCount = units.data ? Math.max(1, Math.ceil(units.data.total / PAGE_SIZE)) : 1;

  return (
    <main>
      <header className="top">
        <div>
          <h1>{t.title}</h1>
          <p>{t.tagline}</p>
        </div>
        <button type="button" className="ghost" onClick={toggle}>
          {t.language}
        </button>
      </header>

      <Filters value={query} onChange={setQuery} />

      {units.isPending && <p>{t.loading}</p>}
      {units.isError && <p role="alert">{t.error}</p>}

      {units.data && (
        <>
          <p className="count" aria-live="polite">
            {t.results(units.data.total)}
          </p>
          {units.data.items.length === 0 ? (
            <p>{t.empty}</p>
          ) : (
            <section className="grid" style={{ opacity: units.isPlaceholderData ? 0.6 : 1 }}>
              {units.data.items.map((unit) => (
                <UnitCard key={unit.id} unit={unit} onInterested={setSelected} />
              ))}
            </section>
          )}
          <nav className="pager">
            <button type="button" disabled={page <= 1} onClick={() => setQuery({ ...query, page: page - 1 })}>
              {t.prev}
            </button>
            <span>{t.page(page, pageCount)}</span>
            <button
              type="button"
              disabled={page >= pageCount}
              onClick={() => setQuery({ ...query, page: page + 1 })}
            >
              {t.next}
            </button>
          </nav>
        </>
      )}

      {selected && <InterestDialog unit={selected} onClose={() => setSelected(null)} />}
    </main>
  );
};
