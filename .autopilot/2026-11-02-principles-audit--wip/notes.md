# Заметки о кодовой базе (замерено 2026-11-02)

- `app/` — 7 файлов, 1719 строк: `models.py` 731, `core.py` 380, `main.py` 301, `db.py` 153, `config.py`, `device_id.py`, `__init__.py`.
- `app/routes/` — 44 файла, 8657 строк; десктопные маршруты + `mobile_*` (16 файлов) + `sync.py`, `offline.py`, `auth.py`, `health.py`.
- `app/services/` — 39 файлов, 9841 строка; доменная логика (stock, ledger, operations, pricing, sales, receipts, transfers, writeoffs, returns, corrections, sync, merge, reports, finance_reports …).
- `alembic/versions/` — 29 миграций, 2379 строк (последняя — 0027+).
- Шаблоны: `app/templates/` (+ подпапки).
- Тесты: `tests/`, запуск `uv run pytest`.
