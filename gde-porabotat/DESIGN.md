---
version: alpha
name: gde-porabotat
description: "Редакционный монохромный интерфейс личного списка мест для работы: крупная сжатая типографика, волосяные линии, один синий акцент."
colors:
  primary: "#111111"
  background: "#F2F0EB"
  surface: "#FFFFFF"
  muted: "#6B6B6B"
  line: "#D9D5CB"
  accent: "#2F45E0"
  accent-hover: "#2236B8"
  accent-soft: "#E7EAFB"
  danger: "#B3392F"
typography:
  display-xl:
    fontFamily: Oswald, Impact, sans-serif
    fontSize: 96px
    fontWeight: 700
    lineHeight: 0.85
    letterSpacing: -0.02em
  display-lg:
    fontFamily: Oswald, Impact, sans-serif
    fontSize: 64px
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: -0.01em
  display-md:
    fontFamily: Oswald, Impact, sans-serif
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: 0
  body:
    fontFamily: Inter, Helvetica, Arial, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  body-sm:
    fontFamily: Inter, Helvetica, Arial, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: 0
  label:
    fontFamily: Inter, Helvetica, Arial, sans-serif
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.1em
  value:
    fontFamily: Inter, Helvetica, Arial, sans-serif
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: 0
motion:
  state-change: 120ms ease-out
  modal-fade: none
rounded:
  none: 0px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  4xl: 64px
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.primary}"
    padding: "40px 40px 96px"
    maxWidth: "1080px"
  header:
    borderBottom: "1px solid {colors.line}"
    paddingBottom: "{spacing.xl}"
  wordmark:
    fontSize: "96px"
    fontWeight: "700"
    lineHeight: "0.85"
    letterSpacing: "-0.02em"
    textTransform: "uppercase"
    color: "{colors.primary}"
  count-label:
    fontSize: "11px"
    fontWeight: "600"
    letterSpacing: "0.1em"
    textTransform: "uppercase"
    color: "{colors.muted}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
    fontSize: "12px"
    fontWeight: "600"
    letterSpacing: "0.08em"
    textTransform: "uppercase"
  button-primary-hover:
    backgroundColor: "#000000"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    border: "1px solid {colors.primary}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
  link:
    color: "{colors.accent}"
    textDecoration: "underline"
    textUnderlineOffset: "3px"
  link-hover:
    color: "{colors.accent-hover}"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    border: "1px solid {colors.line}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
    fontSize: "11px"
    fontWeight: "600"
    letterSpacing: "0.08em"
    textTransform: "uppercase"
  chip-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    border: "1px solid {colors.primary}"
  card:
    backgroundColor: "transparent"
    border: "1px solid {colors.line}"
    rounded: "{rounded.none}"
    padding: "20px"
  card-hover:
    border: "1px solid {colors.primary}"
  card-title:
    fontSize: "24px"
    fontWeight: "600"
    lineHeight: "1.05"
    color: "{colors.primary}"
  card-address:
    fontSize: "14px"
    color: "{colors.muted}"
  metric-label:
    fontSize: "11px"
    fontWeight: "600"
    letterSpacing: "0.1em"
    textTransform: "uppercase"
    color: "{colors.muted}"
  metric-value:
    fontSize: "15px"
    fontWeight: "500"
    color: "{colors.primary}"
  input:
    backgroundColor: "{colors.surface}"
    border: "1px solid {colors.line}"
    rounded: "{rounded.none}"
    padding: "10px 12px"
    fontSize: "16px"
    color: "{colors.primary}"
  input-focus:
    border: "2px solid {colors.accent}"
  modal:
    backgroundColor: "{colors.background}"
    border: "1px solid {colors.primary}"
    rounded: "{rounded.none}"
    padding: "32px"
    maxWidth: "560px"
  overlay:
    backgroundColor: "{colors.primary}"
    opacity: "0.6"
  empty-state:
    border: "1px dashed {colors.line}"
    padding: "48px"
    textAlign: "center"
  danger-link:
    color: "{colors.danger}"
    textDecoration: "underline"
---

## Источник истины

- `PRD.md` — функциональная спецификация: сценарий, тексты, поля данных, хранение и проверки. Визуальные решения из PRD не выводятся.
- `DESIGN.md` (этот файл) — единственный рабочий источник визуального стиля.
- `DESIGN.pdf` — исторический референс; используется только для motion, tone of voice и уточнения состояний кнопок/чипов. При расхождении с этим файлом побеждает этот файл.
- Значения палитры из PDF (`#0044FF`, `#F7F6F3`, `#1A1A1A` и др.) не применяются: действует палитра ниже.

## Overview

Интерфейс — редакционная полоса, а не дашборд. Главный инструмент — типографика: крупный сжатый заголовок, мелкие прописные лейблы с разрядкой, волосяные линии. Цвет почти отсутствует: тёплый светлый фон, чёрный текст, один синий акцент для ссылок и интерактивных подсказок. Никаких фотографий, иллюстраций и декоративных иконок: приложение живёт за счёт текста и сетки.

Тон: спокойный, «печатный», без дружелюбных скруглений и теней. Плотность средняя: список читается как каталог, а карточка места — как словарная статья.

## Colors

- `primary` `#111111` — весь основной текст, заголовки, обводки, главная кнопка. Не чисто чёрный, чтобы не резал глаз на тёплом фоне.
- `background` `#F2F0EB` — фон страницы и модалок.
- `surface` `#FFFFFF` — только поля ввода и подложки, которым нужно отделиться от фона.
- `muted` `#6B6B6B` — адреса, лейблы, второстепенные подписи.
- `line` `#D9D5CB` — волосяные разделители и рамки в спокойном состоянии.
- `accent` `#2F45E0` — ссылки, значения метрик в карточке, активные акценты. Не для фонов и не для крупных заливок.
- `accent-hover` `#2236B8` — только ховер ссылок.
- `accent-soft` `#E7EAFB` — редкий фон выделения (фокус, подсветка строки).
- `danger` `#B3392F` — только удаление.

Правило: на экране не больше одного акцентного цвета. Метрики не кодируются цветом (никаких зелёных «хорошо» и красных «плохо»). Акцент не используется как фон: активный чип остаётся тёмным (`primary`), синий зарезервирован для ссылок, фокуса и значений метрик.

## Typography

- Дисплей — Oswald, вес 600–700, только заглавные, интерлиньяж 0.85–1.05, отрицательный трекинг на крупных кеглях. Вордмарк «ГДЕ ПОРАБОТАТЬ» — 96 px на десктопе, `clamp(48px, 11vw, 96px)` на узких экранах.
- Заголовки модалок и названия секций — Oswald 24–32 px, заглавные.
- Названия мест в карточках — Oswald 24 px, **обычный регистр**, без капса: длинные русские названия капсом нечитаемы.
- Основной текст — Inter 16 px / 1.5; адреса и часы — Inter 14 px, `muted`.
- Лейблы метрик — Inter 11 px, 600, `letter-spacing: 0.1em`, заглавные.
- Значения метрик — Inter 15 px, 500, обычный регистр.
- Ссылки — Inter 15 px с подчёркиванием, цвет `accent`.
- Курсив, рукописные и «дружелюбные» шрифты не используем.
- Oswald и Inter подключаются с кириллицей; при недоступности — системные `Impact` и `Helvetica/Arial`. Новых npm-зависимостей для шрифтов не добавляем.

## Layout

- Базовая сетка — 4 px; шаги 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64.
- Контейнер: максимум 1080 px, боковые отступы 40 px на десктопе, 20 px до 640 px.
- Компоновка сохраняется согласованной с текущей реализацией: сетка карточек, а не одна колонка 800 px из PDF.
- Первый экран — «Вход»: колонка до 560 px по центру окна, без списка, фильтров и шапки. Вордмарк, подзаголовок, подсказка с вымышленными данными, поля и кнопка. Текст не выравнивается по ширине.
- Шапка списка (только после входа): вордмарк слева, справа счётчик, почта, кнопки «Выйти» и «+ Добавить»; снизу линия `1px line`.
- Сетка карточек: `repeat(auto-fill, minmax(300px, 1fr))`, зазор 16 px. Карточки без фона, только рамка.
- Внутри карточки: название, адрес, затем блок метрик 2×2 с волосяными линиями сверху, затем часы. Цена — в правом верхнем углу карточки, обычным текстом.
- Модалка: ширина до 560 px, отступ 32 px, по центру, поверх затемнения 60 %.
- Формы: поля в одну колонку, пары «шкала + шкала» — в две колонки на десктопе, в одну на мобильном.
- Пустые состояния: пунктирная рамка, по центру, много воздуха.

## Elevation & Depth

Глубины нет. Никаких теней, размытий и градиентов. Модалка отделяется только затемнением фона и рамкой 1 px. Ховер меняет цвет рамки или текста, но не поднимает элемент и не масштабирует его.

## Motion

- Разрешена только смена цвета за ~120 ms. Fade-появление модалки, slide, scale и transform не используются: это осознанное отличие от `DESIGN.pdf`.

## Shapes

- Скруглений нет: `0px` у карточек, полей, модалок, бейджей.
- Исключений нет: `0px` у кнопок и чипов тоже; `border-radius > 0` запрещён.
- Круглые стикеры и бейджи из образца не переносим — в продукте нет соответствующей функции.
- Линии — строго 1 px.

## Components

**Вход (первый экран).** Вордмарк `display-xl` капсом, подзаголовок — Inter 14 px, `muted`, отступ 24 px. Подсказка с вымышленными данными — Inter 14 px, `muted`; сами данные выделены `primary` и полужирным. Поля «Электронная почта» и «Пароль» — как `input` формы. Ошибка — `field__error`, кнопка «Войти» — `button-primary`; в проверке кнопка неактивна и показывает «Проверяем…». Внизу — примечание 12 px `muted`: это демонстрация входа, а не защита данных. Мест и фильтров на экране нет.

**Шапка.** Показывается только после входа. Вордмарк `display-xl` капсом, под ним/рядом счётчик «8 МЕСТ» стилем `label`. Подзаголовок «Личный список мест для работы» — Inter 14 px, `muted`, отступ 24 px от нижней границы строки вордмарка (компенсирует `line-height: 0.85`). Почта — Inter 14 px, `muted`, усекается при нехватке места. Кнопки «Выйти» — `button-ghost`, «+ Добавить» — чёрная с прямыми углами, белый капс 12 px. Кнопки в шапке имеют уменьшенный горизонтальный отступ 16 px, чтобы поместиться рядом со счётчиком.

**Фильтры.** Чипы — прямоугольники с рамкой `line`, капс 11 px; активный — заливка `primary`, белый текст. Поиск — поле без скругления, рамка `line`, фокус — 2 px `accent`.

**Карточка места.** Рамка `line`, без фона, без тени; ховер — рамка `primary`. Название — `card-title` обычным регистром; адрес — `card-address`; блок из четырёх метрик (Wi-Fi, розетки, шум, загруженность) сеткой 2×2: лейбл капсом, значение обычно; часы — мелким `muted`. Бейджи метрик: подпись `muted`, значение `primary` или `accent`; зелёный и красный как статусы не используются. Плитка целиком кликабельна, фокус — 2 px `accent` с отступом 2 px.

**Модалка места.** Рамка `primary` 1 px, фон `background`, заголовок Oswald капсом, строки «лейбл — значение» с линиями `line`, ссылка «Открыть на карте» — `link` с подчёркиванием. Кнопки: «Редактировать» — чёрная с прямыми углами, «Удалить» — `danger-link`, «Закрыть» — ghost.

**Форма.** Поля `input` на белом, без скругления; ошибки — 12 px цветом `danger`, без иконок; подписи полей — `label` капсом; кнопки внизу: «Сохранить» — чёрная с прямыми углами, «Отмена» — ghost.

**Пустые состояния.** Заголовок Oswald капсом, текст `muted`, кнопка чёрная с прямыми углами.

## Do's and Don'ts

- **Do** держать один акцент — синий; всё остальное чёрное, серое и фон.
- **Do** использовать капс только для заголовков, лейблов и кнопок.
- **Do** разделять блоки линиями 1 px, а не тенями и отступами-«карточками».
- **Do** оставлять названия мест и адреса в обычном регистре.
- **Do** проверять контраст: `primary` и `muted` на `background`, `accent` на `background`.
- **Don't** добавлять скругления, тени, градиенты, размытия.
- **Don't** использовать фотографии, иллюстрации, emoji и декоративные иконки.
- **Don't** красить метрики в зелёный/красный и вводить цветовые статусы.
- **Don't** центрировать абзацы текста и выравнивать по ширине.
- **Don't** анимировать подъём, масштаб и прозрачность; допустима смена цвета 120 мс.
- **Don't** подключать дополнительные UI-библиотеки и CSS-фреймворки; единственная разрешённая библиотека — Mantine (см. раздел «Реализация»).
- **Don't** копировать цвета, размеры и движения из `DESIGN.pdf` в обход этого файла.
- **Don't** переносить из образца навигацию Explore/Leaderboard/About, iPhone-бету, шеринг, фото, поля Laptops/Calls. Вход из образца не копируется: текущий экран входа собран из токенов этого файла.

## Реализация

- Библиотека компонентов: Mantine 9.8.2 + `@mantine/hooks` 9.8.2. Tailwind, Emotion и дополнительные UI-библиотеки не добавляются.
- Токены этого файла задаются в `MantineProvider` и CSS-переменных `--mantine-*`; `--mantine-radius-default: 0`, тени и transform отключены.
- Функции, тексты, сценарий и данные в `localStorage` (`workplaces.v1`) при стилизации не меняются.
- Текущее состояние (22.11.2026): стиль применён чистым CSS без UI-библиотеки; Mantine — следующий этап по отдельному плану.
- Экран входа и его состояния оформлены теми же токенами без библиотек: сервисы, письма и Google OAuth не подключаются, данные вымышленные. Это имитация интерфейса, а не защита данных.

## Статус планов

- План доработок от 22.11.2026 — **ВЫПОЛНЕН**.
- Применение `DESIGN.md` без библиотек — **ВЫПОЛНЕНО** (22.11.2026), включая исправление отступа подзаголовка в шапке и экран входа.
- Mock-вход как первый экран — **ВЫПОЛНЕНО** (22.11.2026), без внешних сервисов и без реальной проверки учётных данных.
- Переход на Mantine 9.8.2 — **НЕ НАЧАТ**, ожидает отдельной сессии и согласования.

## Применение

- `LoginScreen` — `page`, `wordmark`, `input`, `label`, `button-primary`, `field__error`; первый экран без мест.
- `App` — `page`, `header`, `wordmark`, `count-label`; шапка и счётчик после входа.
- `Filters` — `input`, `chip`, `chip-active`, `label`.
- `PlaceCard` — `card`, `card-title`, `card-address`, `metric-label`, `metric-value`.
- `PlaceModal` — `modal`, `link`, `button-primary`, `button-ghost`, `danger-link`.
- `PlaceForm` — `input`, `input-focus`, `label`, `button-primary`, `button-ghost`.
- `Modal` — `overlay`, `modal`.
