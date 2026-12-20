# ФСК «Black Rose» — конфигуратор комплекта и MOLLE

Статическое веб-приложение (React + TypeScript + Vite) для интерактивной сборки бойца: пиксель-лок формы Партизан/Комбат, СМЕРШ vs MOLLE, живые подсумки SSO на фото, схема MOLLE и лист закупок с ценами sso-mil.ru.

**Бэкенд не нужен.** Сборка = папка `dist/`.

## Возможности

- 3 филиала: Екатеринбург, Омск, Челябинск
- Пресеты: Лес — классика (СМЕРШ), CQB полный / лёгкий (MOLLE), Собрать с нуля
- Студийные рендеры бойца (Лес/CQB × Спектр/Олива × спереди/со спины)
- Переключение головного убора на фото (панама / кепка / шлем / без) через RGBA-оверлеи
- Переключатель «Цвет снаряжения»: Спектр / Олива
- Конфигуратор PALS с единым размером ячеек + вкладка «Схема PALS»
- Тёмная / светлая тема, mobile-first
- «Уже есть» → `localStorage`, синхрон с листом закупок

## Локальная разработка

```bash
npm install
npm run dev
```

## Сборка

```bash
npm run build
# артефакты: dist/
npm run preview   # проверка dist локально
```

`vite.config.ts` uses `base: './'`, so `dist/` works at `/`, `/black-rose-kit/`, `/br-kit/`, or any other subpath.

## GitHub Pages

Repo: https://github.com/igorpogulaev485-code/black-rose-kit  
Expected URL: https://igorpogulaev485-code.github.io/black-rose-kit/

Workflow: `.github/workflows/deploy-pages.yml` (push to `main` or `workflow_dispatch`). Enable **Settings → Pages → Source: GitHub Actions**.

## Деплой рядом с Creed20 (creed20.tech)

Приложение **изолировано**: не трогает процессы, БД и конфиги Creed20.

1. На сервере:

```bash
sudo mkdir -p /var/www/black-rose-kit
```

2. С вашей машины (после `npm run build`):

```bash
rsync -avz --delete dist/ user@creed20.tech:/var/www/black-rose-kit/
```

3. Nginx — готовый пример:

`deploy/nginx-black-rose-kit.conf`

- **Вариант A (рекомендуется):** отдельный `server` на порту `8088` или поддомене `kit.creed20.tech` — файл кладётся в `sites-available`, затем `nginx -t` и `reload`.
- **Вариант B:** `location /black-rose-kit/` через `alias` (см. комментарии в conf). Relative `base: './'` already supports this subpath — no rebuild needed.

4. Проверка:

```bash
sudo nginx -t
sudo systemctl reload nginx
curl -I http://127.0.0.1:8088/
```

## Структура ассетов

| Файл | Назначение |
|------|------------|
| `public/atlases/atlas_bases_v2.webp` | 2×3 базы (Front/Back × Партизан / Комбат рубашка / Комбат куртка), ячейка 640×960 |
| `public/atlases/atlas_gear_v2.webp` | Оверлеи: панама, кепка, шлем, голый плейт, пояс, СМЕРШ, **гамаши** |
| `public/atlases/atlas_pouches_v2.webp` | 28 спрайтов подсумков SSO |
| `public/renders/*.png` | 8 студийных баз 864×1152 (Лес/CQB × Спектр/Олива × Front/Back) |
| `public/renders/headwear/*.png` | 20 RGBA-оверлеев головного убора 864×1152 |
| `public/data/sso_catalog.json` | 75 позиций каталога |
| `public/data/pouch_meta.json` | Координаты спрайтов в атласе подсумков |

## Правила домена (кратко)

1. СМЕРШ ≠ MOLLE: на СМЕРШ нельзя вешать сменные подсумки.
2. «Собрать с нуля» → пустой плейт/пояс (0 подсумков).
3. CQB-пресеты приходят с рекомендованной раскладкой на бойце.
4. Приоритет закупки: очки (+ отстрел) → форма → остальное.
5. CTA командиру: https://vk.me/black_rose_fsk

## Лицензия / данные

Каталог и фото — для внутреннего конфигуратора клуба; цены и URL проверены на момент выгрузки с sso-mil.ru.
