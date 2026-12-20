import { BRANCHES, OLIVE_FALLBACK_NOTE } from '../data/branches';
import { useKitStore } from '../store/useKitStore';

export function CityTabs() {
  const branchId = useKitStore((s) => s.kit.branchId);
  const setBranch = useKitStore((s) => s.setBranch);
  const branch = BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0];

  return (
    <section className="city-bar">
      <div className="city-pills" role="tablist" aria-label="Филиалы">
        {BRANCHES.map((b) => (
          <button
            key={b.id}
            type="button"
            role="tab"
            aria-selected={branchId === b.id}
            className={'city-pill' + (branchId === b.id ? ' is-active' : '')}
            onClick={() => setBranch(b.id)}
          >
            {b.city}
          </button>
        ))}
      </div>
      <p className="city-meta">
        <strong>{branch.commander}</strong>
        <span className="dot">·</span>
        <span>{branch.camoSummary}</span>
      </p>
      <p className="city-olive muted">{OLIVE_FALLBACK_NOTE}</p>
    </section>
  );
}
