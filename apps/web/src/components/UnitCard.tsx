import type { Unit } from "../api/client";
import { useI18n } from "../i18n";

type Props = {
  unit: Unit;
  onInterested: (unit: Unit) => void;
};

export const UnitCard = ({ unit, onInterested }: Props) => {
  const { t, formatPrice } = useI18n();
  const isSold = unit.status === "sold";

  return (
    <article className="card" aria-label={unit.code}>
      <header>
        <span className="code">{unit.code}</span>
        <span className={`badge ${unit.status}`}>{t[unit.status]}</span>
      </header>
      <h3>
        {t[unit.type]} · {unit.project}
      </h3>
      <p className="meta">
        {t.bedrooms(unit.bedrooms)} · {unit.area_m2} m² · {t.delivery(unit.delivery_year)}
      </p>
      <p className="price">{formatPrice(unit.price_egp)}</p>
      <button type="button" disabled={isSold} onClick={() => onInterested(unit)}>
        {t.interested}
      </button>
    </article>
  );
};
