import { useEffect } from 'react';
import { AppHeader } from './components/AppHeader';
import { CityTabs } from './components/CityTabs';
import { WhySSO } from './components/WhySSO';
import { FighterPanel } from './components/FighterPanel';
import { GearLayers } from './components/GearLayers';
import { PresetPicker } from './components/PresetPicker';
import { ShoppingList } from './components/ShoppingList';
import { loadCatalog, loadPouchMeta } from './data/catalog';
import { useKitStore } from './store/useKitStore';

export default function App() {
  const setCatalog = useKitStore((s) => s.setCatalog);
  const setTheme = useKitStore((s) => s.setTheme);
  const theme = useKitStore((s) => s.theme);
  const ready = useKitStore((s) => s.ready);
  const fighterTab = useKitStore((s) => s.fighterTab);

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
            <div className="preset-bar">
              <PresetPicker />
            </div>
            <div
              className={
                'kit-workbench' +
                (fighterTab === 'schematic' ? ' is-pals' : '')
              }
            >
              <div className="kit-col kit-col-base">
                <GearLayers section="base" />
              </div>
              <div className="kit-col kit-col-center">
                <FighterPanel />
              </div>
              <div className="kit-col kit-col-details">
                <GearLayers section="details" />
              </div>
              <div className="kit-col kit-col-shop">
                <ShoppingList />
              </div>
            </div>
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
