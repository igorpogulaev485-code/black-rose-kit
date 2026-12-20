import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildShoppingList,
  formatPrice,
  shoppingTotal,
  SLOT_LABELS,
} from '../data/catalog';
import { VK_COMMANDER } from '../data/branches';
import { useKitStore } from '../store/useKitStore';
import type { ShoppingRow } from '../types';

function storeHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'магазин';
  }
}

function formatShoppingPlainText(
  rows: ShoppingRow[],
  totalAll: number,
  totalNeed: number,
): string {
  const lines: string[] = [
    'ФСК «Black Rose» — лист закупок',
    '',
  ];

  for (const r of rows) {
    const owned = r.owned ? ' [уже есть]' : '';
    const qty = r.qty > 1 ? ` ×${r.qty}` : '';
    const price = formatPrice(r.price * r.qty);
    const slot = SLOT_LABELS[r.slot] ?? r.slot;
    lines.push(`• ${r.title}${qty} — ${price}${owned}`);
    lines.push(`  ${slot} · ${r.url}`);
    if (r.note) lines.push(`  ${r.note}`);
  }

  lines.push('');
  lines.push(`Весь комплект: ${formatPrice(totalAll)}`);
  lines.push(`Нужно докупить: ${formatPrice(totalNeed)}`);
  return lines.join('\n');
}

export function ShoppingList() {
  const kit = useKitStore((s) => s.kit);
  const catalog = useKitStore((s) => s.catalog);
  const toggleOwned = useKitStore((s) => s.toggleOwned);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const rows = useMemo(
    () => buildShoppingList(catalog, kit),
    [catalog, kit],
  );
  const totalAll = shoppingTotal(rows, false);
  const totalNeed = shoppingTotal(rows, true);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyList = async () => {
    const text = formatShoppingPlainText(rows, totalAll, totalNeed);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopyFeedback(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopyFeedback(false);
      copyTimerRef.current = null;
    }, 2500);
  };

  return (
    <section className="panel shopping-panel">
      <div className="shop-head">
        <div>
          <h2>Твой лист закупок</h2>
          <p className="muted">
            Цены магазинов · пересчитывается автоматически по выбранному
            комплекту
          </p>
        </div>
        <button
          type="button"
          className={'chip' + (copyFeedback ? ' is-copied' : '')}
          onClick={() => void handleCopyList()}
        >
          {copyFeedback ? 'Скопировано ✓' : 'Скопировать список'}
        </button>
      </div>

      {copyFeedback && (
        <div className="copy-toast" role="status" aria-live="polite">
          Список закупок скопирован
        </div>
      )}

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
