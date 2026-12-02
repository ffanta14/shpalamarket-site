# ШпалаМаркет — сайт продажу будівельних шпал

## Що де змінювати

| Що | Файл |
|---|---|
| Товари: назви, ціни, розміри, опис, наявність, фото | `shared/catalog.ts` |
| Телефон, Viber, Telegram, e-mail, адреса, графік, тексти про доставку й оплату | `shared/site.ts` |
| Фотографії | `client/public/images/` (імʼя файлу вказується в `shared/catalog.ts`) |
| Фото на першому екрані | `HERO_IMAGE` у `client/src/pages/Home.tsx` |
| Кольори та шрифти | `client/src/index.css` (змінні на початку файлу) |

Щоб додати товар — скопіюйте один блок `{ ... }` у `PRODUCTS` у `shared/catalog.ts`, змініть `id` (латиницею, без пробілів), назву, ціну та фото.

## Куди приходять замовлення

Кнопки «Надіслати замовлення» і «Передзвоніть мені» відправляють заявку на сервер (`server/orders.ts`). Сервер надсилає її:

1. **У Telegram** — якщо задані змінні середовища `TELEGRAM_BOT_TOKEN` і `TELEGRAM_CHAT_ID`.
   - Створіть бота через @BotFather і скопіюйте токен.
   - Напишіть боту будь-що, потім відкрийте `https://api.telegram.org/bot<ТОКЕН>/getUpdates` — там буде `chat.id`.
   - Для групи: додайте бота в групу, `chat_id` групи починається з `-`.
2. **Сповіщенням власнику проєкту на Manus** — працює автоматично, якщо сайт розміщено на Manus.
3. **У таблицю `orders` бази даних** — резервна копія (потрібна `DATABASE_URL`, таблицю створює `pnpm db:migrate`).

Якщо сервер недоступний (наприклад, сайт опубліковано як статичний) або жоден канал не налаштовано, клієнт побачить готовий текст замовлення з кнопками «Надіслати у Viber», «Скопіювати текст» і номером телефону — заявка не загубиться.

Кошик зберігається в браузері клієнта, тож не зникає після оновлення сторінки.

## Запуск

- `pnpm install`, потім `pnpm dev` — локальна розробка (порт 3000).
- `pnpm build` і `pnpm start` — збірка та запуск з сервером (замовлення працюють повністю).
- `pnpm db:migrate` — створити таблиці в базі даних.

---

# Шпалify — шпалери для сильних інтер'єрів

React / Express / tRPC / Drizzle starter, adapted from the Sandbox web-db-user template.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.
- `pnpm check` / `pnpm test`: types and application tests.

Start with the Webdev skill's default-template guide. Platform login, storage, payments and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.
