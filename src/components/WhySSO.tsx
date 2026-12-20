import { useState } from 'react';
import { OLIVE_FALLBACK_NOTE } from '../data/branches';

export function WhySSO() {
  const [open, setOpen] = useState(false);

  return (
    <section className="panel accordion-panel">
      <button
        type="button"
        className={'accordion-trigger' + (open ? ' is-open' : '')}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span>Почему ССО и с чего начать</span>
        <span className="accordion-chevron" aria-hidden>
          {open ? '−' : '+'}
        </span>
      </button>
      {open && (
        <div className="accordion-body">
          <p>
            ССО рекомендован <strong>только</strong> потому, что подлинный камуфляж
            «Спектр» (и «Спектр СКВО» там, где разрешён филиалом) нельзя купить нигде
            больше. Остальное снаряжение — под правила отделения и приоритеты
            безопасности.
          </p>
          <p className="olive-note">{OLIVE_FALLBACK_NOTE}</p>
          <ol className="priority-list">
            <li>
              <strong>Сначала</strong> — защитные очки с обязательным отстрелом
            </li>
            <li>
              <strong>Затем</strong> — командная форма (Партизан / Комбат)
            </li>
            <li>Потом — носители, MOLLE, связь и остальное</li>
          </ol>
        </div>
      )}
    </section>
  );
}
