# Находки T02 — SOLID (вердикт агента: в основном)

Перепроверено оркестратором 2026-11-02: условие `Product.code == code…` в маршрутах — 22 вхождения в 11 файлах (агент насчитал 19/8); `session.rollback()` в routes — 21; parse_exchange — merge.py:225-382 (~158 строк).

STRENGTHS: Session через Depends(get_session) во всех маршрутах, сервисы принимают session параметром (db.py:150-153, services/sales.py:118-119); сервисы не знают HTTP; реестры KIND_TO_MODEL/KIND_TO_FIELDS/RECORD_KINDS вместо if-цепочек (merge.py:51,68,81); типизированные доменные исключения (ledger.py:60, security.py:134, update.py:244); core.py — одна тема; launcher разделён на adapters/swap/__main__.

FINDINGS:
- T02-01 средняя DIP/SRP: 16 из 45 файлов routes ходят в ORM напрямую (session.scalars(select(...))); правило «активный товар по коду» продублировано 22 раза в 11 файлах. routes/sales.py:216,320; mobile_sales.py:287,330,372,458; writeoffs.py:60,85,135; products.py:193; auth.py:59. Fix: get_active_product_by_code(session, code) в services. S
- T02-02 средняя SRP/DRY: пары desktop/mobile обработчиков повторяют try/except-rollback-log-422 и сборку контекста. routes/sales.py:412-470 ↔ mobile_sales.py:147-210; sales.py:529-652 ↔ mobile_sales.py:511. Fix: общий хелпер выполнения сервиса и построитель контекста с параметром шаблона. M
- T02-03 средняя SRP: 21 rollback и 19 `except Exception: # noqa: BLE001` в маршрутах — управление транзакцией в HTTP-слое. sales.py:431,513,589; mobile_sales.py:169,559; writeoffs.py:160. Fix: один контекст-менеджер/декоратор или откат в сервисе. M
- T02-04 низкая SRP: крупные модули с 3-4 обязанностями: merge.py 702 (parse/apply/digest/serialize), sync_client.py 640, routes/sales.py 652, mobile_sales.py 596, customers.py 587, catalog.py 562. Fix: разделить merge.py при следующей правке. M
- T02-05 низкая ISP: параллельные списки codes/qtys/prices/batch_ids вместо списка строк; sale_create 12 параметров (routes/sales.py:529-543), register_sale 8 (services/sales.py:118-128). Fix: dataclass SaleLineInput. M
- T02-06 низкая DIP: SessionLocal() напрямую вне DI — main.py:88,111; routes/__init__.py:157; services/sync_client.py:34,599. Fix: session_factory параметром. S
- T02-07 низкая OCP: ветвление по op.type в reports.py:165,174; других длинных if/elif нет. Fix: таблица обработчиков при третьем типе. S

ACCEPTABLE: LSP — наследования почти нет, нарушений нет; нет ABC при одном потребителе (правило проекта); разные шаблоны desktop/mobile (решение mobile server-only); модульный engine (db.py:146); core.py — тематический набор утилит.
STATS: 45 файлов routes, 39 services, launcher 4 файла/722 строки, build_release.py 600 строк без замечаний; маршрутов с прямым select — 16/45; импортируют app.models 26/45.
