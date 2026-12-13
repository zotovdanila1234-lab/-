# Где поработать

Личный список мест для работы: фильтры по Wi-Fi, розеткам, шуму, цене и загруженности. Подробности — в [PRD.md](PRD.md).

## Запуск

```bash
pnpm install
pnpm dev      # http://127.0.0.1:5173
pnpm build    # проверка типов + production-сборка в dist/
```

## Вход и регистрация (Supabase)

Аутентификация работает через Supabase Auth: почта и пароль, подтверждение почты кодом из письма.

1. Скопируйте `.env.example` в `.env.local` и подставьте значения проекта Supabase:
   `VITE_SUPABASE_URL` (Project URL) и `VITE_SUPABASE_PUBLISHABLE_KEY` (Publishable key из
   Settings → API). `.env.local` не коммитится. Старое имя `VITE_SUPABASE_ANON_KEY` тоже работает.
2. В Supabase: Authentication → Providers → Email включён; для регистрации с кодом нужен
   включённый `Confirm email` и шаблон письма `Confirm signup` с `{{ .Token }}` (6-значный код).
3. В приложении: «Нет аккаунта? Зарегистрироваться» → почта и пароль → «Зарегистрироваться» →
   ввод 6-значного кода из письма. После подтверждения вход выполняется автоматически.
4. Уже подтверждённый аккаунт входит через «Войти».

Сессия Supabase хранится в браузере и переживает перезагрузку; «Выйти» её удаляет.

## Список мест в Supabase

Список хранится в таблице `public.places` (Supabase Postgres). Доступ — через `@supabase/supabase-js`
с сессией пользователя; RLS разрешает читать и менять только свои строки.

1. Один раз выполните `supabase/migrations/0001_places.sql` в Supabase → SQL Editor → New query → Run.
   Скрипт создаёт таблицу, индексы, RLS-политики, триггер `updated_at` и гранты для роли `authenticated`.
2. При первом входе приложение загружает места из базы. Если база пуста, места из старого
   `localStorage` (`workplaces.v1`) переносятся автоматически, а исходный ключ сохраняется как
   `workplaces.v1.migrated`.
3. Если переносить нечего, один раз добавляются 8 демо-мест; после удаления всех мест они не возвращаются.
4. Все изменения сразу сохраняются в базе и доступны на другом устройстве после входа в тот же аккаунт.

Ошибки базы показываются баннером с кнопкой «Повторить». Prisma и ORM не используются: это
браузерное приложение, а RLS уже ограничивает доступ на стороне Supabase.

## Публикация

Workflow `.github/workflows/deploy.yml` собирает приложение и публикует его на GitHub Pages при
каждом push в `main`. `vite.config.ts` использует относительные пути к ассетам, поэтому сборка
работает и в корне домена, и в подпапке репозитория.

1. Один раз включите Pages: GitHub → репозиторий → Settings → Pages → Build and deployment →
   Source: **GitHub Actions**. После первого успешного workflow сайт будет доступен по адресу
   `https://zotovdanila1234-lab.github.io/-/`.
2. В Supabase → Authentication → URL Configuration укажите этот адрес в **Site URL** и добавьте его
   в **Redirect URLs** (там же можно оставить `http://127.0.0.1:5173` для разработки).
3. GitHub Pages для приватного репозитория доступен только на платном плане. Если репозиторий
   приватный на Free, сделайте его публичным (секретов в коде нет: publishable-ключ Supabase
   предназначен для браузера, доступ ограничен RLS) или подключите Vercel/Netlify к папке
   `gde-porabotat`.
4. Чтобы зарегистрироваться мог любой человек, а не только участники проекта Supabase, подключите
   свой SMTP: Authentication → Emails → SMTP Settings (Resend, SendGrid и т.п.). Встроенный SMTP
   отправляет письма только на адреса участников проекта.

## Особенности окружения

- В системе нет глобального Node.js — используется встроенный рантайм DSH:
  `~/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin/node`, pnpm — `.../pnpm/bin/pnpm.mjs`.
  Пример запуска: `PATH="$(dirname <node>):$PATH" node <pnpm.mjs> dev`.
- В `pnpm-workspace.yaml` пакет `rollup` заменён на `@rollup/wasm-node`: нативный бинарник Rollup не загружается на этой машине (подпись кода не совпадает с hardened runtime у Node), а wasm-версия работает. Это не влияет на результат сборки.
- `esbuild` разрешён в `allowBuilds`, поэтому `pnpm install` не ругается на заблокированные build-скрипты.

## Структура

```
PRD.md                  — согласованный PRD
index.html              — точка входа Vite
src/main.tsx            — рендер
src/App.tsx             — состояние, фильтры, сортировка, модалки, экраны входа/регистрации
src/auth.ts             — вход, регистрация и сессия через Supabase Auth
src/lib/supabase.ts     — клиент Supabase из переменных окружения
src/places.ts           — загрузка и изменение мест в Supabase, перенос из localStorage
src/types.ts            — модель места и фильтров
src/seed.ts             — 8 реальных мест Москвы (метрики примерные)
src/storage.ts          — старое хранилище, метки переноса и регистрации
src/labels.ts           — подписи шкал и цен
src/components/         — LoginScreen, RegisterScreen, Card, Modal, Filters, PlaceForm
supabase/migrations/    — SQL-схема таблицы places, RLS, гранты, триггер
src/styles.css          — минимальная вёрстка
```
