# Оплата и скачивание Testosterone Saturator

## Поток

1. Покупатель открывает `order.html`, вводит email и нажимает оплату.
2. `api/cardlink-create.js` создает счет в Cardlink и возвращает ссылку оплаты.
3. Сайт переводит покупателя на Cardlink.
4. После успешной оплаты Cardlink отправляет покупателя POST-запросом на `/api/cardlink-success`.
5. Сервер проверяет подпись Cardlink, записывает покупку в Supabase, логинит покупателя по email и переводит в `account.html`.
6. В кабинете покупатель видит купленные плагины и кнопки Windows, macOS и Linux.
7. Через месяц покупатель открывает `login.html`, вводит тот же email, получает письмо с magic-link от `soundpartners@yandex.com` и снова попадает в кабинет.
8. `/api/download` проверяет аккаунт и покупку в базе, потом переводит на нужный установщик в `releases/`.

Важно: на Vercel нельзя надежно проксировать большие установщики через serverless-функцию, потому что файлы больше лимита ответа функции. Поэтому текущая схема защищает кнопку скачивания и скрывает файлы за непредсказуемыми именами, но ссылка на сам файл после скачивания технически может быть передана другому человеку. Для строгой защиты файлов нужен private storage с временными signed URL: S3, Cloudflare R2, Vercel Blob или отдельный backend.

## Что настроить в Cardlink

В кабинете Cardlink для магазина укажи адреса сайта:

- Success URL: `https://your-domain.com/api/cardlink-success`
- Fail URL: `https://your-domain.com/api/cardlink-fail`
- Result URL / Postback URL: `https://your-domain.com/api/cardlink-result`
- Если есть выбор метода, для Success/Result поставь `POST`.

## Переменные Vercel

Добавь в Vercel Project Settings -> Environment Variables:

- `CARDLINK_API_TOKEN` - API токен из Cardlink.
- `CARDLINK_SHOP_ID` - ID магазина из Cardlink.
- `CARDLINK_AMOUNT` - `499`.
- `CARDLINK_CURRENCY` - `RUB`.
- `DOWNLOAD_SECRET` - длинная случайная строка для подписи доступа к скачиванию.
- `SITE_ORIGIN` - полный домен сайта, например `https://testosterone-saturator.vercel.app`.
- `SUPABASE_URL` - URL проекта Supabase.
- `SUPABASE_SERVICE_ROLE_KEY` - service role key Supabase. Не anon key.
- `SMTP_HOST` - `smtp.yandex.com`.
- `SMTP_PORT` - `465`.
- `SMTP_USER` - `soundpartners@yandex.com`.
- `SMTP_PASS` - пароль приложения Яндекса.
- `MAIL_FROM` - `soundpartners <soundpartners@yandex.com>`.

## Supabase

1. Создай проект Supabase.
2. Открой SQL editor.
3. Выполни файл `SUPABASE.sql`.
4. Скопируй `Project URL` в `SUPABASE_URL`.
5. Скопируй `service_role` key в `SUPABASE_SERVICE_ROLE_KEY`.

`service_role` ключ хранится только в Vercel env, в браузер он не попадает.

## Почта Яндекса

Для отправки писем используется `soundpartners@yandex.com` через SMTP:

- host: `smtp.yandex.com`
- port: `465`
- SSL: включен
- username: `soundpartners@yandex.com`
- password: пароль приложения Яндекса

Если хочешь использовать не API-создание счета, а уже готовую постоянную платежную ссылку Cardlink, вставь ее в `site-config.js` -> `checkout.directPaymentLink`. При этом Success URL в Cardlink все равно должен вести на `/api/cardlink-success`, иначе сайт не узнает, что оплата прошла.

## Личный кабинет

Кабинет уже рассчитан на несколько будущих продуктов: каждая покупка записывается строкой в `purchases` с `product_slug`. Когда появится новый плагин, нужно добавить его в `PRODUCT_CATALOG`, карту файлов и Cardlink checkout для нового `product_slug`.
