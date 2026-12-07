import { useQuery } from "@tanstack/react-query";
import { fetchProjects, type UnitQuery } from "../api/client";
import { useI18n } from "../i18n";

const TYPES = ["apartment", "duplex", "townhouse", "villa"] as const;
const SORTS = ["price_asc", "price_desc", "area_desc", "newest_delivery"] as const;

type Props = {
  value: UnitQuery;
  onChange: (next: UnitQuery) => void;
};

export const Filters = ({ value, onChange }: Props) => {
  const { t, formatPrice } = useI18n();
  const projects = useQuery({ queryKey: ["projects"], queryFn: fetchProjects });

  // Any filter change resets to the first page.
  const set = (patch: Partial<UnitQuery>) => onChange({ ...value, ...patch, page: 1 });

  return (
    <form className="filters" onSubmit={(e) => e.preventDefault()}>
      <select
        aria-label={t.allProjects}
        value={value.project ?? ""}
        onChange={(e) => set({ project: e.target.value || undefined })}
      >
        <option value="">{t.allProjects}</option>
        {projects.data?.map((p) => (
          <option key={p.name} value={p.name}>
            {p.name}
            {p.min_price_egp ? ` · ${t.from} ${formatPrice(p.min_price_egp)}` : ""}
          </option>
        ))}
      </select>

      <select
        aria-label={t.anyType}
        value={value.type ?? ""}
        onChange={(e) => set({ type: (e.target.value || undefined) as UnitQuery["type"] })}
      >
        <option value="">{t.anyType}</option>
        {TYPES.map((type) => (
          <option key={type} value={type}>
            {t[type]}
          </option>
        ))}
      </select>

      <label>
        {t.minBedrooms}
        <input
          type="number"
          min={0}
          max={10}
          value={value.min_bedrooms ?? ""}
          onChange={(e) => set({ min_bedrooms: e.target.value ? Number(e.target.value) : undefined })}
        />
      </label>

      <label>
        {t.maxPrice}
        <input
          type="number"
          min={0}
          step={500000}
          value={value.max_price ?? ""}
          onChange={(e) => set({ max_price: e.target.value ? Number(e.target.value) : undefined })}
        />
      </label>

      <select
        aria-label={t.sort}
        value={value.sort ?? "price_asc"}
        onChange={(e) => set({ sort: e.target.value as UnitQuery["sort"] })}
      >
        {SORTS.map((s) => (
          <option key={s} value={s}>
            {t[s]}
          </option>
        ))}
      </select>

      <label className="check">
        <input
          type="checkbox"
          checked={value.status === "available"}
          onChange={(e) => set({ status: e.target.checked ? "available" : undefined })}
        />
        {t.availableOnly}
      </label>
    </form>
  );
};
