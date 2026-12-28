import { useEffect, useMemo, useRef, useState } from 'react';
import { assetUrl } from './lib/assetUrl';

type ThemeMode = 'dark' | 'light';
type ViewSide = 'front' | 'back';

const THEME_KEY = 'br-kit-wolf-grey-theme';
const OWNED_KEY = 'br-kit-wolf-grey-owned';

const FRONT_SRC = assetUrl('renders/wolf-grey-rg/wolf_grey_rg_front.png');
const BACK_SRC = assetUrl('renders/wolf-grey-rg/wolf_grey_rg_back.png');

const WOLF_GREY = '#6E7378';
const RANGER_GREEN = '#5A6347';

interface KitItem {
  id: string;
  title: string;
  note: string;
  ozonUrl?: string;
}

interface KitBlock {
  id: string;
  title: string;
  items: KitItem[];
}

const KIT_BLOCKS: KitBlock[] = [
  {
    id: 'clothing',
    title: '1. Одежда и голова (Серый / Wolf Grey)',
    items: [
      {
        id: 'combat-shirt',
        title: 'Боевая рубашка тактическая ANA Tactical',
        note: 'серый (Wolf Grey)',
        ozonUrl: 'https://ozon.ru/t/Z2ea4Z0',
      },
      {
        id: 'pants-natisk',
        title: 'Брюки тактические ANA Tactical «Натиск Gen.3»',
        note: 'серый (Wolf Grey), формат G3 со встроенными наколенниками',
        ozonUrl: 'https://ozon.ru/t/7EJGFPu',
      },
      {
        id: 'balaclava',
        title: 'Балаклава-сетка',
        note: 'серая (Wolf Grey)',
      },
      {
        id: 'boots',
        title: 'Обувь',
        note: 'серые треккинговые кроссовки (или серые с чёрной подошвой)',
      },
    ],
  },
  {
    id: 'gear',
    title: '2. Снаряжение и разгрузка (Олива / Ranger Green)',
    items: [
      {
        id: 'helmet-fast',
        title: 'Шлем FAST Bump',
        note: 'Ranger Green',
      },
      {
        id: 'micro-chest',
        title: 'Микро-нагрудник + напашник + крыло под рацию',
        note: 'Ranger Green',
      },
      {
        id: 'belt-ronin',
        title: 'Пояс «Ронин» + подсумки',
        note: 'сбросник, аптечка, подсумок под воду (Ranger Green / Олива)',
      },
      {
        id: 'gloves-mpact',
        title: 'Перчатки Mechanix M-Pact',
        note: 'Олива (OD Green)',
      },
    ],
  },
];

const ALL_ITEMS = KIT_BLOCKS.flatMap((b) => b.items);

function readTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === 'light' || raw === 'dark') return raw;
  } catch {
    /* ignore */
  }
  return 'dark';
}

function readOwned(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(OWNED_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, boolean>;
  } catch {
    return {};
  }
}

function formatKitPlainText(owned: Record<string, boolean>): string {
  const lines: string[] = [
    'ФСК «Black Rose» — Wolf Grey + Олива (превью)',
    '',
  ];

  for (const block of KIT_BLOCKS) {
    lines.push(block.title);
    for (const item of block.items) {
      const mark = owned[item.id] ? ' [уже есть]' : '';
      lines.push(`• ${item.title} — ${item.note}${mark}`);
      if (item.ozonUrl) lines.push(`  ${item.ozonUrl}`);
    }
    lines.push('');
  }

  return lines.join('\n').trimEnd();
}

export default function WolfGreyApp() {
  const [theme, setTheme] = useState<ThemeMode>(() => readTheme());
  const [side, setSide] = useState<ViewSide>('front');
  const [owned, setOwned] = useState<Record<string, boolean>>(() => readOwned());
  const [copyFeedback, setCopyFeedback] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(OWNED_KEY, JSON.stringify(owned));
    } catch {
      /* ignore */
    }
  }, [owned]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const ownedCount = useMemo(
    () => ALL_ITEMS.filter((item) => owned[item.id]).length,
    [owned],
  );

  const renderSrc = side === 'front' ? FRONT_SRC : BACK_SRC;

  const toggleOwned = (id: string) => {
    setOwned((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTheme = () => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  };

  const handleCopyList = async () => {
    const text = formatKitPlainText(owned);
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
    <div className="app-shell wolf-grey-shell">
      <div className="atmosphere" aria-hidden />
      <header className="app-header">
        <div className="brand-row">
          <span className="brand-mark" aria-hidden>
            ✦
          </span>
          <div className="brand-text">
            <p className="brand-name">ФСК «BLACK ROSE»</p>
            <h1 className="brand-title wolf-grey-title">
              Вариант комплекта: Wolf Grey + Олива
              <span className="preview-badge">Превью-вариант</span>
            </h1>
          </div>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-ghost theme-toggle"
            onClick={toggleTheme}
            aria-label="Тема"
          >
            {theme === 'dark' ? 'Светлая' : 'Тёмная'}
          </button>
          <a className="btn btn-cta" href="./">
            ← Основной конфигуратор
          </a>
        </div>
      </header>

      <main className="app-main wolf-grey-main">
        <div className="wolf-grey-workbench">
          <div className="kit-col wolf-grey-fighter-col">
            <section className="panel fighter-panel hero-panel">
              <h2 className="wolf-grey-section-title">Боец</h2>
              <p className="loadout-summary">
                Wolf Grey форма · снаряжение Ranger Green / Олива
              </p>

              <div className="fighter-controls-row">
                <div className="seg-toggle side-toggle compact" role="tablist">
                  <button
                    type="button"
                    className={side === 'front' ? 'is-active' : ''}
                    onClick={() => setSide('front')}
                    aria-pressed={side === 'front'}
                  >
                    Спереди
                  </button>
                  <button
                    type="button"
                    className={side === 'back' ? 'is-active' : ''}
                    onClick={() => setSide('back')}
                    aria-pressed={side === 'back'}
                  >
                    Со спины
                  </button>
                </div>
              </div>

              <div className="fighter-stage studio-stage">
                <img
                  key={side}
                  className="studio-render is-base"
                  src={renderSrc}
                  alt={
                    side === 'front'
                      ? 'Комплект Wolf Grey + Олива, вид спереди'
                      : 'Комплект Wolf Grey + Олива, вид со спины'
                  }
                  width={864}
                  height={1152}
                  decoding="async"
                />
              </div>

              <div className="color-scheme-card" aria-label="Цветовая схема комплекта">
                <h3>Цветовая схема</h3>
                <div className="swatch-row">
                  <div className="swatch">
                    <span
                      className="swatch-chip"
                      style={{ background: WOLF_GREY }}
                      aria-hidden
                    />
                    <div>
                      <strong>Одежда: Wolf Grey</strong>
                      <span className="muted mono-hex">{WOLF_GREY}</span>
                    </div>
                  </div>
                  <div className="swatch">
                    <span
                      className="swatch-chip"
                      style={{ background: RANGER_GREEN }}
                      aria-hidden
                    />
                    <div>
                      <strong>Снаряжение: Ranger Green / Олива</strong>
                      <span className="muted mono-hex">{RANGER_GREEN}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="kit-col wolf-grey-list-col">
            <section className="panel shopping-panel">
              <div className="shop-head">
                <div>
                  <h2>Состав комплекта</h2>
                  <p className="muted">
                    Отмечено: {ownedCount} из {ALL_ITEMS.length}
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
                  Скопировано
                </div>
              )}

              <div className="wolf-kit-blocks">
                {KIT_BLOCKS.map((block) => (
                  <div key={block.id} className="wolf-kit-block">
                    <h3>{block.title}</h3>
                    <ul className="wolf-kit-list">
                      {block.items.map((item) => {
                        const isOwned = Boolean(owned[item.id]);
                        return (
                          <li
                            key={item.id}
                            className={
                              'wolf-kit-item' + (isOwned ? ' is-owned' : '')
                            }
                          >
                            <label className="owned-check wolf-owned">
                              <input
                                type="checkbox"
                                checked={isOwned}
                                onChange={() => toggleOwned(item.id)}
                              />
                              <span>Уже есть</span>
                            </label>
                            <div className="wolf-kit-item-body">
                              <strong>{item.title}</strong>
                              <span className="muted">{item.note}</span>
                              {item.ozonUrl && (
                                <a
                                  className="btn btn-secondary wolf-ozon"
                                  href={item.ozonUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Ozon ↗
                                </a>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>
          Концепт комплекта: Александр Щучкин · ФСК «Black Rose» (превью, не
          выложено на прод)
        </p>
      </footer>
    </div>
  );
}
