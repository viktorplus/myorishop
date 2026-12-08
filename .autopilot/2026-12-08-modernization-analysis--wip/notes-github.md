# Открытые проекты: склад, продажи, CRM, простая бухгалтерия — заметки (2026-12-08)

Собрано веб-исследованием 2026-12-08; звёзды — как на GitHub в этот день; каждое утверждение — по загруженной
странице или исходнику, иначе `needs verification`. Поисковые запросы — только общие темы.

## Проекты
| Проект | Репозиторий | ★ | Стек | Чем полезен |
|---|---|---|---|---|
| InvenTree | https://github.com/inventree/InvenTree | 8.1k | Django + DRF + React, PostgreSQL, MIT | тот же стек; деталь ↔ складская единица, сроки, блокировки, штрихкоды |
| ERPNext/Frappe | https://github.com/frappe/erpnext | 42.0k | Python/JS, Frappe | журнал движений + кэш, жизненный цикл документа, партии, инвентаризация, платежи |
| Odoo | https://github.com/odoo/odoo | 56.4k | Python | quant/move, FEFO, слои себестоимости, инвентаризация |
| Saleor | https://github.com/saleor/saleor | 23.6k | Django, GraphQL | остаток на складе, резерв, канал = одна валюта |
| Frappe Books | https://github.com/frappe/books | 5.0k | Vue/Electron/SQLite, в архиве | журнал движений из 9 полей, проводки генерирует документ |
| Akaunting | https://github.com/akaunting/akaunting | 10.4k | Laravel/Vue | касса «доход/расход + категория», перевод = 2 транзакции |
| Firefly III | https://github.com/firefly-iii/firefly-iii | 25.4k | PHP | двойная запись под простым интерфейсом |
| Beancount | https://github.com/beancount/beancount | 6.3k | текстовая двойная запись | правило «сумма проводок = 0», закрытие периода |
| Twenty | https://github.com/twentyhq/twenty | 62.0k | NestJS/React | составные поля телефонов/почт |
| Bigcapital, OpenBoxes | — | 4.3k / 940 | Node / Grails | не изучены глубоко — needs verification; пропускаем |

## Ключевые находки (со ссылками)
- **InvenTree** — Part (описание) / StockItem (экземпляр с количеством, местом, партией): https://docs.inventree.org/en/latest/stock/ .
  Анти-пример: остаток — поле строки, журнал — отключаемый аудит (https://docs.inventree.org/en/latest/stock/tracking/) — **не брать**.
  Блокировка строки + `409 Conflict` при занятой блокировке ~2 с: https://docs.inventree.org/en/latest/concepts/concurrency/ — **брать**.
  Сроки: срок в днях у товара по умолчанию, окно «stale», запрет продажи просрочки по умолчанию: https://docs.inventree.org/en/latest/stock/expiry/ — **брать**.
  Внутренний штрихкод `INV-SI123`: https://docs.inventree.org/en/latest/barcodes/internal/ — адаптировать (`B-<id>` партии).
  Роли View/Change/Add/Delete: https://docs.inventree.org/en/latest/settings/permissions/; «владелец» склада доступ не ограничивает — доступ к складам делаем сами. `/api/user/me/roles/` — брать.
- **ERPNext** — Stock Ledger Entry (`actual_qty`, `qty_after_transaction`, `valuation_rate`, `voucher_type/no`, `batch_no`, `posting_datetime`, `is_cancelled`; «Individual Stock Ledger Entry cannot be cancelled»; «Stock transactions before {0} are frozen»):
  https://raw.githubusercontent.com/frappe/erpnext/develop/erpnext/stock/doctype/stock_ledger_entry/stock_ledger_entry.py — адаптировать (~8 полей).
  Bin — кэш `(item, warehouse)`, пересчёт из последней записи; блокировки в файле не видно: https://raw.githubusercontent.com/frappe/erpnext/develop/erpnext/stock/doctype/bin/bin.py — брать идею + добавить блокировку.
  docstatus 0/1/2, проведённое не правится, исправление = отмена + копия: https://docs.frappe.io/framework/doctypes/docstatus , https://docs.frappe.io/erpnext/user/manual/en/edit-submitted-document — брать.
  Перемещение одним документом: https://docs.frappe.io/erpnext/user/manual/en/stock-entry ; инвентаризация задаёт факт, разницу проводит система: https://docs.frappe.io/erpnext/user/manual/en/stock-reconciliation — брать.
  Партии со сроком, «Shelf Life In Days», подбор FIFO/LIFO/Expiry, оценка по партии: https://docs.frappe.io/erpnext/user/manual/en/batch . Прайс-лист со своей валютой и сроком цены: https://docs.frappe.io/erpnext/user/manual/en/item-price .
  Payment Entry (Receive/Pay/Internal Transfer): https://docs.frappe.io/erpnext/user/manual/en/payment-entry — упростить (одна оплата ↔ одна продажа).
  Accounting Period запрещает документы за закрытый период: https://docs.frappe.io/erpnext/user/manual/en/accounting-period — брать как одну «дату блокировки».
- **Odoo** — `stock.quant` (товар×место×партия, `quantity`, `reserved_quantity`, блокировка `FOR NO KEY UPDATE SKIP LOCKED`): https://raw.githubusercontent.com/odoo/odoo/18.0/addons/stock/models/stock_quant.py .
  Инвентаризация «насчитано → разница → применить», подтверждение, если остаток изменился: https://www.odoo.com/documentation/18.0/applications/inventory_and_mrp/inventory/warehouses_storage/inventory_management/count_products.html — брать.
  FEFO `removal_date, in_date, id`: https://raw.githubusercontent.com/odoo/odoo/18.0/addons/product_expiry/models/stock_quant.py — брать как сортировку подсказки партии.
  `stock.valuation.layer` — у нас партия уже слой; анти-пример: проведённые движения можно удалить — у нас жёсткий запрет.
- **Saleor** — `Stock(quantity, quantity_allocated)` unique (warehouse, variant): https://raw.githubusercontent.com/saleor/saleor/main/saleor/warehouse/models.py ;
  `allocate_stocks` собирает все нехватки в одну ошибку: https://raw.githubusercontent.com/saleor/saleor/main/saleor/warehouse/management.py — брать приём «вернуть все нехватки разом»;
  «Channel belongs to a single currency»: https://docs.saleor.io/developer/channels/overview — склад задаёт валюту. Предзаказы удалены в 3.24 — не брать.
- **Frappe Books** — журнал 9 полей: https://raw.githubusercontent.com/frappe/books/master/models/inventory/StockLedgerEntry.ts — образец размера;
  `getPosting()` документа: https://raw.githubusercontent.com/frappe/books/master/models/baseModels/SalesInvoice/SalesInvoice.ts — нет проводки себестоимости (пробел, не копировать).
  Типы счетов: https://raw.githubusercontent.com/frappe/books/master/models/baseModels/Account/types.ts .
- **Akaunting** — Transaction (`type`, `account_id`, `paid_at`, `amount`, `currency_code`, `currency_rate`, `document_id`, `contact_id`, `category_id`): https://raw.githubusercontent.com/akaunting/akaunting/master/app/Models/Banking/Transaction.php ;
  Transfer = 2 связанные транзакции: https://raw.githubusercontent.com/akaunting/akaunting/master/app/Models/Banking/Transfer.php — брать для кассы.
- **Firefly III** — расход/доход/перевод, «Each transaction is stored twice»: https://raw.githubusercontent.com/firefly-iii/docs/main/docs/docs/explanation/financial-concepts/transactions.md .
  **Beancount** — «The sum of all the postings of a transaction must equal zero»; P&L = Income + Expenses за период: https://beancount.github.io/docs/the_double_entry_counting_method/ — как проверка корректности.
- **Twenty** — составные Phones/Emails/Address: https://docs.twenty.com/getting-started/core-concepts/data-model (из выдачи поиска, needs verification) — минимум: список контактов у клиента.
- **Штрихкод в браузере** — Barcode Detection API «experimental… not Baseline», только HTTPS, `ean_13`/`code_128`/`qr_code`: https://developer.mozilla.org/en-US/docs/Web/API/Barcode_Detection_API ; поддержка браузерами и запасная библиотека — needs verification.
- **Идемпотентность** — IETF `draft-ietf-httpapi-idempotency-key-header-09` (обн. 2026-11-21, не RFC): заголовок `Idempotency-Key`, другое тело → 422, параллельный повтор → 409: https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/ — брать.

## Простая бухгалтерия (G43) — вывод исследования
Гибрид: **касса — в одну запись с категориями** (как Akaunting); **прибыль — из документов склада и продаж**, не из кассы.
Двойная запись не нужна, оплата поставщику не попадает в прибыль дважды.

| Показатель | Расчёт |
|---|---|
| Выручка | сумма строк проведённых продаж за период, в валюте склада |
| Себестоимость проданного | Σ qty × себестоимость партии по строкам журнала «продажа» (партия = слой FIFO, FEFO-подбор даёт точную себестоимость) |
| Валовая прибыль | выручка − себестоимость |
| Потери | Σ qty × себестоимость по списаниям и отрицательной разнице инвентаризации |
| Чистая прибыль | валовая − потери − операционные расходы кассы (аренда, доставка, комиссии) |
| Стоимость склада | Σ остаток партии × себестоимость; на прошлую дату — по журналу |
| Оплата поставщику | расход кассы «закупка» со ссылкой на приход; **в прибыль не входит** (деньги → товар; расход — через себестоимость при продаже) |
| Переводы, обмен валют | две связанные строки кассы; в прибыль не входят |
| Движение денег | Σ строк кассы по категориям за период |
| Закрытие периода | дата блокировки: раньше неё проводить/отменять нельзя |

Переход к минимальной двойной записи (~10 счетов) — только если понадобятся долги поставщиков/клиентов как баланс. Тогда проводки генерирует документ, пользователь вводит только документы. Пересчёт выручки разных валют — решение владельца: отчёт по каждой валюте (рекомендация) или курс в документе.

## Принятое в новую версию (с учётом «Упрощений» сборки)
1. P3 — журнал движений по партиям, только добавление (UPDATE/DELETE запрещены в модели и админке): партия, склад, qty со знаком, себестоимость, тип документа, id документа и строки, дата проведения, автор.
2. P3 — кэш остатка партии (`qty`, позже `reserved_qty`) в той же транзакции под `select_for_update`; команда полного пересчёта; тест «кэш = сумма журнала»; 409 при занятой блокировке.
3. P1 — документы: **на сервере два состояния — проведён / отменён** (черновик живёт в телефоне — упрощение сборки вместо docstatus 0/1/2); отмена = обратные строки; исправление = отмена + новая копия со ссылкой.
4. P1 — идемпотентность: UUID документа от клиента + уникальный индекс + `Idempotency-Key` (422 при другом теле, 409 при параллельном повторе).
5. P2/P3 — партия: товар справочника + склад + срок + полка + себестоимость; срок в днях по умолчанию у товара.
6. P3 — FEFO-подсказка партии (`expiry, received_at, id`), запрет продажи просрочки (настройка), окно «скоро истекает».
7. P6 — себестоимость по партии, без скользящей средней и отдельной таблицы слоёв.
8. P3 — инвентаризация «насчитано → разница → провести» с проверкой, не изменился ли остаток.
9. P3 — перемещение одним документом, две строки журнала; «в пути» — только если понадобится.
10. P6 — прибыль из документов; оплата поставщику вне прибыли.
11. P5 — касса в одну запись (`cash_entry`), касса склада = валюта; перевод = две связанные строки.
12. P6 — одна дата блокировки периода.
13. P2 — цены выпуска каталога с валютой; себестоимость партии отдельно от продажной цены.
14. P1 — роли наборами прав + таблица «пользователь ↔ склад» и одна функция-фильтр; `GET /api/v1/me/` отдаёт роли и права для клиента.
15. P4 — клиент + список контактов + история покупок запросом; предзаказы позже через резерв.
16. P3 — сканирование: короткий код партии, Barcode Detection API, ручной ввод всегда виден; запасная библиотека — только если API не хватит (решение по зависимости).
17. P4 — при продаже проверить все строки и вернуть все нехватки одной ошибкой (Saleor).

Не проверено: `amended_from` во Frappe; ограничение по складу в User Permissions ERPNext; кассовые смены POS ERPNext; исключение переводов из P&L в Akaunting; Bigcapital; OpenBoxes; поддержка Barcode Detection API браузерами; JS-библиотека сканирования; страница Twenty; образец RFM.
