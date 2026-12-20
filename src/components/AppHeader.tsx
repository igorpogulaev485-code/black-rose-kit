import { VK_COMMANDER } from '../data/branches';
import { useKitStore } from '../store/useKitStore';

export function AppHeader() {
  const theme = useKitStore((s) => s.theme);
  const toggleTheme = useKitStore((s) => s.toggleTheme);

  return (
    <header className="app-header">
      <div className="brand-row">
        <span className="brand-mark" aria-hidden>
          ✦
        </span>
        <div className="brand-text">
          <p className="brand-name">ФСК «Black Rose»</p>
          <h1 className="brand-title">Конфигуратор комплекта</h1>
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
        <a
          className="btn btn-link cta-commander"
          href={VK_COMMANDER}
          target="_blank"
          rel="noreferrer"
        >
          Написать командиру
        </a>
      </div>
    </header>
  );
}
