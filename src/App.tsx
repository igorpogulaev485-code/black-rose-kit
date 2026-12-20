import { useEffect } from 'react';
import { AppHeader } from './components/AppHeader';
import { CityTabs } from './components/CityTabs';
import { WhySSO } from './components/WhySSO';
import { FighterPanel } from './components/FighterPanel';
import { GearLayers } from './components/GearLayers';
import { ShoppingList } from './components/ShoppingList';
import { loadCatalog, loadPouchMeta } from './data/catalog';
import { useKitStore } from './store/useKitStore';

export default function App() {
  const setCatalog = useKitStore((s) => s.setCatalog);
  const setTheme = useKitStore((s) => s.setTheme);
  const theme = useKitStore((s) => s.theme);
  const ready = useKitStore((s) => s.ready);

  useEffect(() => {
    setTheme(theme);
  }, [setTheme, theme]);

  useEffect(() => {
    void Promise.all([loadCatalog(), loadPouchMeta()]).then(([items, meta]) =>
      setCatalog(items, meta),
    );
  }, [setCatalog]);

  return (
    <div className="app-shell">
      <div className="atmosphere" aria-hidden />
      <AppHeader />
      <main className="app-main">
        <CityTabs />
        {!ready ? (
          <section className="panel">
            <p>Загрузка каталога ССО…</p>
          </section>
        ) : (
          <>
            <FighterPanel />
            <GearLayers />
            <ShoppingList />
            <WhySSO />
          </>
        )}
      </main>
      <footer className="app-footer">
        <p>ФСК «Black Rose» · Конфигуратор снаряжения</p>
      </footer>
    </div>
  );
}
