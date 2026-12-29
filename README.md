# Чат (Slack)

[Открыть чат на Railway](https://hexlet-chat-production-da18e9c1.up.railway.app/)

[![hexlet-check](https://github.com/valeriapikul/frontend-project-12/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/valeriapikul/frontend-project-12/actions)

Напишите real-time приложение на React, используя AJAX, REST, websockets, React (с хуками) + Zustand + TanStack Query + @mantine/form

Учебный проект Хекслета: https://ru.hexlet.io/programs/frontend
Как это должно работать: https://files.hexlet.app/a/ose685


## Стек

- JavaScript

## Установка

Нужны Node.js 22.12+ и npm.

```bash
git clone https://github.com/valeriapikul/frontend-project-12.git
cd frontend-project-12
npm ci
```

## Использование

1. Соберите приложение в `dist` командой `make build` или `npm run build`.
2. Выполните `make start` или `npm start`.
3. Откройте [чат](http://localhost:5001).

Для разработки оставьте сервер запущенным и выполните `npm run dev` во втором терминале.
Vite проксирует запросы к API и Socket.IO на порт 5001.

## Развёртывание на Railway

Railway устанавливает зависимости автоматически. В настройках сервиса `hexlet-chat` указаны две команды:

- **Build Command** — `npm run build` собирает приложение в `dist`.
- **Start Command** — `npm start` запускает сервер, который раздаёт файлы из `dist`.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.

## Мониторинг ошибок

Для Sentry или Bugsink задайте публичный DSN проекта в `VITE_SENTRY_DSN`.
Локально добавьте переменную в `.env.local` и перезапустите Vite.
На Railway добавьте её во вкладке **Variables** сервиса `hexlet-chat` и запустите новую сборку. Без DSN отправка отключена.

Для проверки откройте чат и выполните в консоли браузера
`setTimeout(() => { throw new Error('Hexlet Chat monitoring test') }, 0)`.
Найдите событие в Issues и проверьте окружение `production`.
