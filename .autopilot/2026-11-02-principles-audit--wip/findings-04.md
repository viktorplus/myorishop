# Находки T04 — функциональный стиль (вердикт агента: в основном)

Перепроверено оркестратором 2026-11-02: `.commit()` — 36 в 17 файлах app/services, 1 в app/routes (sync.py); reports.py:140-156 смешивает запрос и агрегацию.

STRENGTHS: append-only журнал, единственный путь записи record_operation, остатки — проекция compute_stock (ledger.py:145-149,260-264); флаг commit=False для многострочных операций, один commit в конце (ledger.py:143,151-154,255-256; sales.py:346-386); чистое ядро core.py: to_cents, format_cents, rub_suggestion, format_money, format_ru_date, date_input_value, local_day_bounds_utc, business_date_bounds (core.py:28,49,84,130,140,164,268,308), ≈17 из 18 def чистые; frozen dataclass для value-objects (update.py:53,253; sync_client.py:60; sync.py:83; merge.py:121); разбор формы возвращает (result, errors) (sales.py:128,148-154); 0 мутабельных аргументов по умолчанию; 0 lru_cache; rollback на краю в маршрутах (sales.py:431, finance.py:247).

FINDINGS:
- T04-01 средняя эффекты на краях: commit внутри сервисов (36/17 файлов) против 1 в маршрутах; флаг commit=False только в части сервисов, нет у users/warehouses/catalog/devices/settings/customers. users.py:95,114,124,142,180; warehouses.py:163,195,205,246; catalog.py:349,362,382,392; devices.py:88,120,146. Fix: commit: bool = True по образцу ledger.py:143 или единый перенос commit в маршрут. M
- T04-02 средняя скрытые входы: record_operation читает settings.device_id, settings.display_tz, contextvar автора, часы utcnow_iso(), new_id(). ledger.py:220,232-234,244; core.py:345-360 (5 мест дублируют datetime.now(ZoneInfo(settings.display_tz))). Fix: свести к core.local_today_iso(tz); now/id необязательными параметрами. S
- T04-03 средняя расчёт отделён от БД: агрегация прибыли/возвратов внутри sales_profit_report вместе с запросом; record_sale_basket смешивает валидацию, session.get и запись. reports.py:81-195; sales.py:128-340. Fix: чистая aggregate_sales(rows) -> totals после session.execute. M
- T04-04 низкая изменяемые аккумуляторы и нетипизированные dict с ORM-объектом внутри как контракт с шаблоном. reports.py:145-175,87,195; sales.py:148,156,265-272. Fix: frozen dataclass/NamedTuple ProductSalesRow, SalesTotals. M
- T04-05 низкая глобальное состояние: _LAST_CHECK через global (update.py:72,181-238), _buckets (rate_limit.py:23,37-53). Fix: инкапсулировать с инжектируемым now, или задокументировать. S
- T04-06 низкая скрытые входы: 55 обращений settings./os.environ/get_settings() в 18 файлах services; core.py уже принимает tz_name явно — непоследовательно. Fix: новые расчёты получают tz/currency параметром. S

ACCEPTABLE: ORM изменяем по природе, SQL-инкремент проекции (ledger.py:250-254); журнал + проекция как event-sourcing; use-case-сервис как граница транзакции (sales.py:386-389; returns.py:246-253); commit=False вместо Unit-of-Work; rate_limit как процессный кэш; модульные dict-константы.
STATS: commit 36 services / 1 routes; rollback ≈20 routes, ≈12 services; commit= флаг 22 вхождения в 10 файлах; clock/uuid в services 34 в 13 файлах; global 1; изменяемых модульных состояний 2; frozen dataclass 6.
