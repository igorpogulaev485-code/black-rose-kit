import { useMemo } from 'react';
import {
  buildShoppingList,
  formatPrice,
  shoppingTotal,
  SLOT_LABELS,
} from '../data/catalog';
import { VK_COMMANDER } from '../data/branches';
import { useKitStore } from '../store/useKitStore';

function storeHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'магазин';
  }
}

export function ShoppingList() {
  const kit = useKitStore((s) => s.kit);
  const catalog = useKitStore((s) => s.catalog);
  const toggleOwned = useKitStore((s) => s.toggleOwned);

  const rows = useMemo(
    () => buildShoppingList(catalog, kit),
    [catalog, kit],
  );
  const totalAll = shoppingTotal(rows, false);
  const totalNeed = shoppingTotal(rows, true);

  return (
    <section className="panel shopping-panel">
      <h2>Твой лист закупок</h2>
      <p className="muted">
        Актуальные цены магазинов · синхрон с MOLLE и «Уже есть»
      </p>

      <div className="shop-totals">
        <div>
          <span className="muted">Нужно докупить</span>
          <strong>{formatPrice(totalNeed)}</strong>
        </div>
        <div>
          <span className="muted">Весь комплект</span>
          <strong>{formatPrice(totalAll)}</strong>
        </div>
      </div>

      <div className="shop-table-wrap">
        <table className="shop-table">
          <thead>
            <tr>
              <th>Уже есть</th>
              <th>Позиция</th>
              <th>Слот</th>
              <th>Цена</th>
              <th>Ссылка</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug} className={r.owned ? 'is-owned' : ''}>
                <td>
                  <input
                    type="checkbox"
                    checked={r.owned}
                    onChange={() => toggleOwned(r.slug)}
                    aria-label={`Уже есть: ${r.title}`}
                  />
                </td>
                <td>
                  <div className="shop-title">
                    {r.title}
                    {r.qty > 1 && (
                      <span className="shop-qty" aria-label={`Количество ${r.qty}`}>
                        ×{r.qty}
                      </span>
                    )}
                  </div>
                  {r.note && <div className="shop-note">{r.note}</div>}
                </td>
                <td className="nowrap">{SLOT_LABELS[r.slot] ?? r.slot}</td>
                <td className="nowrap">{formatPrice(r.price * r.qty)}</td>
                <td>
                  <a href={r.url} target="_blank" rel="noreferrer">
                    {storeHostname(r.url)}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <a
        className="btn btn-primary shop-cta"
        href={VK_COMMANDER}
        target="_blank"
        rel="noreferrer"
      >
        Согласовать комплект с командиром → VK
      </a>
    </section>
  );
}
