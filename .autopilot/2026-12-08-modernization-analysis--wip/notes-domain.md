# Модель данных MyOriShop — заметки исследования (2026-12-08)

Только чтение кода; БД не открывалась, тесты не запускались. «В БД» = схема из Alembic-миграций (прод: `deploy/docker-entrypoint.sh:10` → `alembic upgrade head`); тесты строят схему через `create_all` (`app/db.py:27`).
Миграций 29 (`0001…0029`). Таблицы `ingest_batch` нет — `ExchangeBatch` только в памяти (`app/services/merge.py`).

## 1. Таблицы

| Таблица | Назначение | Ключевое | FK в БД / только в ORM | UNIQUE / CHECK / индексы |
|---|---|---|---|---|
| `products` (models.py:152) | карточка товара | code (nullable), name, category, 9 ценовых колонок (3 вида × RUB/UAH/EUR), low_stock_threshold, stale_days, quantity (кэш), deleted_at | — | частичный UNIQUE code WHERE deleted_at IS NULL :159 |
| `warehouses` (:209) | склад | name, address, currency, deleted_at | — | — |
| `active_catalog` (:237) | «текущий каталог», одна строка | number String(20), close_date | — | одна строка только сервисом |
| `batches` (:258) | партия товар×склад×лот | product_id, warehouse_id, expiry, price_cents, cost_cents, location, name, quantity (кэш), is_legacy | в БД оба | ix только product_id; **нет индекса warehouse_id** |
| `dictionary` (:299) | справочник код→название | code, name, catalogs JSON, rubric | — | UNIQUE code |
| `catalog_prices` (:327) | цены по выпускам каталога | year, number, code, consumer/consultant cents, points | — | UNIQUE(year,number,code) |
| `operations` (:358) | журнал товарных операций, append-only | type, product_id, qty_delta, unit_cost/price_cents, payload JSON, sale_id, batch_id, reverses_op_id, author_id, device_id, seq, created_at, business_date | в БД только product_id; sale_id/batch_id/author_id только ORM; reverses_op_id без FK | UNIQUE(device_id,seq); CHECK на type нет |
| `customers` (:453) | покупатель | name, surname, consultant_number, search_lc | — | без уникальности (A2) |
| `customer_contacts` (:478) | контакты | customer_id, kind, value | в БД | единственный CHECK схемы (:493) |
| `sales` (:514) | шапка чека | customer_id, created_by, author_id, device_id | customer_id в БД; author_id ORM | — |
| `cash_movements` (:540) | журнал денег, append-only | category, amount_cents ±, currency, sale_id, reverses_movement_id, author_id, device_id, seq | sale_id в БД; author_id ORM | UNIQUE(device_id,seq) |
| `users` (:614) | пользователь | login, role, password_hash, is_active | — | UNIQUE login; CHECK role нет |
| `user_warehouses` (:640) | склады оператора | PK(user_id, warehouse_id) | в БД | — |
| `device_tokens` (:655) | токен устройства (sync) | device_id, token_hash, user_id | user_id ORM | — |
| `sync_state` (:700) | состояние синхронизации клиента | — | — | id=1 по договорённости |

Append-only: триггеры SQLite `app/db.py:48-100`, PostgreSQL `0027:169-208`; UPDATE разрешён только `synced_at`.
Связи: Product/Dictionary/CatalogPrice — только строкой `code`. Возврат → продажа только через `payload["origin_op_id"]` (`returns.py:199`). Две половины перемещения не связаны (`transfers.py:257-273`).

## 2. Таблицы по модулям
Справочник: dictionary, catalog_prices, active_catalog, карточка products. Склад: warehouses, batches, user_warehouses, operations(receipt/writeoff/correction/transfer). Продажи: customers, customer_contacts, sales, operations(sale/return). Касса: cash_movements. Бухгалтерия: своих таблиц нет — всё на чтении. Платформа: users. Наследие: device_tokens, sync_state, device_id/seq/synced_at.
- [HIGH] `Product` = справочник + складской кэш + цены продажи; приход меняет цены карточки (`receipts.py:245-264`) → склад пишет в справочник.
- [HIGH] `Operation` — общая шина всех модулей, единственная запись через `ledger.record_operation` (`ledger.py:131`).
- [MED] `Sale` — только шапка: ни валюты, ни склада, ни суммы, ни business_date.

## 3. Остаток
Кэш `Product.quantity` и `Batch.quantity` = проекция `SUM(operations.qty_delta)`; меняется только в `ledger.py:250,254,308,313`.
- [MED] Сверка кэша с журналом не запускается регулярно (только из merge, `merge.py:44`).
- [MED] Два определения остатка: админ — `Product.quantity`, оператор — `SUM(Batch.quantity)` по своим складам (`batches.py:136-156`).
- [MED] Утечка: `corrections.lookup_prefill` отдаёт оператору общий остаток по всем складам (`corrections.py:176`).
- [MED] Гонка: `next_seq = MAX(seq)+1` (`ledger.py:118-128`, `finance.py:44-54`) при одном device_id на сервере → при параллельных запросах UNIQUE падает; проверки перепродажи без блокировки (`sales.py:265-283`). Насколько заметно — needs verification.

## 4. Деньги и касса
- Деньги — Integer копейки (PG int32: ≤ ~21,4 млн за сумму) [LOW].
- Валюта явно только в `Warehouse.currency` и `CashMovement.currency`; у партий и операций — неявная через склад (`reports.py:22-39`).
- [HIGH] Валюту склада с историей можно сменить (`warehouses.py:184-194`, `routes/warehouses.py:146-150`) → вся история склада задним числом в другой валюте.
- 9 ценовых колонок, курсы зашиты в код (`core.py:72-76`).
- **Кассы как сущности нет**: одна лента на валюту, баланс = SUM по валюте (`finance.py:246-257`); продажа кладёт одну сумму на чек (`sales.py:373-383`); категории — словарь в коде (`models.py:70-100`); нет способа оплаты, долга покупателя, касс по точкам.
- Приход не пишет движение денег; оплата поставщику — ручной расход `withdrawal_supplier`.
- [HIGH, решение владельца] Возможно двойное вычитание закупки из чистой прибыли: чистая = валовая (выручка − себестоимость) + расходы, куда входит `withdrawal_supplier` (`finance_reports.py:42`, `models.py:92-98`). Формула в трёх копиях: `routes/finance.py:95`, `routes/mobile_finance.py:88`, `dashboard.py:118`.
- [MED] `profit_cents` на главной: у админа чистая, у оператора валовая (`dashboard.py:107-118`).
- [MED] Списания/корректировки без себестоимости (`writeoffs.py:120-127`, `corrections.py:138-153`) — убыток от списаний в деньгах не посчитать.
- [LOW] `update_batch` перезаписывает «зафиксированные при приходе» цены партии (`batches.py:229-230`).

## 5. Журнал, сторно, задним числом
- `scripts/reset_business_data.py:77-95` снимает триггеры журнала — лазейка.
- Сторно не реализовано: `reverses_op_id`/`reverses_movement_id` нигде не пишутся.
- `business_date` nullable; отчёты по `COALESCE(business_date, substr(created_at,1,10))` (`reports.py:47-78`).
- «История» сортирует по created_at, фильтрует по business_date (`operations.py:42-45`, `306-341`).
- [MED] `Sale.author_id` не заполняется; `created_by` из `settings.operator_name`, а не из пользователя (`sales.py:327-333`).
- [MED] Лимит возврата по sale_id+product_id, возврат в партию исходной строки — при продаже из двух партий можно вернуть в одну больше проданного (`returns.py:67-76`).

## 6. Одно правило — несколько реализаций
1. Цена в форме продажи (партия → карточка) — 3 копии в маршрутах: `routes/sales.py:239-243, 339-345`, `routes/mobile_sales.py:402-406`; `sales.lookup_prefill` берёт только RUB (`sales.py:415`).
2. Себестоимость: Python `sales.py:355-359` и SQL `finance_reports.py:88-89`.
3. Выручка за вычетом возвратов: `reports.py:148-175` и `customers.py:417-433` — во второй **нет фильтра валюты** (рубли + гривны) [MED].
4. Удаление товара: `soft_delete_product` не проверяет остаток (`catalog.py:356-362`), `quick_delete_product` проверяет (`:379`); `restore_product` → 500 при занятом коде (`:386-392`).
5. Разбор срока годности: `batches.py:31-35, 211-217` и `receipts.py:54-73`.
6. `next_seq` в `ledger` и `finance`.
7. «Активный товар по коду» — 13 повторов в 10 файлах.
8. Остаток админа и оператора (п.3).
9. Каталог обозначается тремя способами: `"01_26"`, `(year, number)`, свободный текст; `active_catalog` в выборе цены не участвует (`pricing.py:20-36`).
10. Две классификации: `Product.category` и `Dictionary.rubric`.
11. ID склада по умолчанию захардкожен в `returns.py:38`.

## 7. Наследие синхронизации
Колонки device_id, seq, synced_at, ix_*_unsynced (на сервере synced_at всегда NULL — индекс бесполезен), sales.device_id; таблицы device_tokens, sync_state; код merge.py (702), sync.py, sync_client.py, devices.py, offline.py, routes/sync|offline|devices, app/device_id.py.
`seq` — второй ключ сортировки (`operations.py:43-45`, `finance.py:30`) — заменить, не просто удалить. UUID и is_legacy оставить.

## 8. Пробелы целостности
- [HIGH] Тесты (create_all, с FK) и прод (миграции, без части FK) — разные схемы; код признаёт партии на несуществующий склад (`sales.py:242-250`). Реальную схему на s1 — needs verification (`pg_dump --schema-only`).
- [HIGH] Перемещение и возврат не связаны ссылками — сторно «блоком» не на что опереть.
- [MED] Почти нет CHECK (type, знак qty_delta, category, currency, role, неотрицательность цен).
- [MED] Нет индексов: batches.warehouse_id, operations.type/created_at/выражение business_date, cash_movements.currency/business_date.
- [MED] Нет частичного UNIQUE legacy-партии.
- [MED] Нет шапки прихода (документа), нет связи с оплатой поставщику.
- [MED] payload `json`, не `jsonb`; reason_code в payload.
- [LOW] Время строкой String(32); Product.code nullable; у Customer нет мягкого удаления.
