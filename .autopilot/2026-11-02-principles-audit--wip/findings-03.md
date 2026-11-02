# Находки T03 — REST (вердикт агента: в основном)

STRENGTHS: множественные ресурсы и единый паттерн list/new/create/edit/update (customers.py:93-228, warehouses.py:81-195); /m/ зеркалит десктоп (main.py:284-297); GET не пишут доменные данные; 404 через HTTPException (customers.py:192,214,255; batches.py:26,66; warehouses.py:135; catalogs.py:95,109); PRG 303 (customers.py:185,272; products.py:280,389; warehouses.py:124,164; batches.py:86); HX-Redirect для HTMX (auth.py:36-39, products.py:397,403, warehouses.py:183); 422 + фрагмент единообразно (sales.py:450,570; receipts.py:283; transfers.py:263; finance.py:234; mobile_sales.py:186); sync API: 401+WWW-Authenticate (security.py:297-300), 429 (sync.py:105,219), 413 (sync.py:114), 400 (sync.py:124,228), 409 на схему впереди (sync.py:164-166); идемпотентный push по origin-UUID одной транзакцией (sync.py:150-165, offline.py:259, merge.py:155-157,386); лок на /sync/run (sync.py:300-301); /health (health.py:19).

FINDINGS:
- T03-01 средняя идемпотентность: POST /sales, /receipts, /transfers и /m/-зеркала без ключа идемпотентности; только hx-disabled-elt. sales.py:528, receipts.py:209, transfers.py:169, mobile_sales.py:510, mobile_receipts.py:247; sale_form.html:44, receipt_form.html:35, transfer_form.html:37. Fix: скрытый form_token uuid4 → уникальный ключ, при повторе — первый результат. M
- T03-02 низкая статус создания: продажа/приход → 200 с фрагментом, не 201. sales.py:640-650, receipts.py:209, mobile_sales.py:510. Fix: 201 или HX-Trigger. S
- T03-03 низкая редирект: RedirectResponse без status_code (307) в GET /products/new. products.py:197. Fix: 303. S
- T03-04 низкая именование: /finance/withdraw|deposit, /sales/customer-mode, /dictionary/missing/{id}/add, /settings/users/{id}/reset-password; /writeoff в ед. числе против /transfers, /returns. writeoffs.py:25-104, finance.py:199,283, sales.py:411,471, dictionary.py:166,184, users.py:89-145. Fix: конвенция в CLAUDE.md, переименование при следующей правке. M
- T03-05 низкая версионирование JSON API: /api/sync, /api/offline без /v1; версия только schema_version в батче. sync.py:85,189; offline.py:143,185. Fix: задокументировать schema_version или /api/v1. S
- T03-06 низкая форма ошибок: /api/sync — {"detail"}, /api/offline/login — {"error"}. offline.py:165,177. Fix: унифицировать. S
- T03-07 низкая GET с записью: /api/sync/pull → require_device → touch_last_used с commit. devices.py:114-120, sync.py:189. Fix: задокументировать как служебный эффект. S

ACCEPTABLE: удаление/изменение через POST (0 PUT/PATCH/DELETE; products.py:392-400, warehouses.py:167-195, users.py:89-120, devices.py:78); 422+HTML; HX-Redirect с 200/204; 204 на пустой lookup (sales.py:178,283; receipts.py:137; transfers.py:87); /sync/run всегда 200 (sync.py:289-300); мастера /m/*/step/*.
STATS: 167 маршрутов: GET 98, POST 69, PUT/PATCH/DELETE 0; 44 include_router; JSON-маршрутов 5; GET с доменной записью 0, служебной 1; POST create без ключа идемпотентности 5; 409 — 1 раз.
