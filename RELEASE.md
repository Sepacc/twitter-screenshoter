# Release v1.4.1 — Changes Since v1.2.2

[Русский](#русский) | [English](#english)

---

<a name="русский"></a>
## Русский

Крупное обновление с полным переходом на новую вёрстку X/Twitter 2026 (Tailwind CSS + Base UI), исправлением всех багов скриншотов, веток и записи видео, а также оптимизацией производительности.

### Главные изменения (v1.2.3 → v1.4.1)

#### 0. Новое в v1.4.1 (28.12.2026)
- **Фикс обрезки цитаты (50%/75%) и каруселей внутри цитат**: при обрезке цитаты скриншот больше не захватывает комментарий снизу, а «Развернуть карусель» работает только для карусели самого поста (не трогая вложенную цитату).
- **Скрытие «Rate this translation» и фикс «Субтитров» на фото-постах**: строка оценки перевода (`👍 👎`) скрывается со скриншотов, а на постах только с картинками больше не появляются ложные пункты «Субтитры на видео» и «Запись видео / GIF».
- **Умный двухколоночный режим меню**: меню остаётся в 1 колонку, если справа только 1 галочка (без пустого места), и переходит в 2 колонки при 2+ опциях или ползунке цитаты.
- **Точная остановка ветки**: `captureThread()` и `countThreadTweets()` останавливаются ровно на открытом/выбранном посте и больше не захватывают лишние ответы того же автора ниже него.

#### 0.1. v1.4.0 (26.12.2026)
- **Экспериментальное разворачивание карусели фото (`ЭКСП`)**: тоггл в попапе и прямо в меню твита собирает все 2, 3, 4+ картинок из слайдера X 2026 в выровненные по высоте ряды (Justified Row Layout — без чёрных пустот и обрезки, 7-е фото строго по центру), без стрелок и наложения на соседние посты ленты.
- **Меню твита в два столбца**: новая галочка в настройках делит выпадающее меню у поста на 2 компактные колонки для небольших экранов (`1366×768`).
- **Бесшовная склейка высоких постов и захват даты**: устранены 1px субпиксельные швы между слайсами и исправлена обрезка даты под высокими постами с 5+ фото.

#### 0.1. v1.3.9 (26.12.2026)
- **Чёткие длинные треды без сжатия колонки + режим `4x Max` (~2400px)**: во время съёмки скрываются левая панель навигации и правый сайдбар X, исправлена математика абсолютного зума и HiDPI (`applyCaptureZoom`), убрано двойное кодирование PNG при склейке длинных веток.
- **Скрытие бейджей перевода**: со скриншотов и записей (включая ветки и цитаты) автоматически убираются «Show translation», «Translated from ...», «Show original», русские аналоги и шестерёнка автоперевода.

#### 1. Поддержка новой вёрстки X/Twitter 2026
- **Универсальный поиск постов и панелей действий**: поддержка как legacy `article[data-testid="tweet"]`, так и новой иерархии `article`, `.x-engagement-button`, `[data-engagement-action]`, `.x-middot-group` и виртуального скроллера `li[data-index]`.
- **Точное извлечение даты и метаданных**: вычисление точного времени публикации из 64-битного Snowflake ID твита (без перезаписи датой из вложенной цитаты в `getTweetMeta()`).
- **Кнопка расширения на всех типах постов**: восстановлено корректное отображение кнопки камеры на цитатах (quote-постах), ответах, комментариях и в лентах (включая ленту лайков).

#### 2. Чистые скриншоты в высоком разрешении (Single & Thread)
- **Синхронизация кадра с GPU-композитором (`waitForVisualCommit`)**: устранена гонка кадров, из-за которой на быстрых снимках в финальное фото попадали тост «Preparing screenshot...», шапка `<- Post`, кнопки `Follow`, `Grok` и `...`.
- **Удаление скроллбаров со скриншотов**: скрытие полос прокрутки на `html` (`document.documentElement`), `body` и внутренних контейнерах, а также ограничение ширины захвата по `clientWidth`.
- **Нативное High-DPI масштабирование и естественные отступы**: сохраняются боковые поля 16px и сбалансированный отступ над аватаркой, скрывается встроенная форма ответа («Post your reply») и нижняя полоса-разделитель (`border-divider`), убраны чёрные и пустые белые кадры.
- **Чистая панель действий без лишних иконок**: на скриншотах и записях видео скрываются наша кнопка камеры (`.tw-screenshot-btn`) и кнопки сторонних загрузчиков медиа (Media Harvest `.harvester` / `[data-testid="harvester-button"]` и др.), а нативные кнопки X остаются нетронутыми.

#### 3. Идеальная склейка веток диалога (Threads)
- **Единый цвет фона**: отключены hover-подсветки (`.hover:bg-hover-faint`, `pointer-events: none !important`), из-за которых родительский пост и комментарий отличались по оттенку фона.
- **Бесшовная линия треда (`sampleThreadLineColor`)**: цвет вертикальной полосы считывается напрямую из пикселей родительского поста (`RGB(38, 38, 38)` в тёмной теме и соответствующие цвета в Dim/Light) с точным стыком в 1px и скруглённым концом (`lineCap = 'round'`), без смены оттенка и ступенек.
- **Корректный захват веток снизу**: добавлен флаг `reachedOrigin` в `captureThread()`, чтобы ветка не обрывалась раньше выбранного комментария ниже основного поста.

#### 4. Стабильная запись видео и GIF
- **Устранено зависание на «Capturing post layout»**: добавлены строгие таймауты для фоновых IPC-запросов (`sendBackgroundMessage`) и внешних API (`fetchWithTimeout` в `background.js`), лимит ожидания медиа 2000 мс и поддержка плеера 2026 (`[data-press-control]`, оверлеи Base UI).
- **Сохранён интерфейс постов на видео**: исправлен слишком широкий селектор `[class*="xt-"]`, скрывавший Tailwind-классы текста (`text-primary`, `text-secondary` и т.д.).
- **Многострочные субтитры и HiDPI**: исправлено разбиение строк субтитров (`/\r?\n/`) в `drawSubtitlesOnCanvas()` и нормирован масштаб `videoScale` для HiDPI/Retina-экранов без двойного увеличения.

#### 5. Исправление дублирования кнопок и оптимизация
- **Устранено размножение кнопок камеры на quote-постах с медиа**: из поиска панели действий исключён `data-engagement-action="media"`, отфильтрованы вложенные цитаты в `getAllTweetElements()`, а `injectButtonIntoTweet()` гарантирует не более одной кнопки на панель действий.
- **Оптимизация и защита от гонок**: блокировка одновременного захвата (`isScreenshotInProgress`), пауза `MutationObserver` во время съёмки, ускорение `preparePageForCapture()` и `findAncestorWithVideo()`, закрытие модального просмотра по `Escape`, отложенная очистка Blob URL и исправление обработки `chrome.runtime.lastError` в `background.js` и `popup.js`.

---

<a name="english"></a>
## English

Major release adapting the extension to the 2026 X/Twitter layout (Tailwind CSS + Base UI), fixing screenshot, thread stitching, and video recording issues, and improving overall performance and stability.

### Highlights (v1.2.3 → v1.4.1)

#### 0. New in v1.4.1 (2026-12-28)
- **Fixed Quote-Crop Reply Leak & Excluded Quote-Card Carousels**: cropping a quote (`50%`/`75%`/`Text`) no longer leaks replies below the post into the screenshot, and `"Expand carousel"` now applies only to the post's own carousel (ignoring nested quote cards).
- **Hidden `"Rate this translation"` & Fixed Photo-Only Video Detection**: hides `"Rate this translation: 👍 👎"` rows during capture and stops photo-only posts from falsely showing `"Subtitles on video"` / `"Record video / GIF"`.
- **Smarter Two-Column Menu**: stays single-column when only 1 option toggle is present (avoiding an empty right half), switching to 2 columns only when 2+ toggles or a quote crop slider are shown.
- **Exact Thread Stop Boundary**: `captureThread()` and `countThreadTweets()` now stop cleanly at the opened/clicked post without pulling in stray self-replies below the focal tweet.

#### 0.1. v1.4.0 (2026-12-26)
- **Experimental Photo Carousel Expansion (`EXP`)**: toggle in popup settings and inline inside carousel tweet menus expands all 2, 3, 4+ images from X 2026 horizontal carousels using Justified Row Layout (equal row heights, zero black voids, centered 7th/trailing photo) without arrows or feed-row overlap.
- **Two-Column Compact Tweet Menu**: new toggle in settings splits the post dropdown into 2 side-by-side columns so it fits cleanly on `1366×768` screens.
- **Seamless Tall-Post Slicing & Date Capture**: eliminated 1px subpixel seams between vertical slices and guaranteed bottom date-row capture under tall 5+ photo carousels.

#### 0.1. v1.3.9 (2026-12-26)
- **Sharper Long Threads + `4x Max` (~2400px) Mode**: hides X's left navigation rail and right sidebar during capture to prevent 600px column squeezing at high zoom, fixes absolute zoom & HiDPI math (`applyCaptureZoom`), and removes double PNG encoding in thread stitching.
- **Hidden Translation Badges**: cleanly removes `"Show translation"`, `"Translated from ..."`, `"Show original"`, localized Russian variants, and the auto-translation gear icon from tweets, threads, and quote cards.

#### 1. Full 2026 X/Twitter Layout Support
- **Universal Tweet & Action Bar Resolution**: supports both legacy `article[data-testid="tweet"]` and the new 2026 `article`, `.x-engagement-button`, `[data-engagement-action]`, `.x-middot-group`, and `li[data-index]` hierarchy.
- **Accurate Snowflake Metadata**: extracts exact timestamps from 64-bit Twitter Snowflake status IDs without being overwritten by quoted post `<time>` tags in `getTweetMeta()`.
- **Button Support Across All Surfaces**: restored screenshot button injection on quote tweets, replies, comments, and timelines (including Likes feed).

#### 2. Clean High-Resolution Screenshots (Single & Thread)
- **Compositor Frame Sync (`waitForVisualCommit`)**: fixed a paint/compositor race where `"Preparing screenshot..."` toasts, sticky `<- Post` headers, `Follow`, `Grok`, and `More` buttons leaked into final captures.
- **Scrollbar Removal**: hides scrollbars across `html` (`document.documentElement`), `body`, and inner containers during capture, and clamps `captureWidth` within `clientWidth`.
- **High-DPI & Clean Framing**: preserves natural 16px horizontal gutters and balanced top avatar spacing, hides inline reply composers (`Post your reply`) and bottom dividers (`border-divider`), and eliminates solid black or blank white captures.
- **Clean Action Bars**: hides both `.tw-screenshot-btn` and third-party media downloaders (Media Harvest `.harvester` / `[data-testid="harvester-button"]`, etc.) from screenshots and recordings while keeping native X buttons intact.

#### 3. Seamless Thread Stitching
- **Uniform Background**: disables hover/active tints (`.hover:bg-hover-faint`) during capture so parent and reply tweets match seamlessly.
- **Uniform Connector Line (`sampleThreadLineColor`)**: samples the exact rendered thread line color from the parent tweet canvas and bridges it to the child avatar with a rounded cap and 1px seam overlap, eliminating two-tone color shifts.
- **Full Reply-Down Thread Capture**: added `reachedOrigin` tracking in `captureThread()` so capturing a thread from a reply below the focal post doesn't stop early.

#### 4. Reliable Video & GIF Recording
- **Fixed "Capturing post layout" Hang**: bounded background IPC (`sendBackgroundMessage`) and external API fetches (`fetchWithTimeout`), added 2000ms clean-video timeout fallback, and updated 2026 video player overlay cleanup (`[data-press-control]`, Base UI triggers).
- **Preserved Post UI**: fixed over-broad `[class*="xt-"]` selector that previously hid Tailwind text classes (`text-primary`, `text-secondary`, etc.) during recording.
- **Subtitles & HiDPI Scaling**: fixed Unix `\n` multi-line subtitle splitting in `drawSubtitlesOnCanvas()` and normalized `videoScale` against CSS base width to prevent double-scaling on HiDPI displays.

#### 5. Deduplication & Performance Optimizations
- **Fixed Duplicate Camera Buttons on Quote Posts with Media**: excluded `data-engagement-action="media"` from action bar detection, filtered nested quote `<article>` elements in `getAllTweetElements()`, and enforced strict per-bar button deduplication in `injectButtonIntoTweet()`.
- **Concurrency & Speed**: added `isScreenshotInProgress` guard, suspended `MutationObserver` scans during capture, optimized `preparePageForCapture()` and `findAncestorWithVideo()`, added `Escape` key closing for modal previews, delayed `URL.revokeObjectURL()` cleanup, and fixed `chrome.runtime.lastError` handling in `background.js` and `popup.js`.
