# Эталон пользователя: `C:\ich\project\rental`

Пользователь: «изучи проект C:\ich\project\rental что мне нравится модульность, согласованость, клиент работает по апи»;
«я хочу чистый понятный код как в rental - он проще нашего, но все четко и понятно, и логично, легко дополнить, поправить без лишних зависимостей».

Снято 2026-12-08 чтением кода (только чтение). Стек эталона: Django 6.1 + DRF 3.18 + simplejwt + drf-spectacular +
django-filter + django-simple-history; клиент React 19 + Vite (`client/src`, ~1900 строк), 6 приложений `apps/*`, ~18.7k строк Python, 714 тестов.

## 1. Раскладка одного модуля (одинаковая во всех `apps/*`)

`models/ repositories/ services/ serializers/ views/ permissions/ errors/ constants/ choices/ tests/ management/commands/ admin.py urls.py`
(+ `filters/` у listings). В `__init__.py` каждого подпакета — реэкспорт с `__all__`; импортируют из пакета, не из файла.

Цепочка: **view → service → repository → ORM**. Чистые функции-правила лежат рядом с моделью, их зовут и сервис, и сериализатор.

| Слой | Что ему можно (из docstring) | Пример |
|---|---|---|
| `choices/` | перечисления `TextChoices` + карты переходов статусов | `bookings/choices/booking_status.py` `STATUS_TRANSITIONS` |
| `constants/` | бизнес-числа и именованные наборы статусов, каждое с комментарием «почему» | `MAX_PENDING_BOOKINGS = 3` |
| `errors/` | один класс исключения на правило со стабильным `code` | `PendingLimitError(ConflictError): code="pending_limit_reached"` |
| `models/` | поля, CHECK-ограничения, **чистые функции правил** («единственное определение правила») | `cancellation_error(booking, user, today) -> DomainError \| None` |
| `repositories/` | «знает ORM, но не HTTP и не правила проекта»; возвращает объект/None или QuerySet | `BookingRepository.get / get_for_update / count_pending` |
| `services/` | «возвращает данные или бросает ошибку из errors/, про HTTP не знает»; держит транзакции и блокировки; репозитории в конструкторе | `BookingService.create_booking` |
| `serializers/` | валидация входа, форма ответа, флаги `can_*` | `can_cancel = cancellation_error(...) is None` |
| `permissions/` | роль и права на объект | `IsBookingParty` |
| `views/` | только HTTP: выбор прав/сериализатора на действие, вызов сервиса, код ответа | `BookingViewSet.get_permissions()` |

Соблюдение замерено grep-ом: ни один view/serializer/permission не ходит в ORM; один сервис ходит в ORM мимо репозитория.
Правило слоёв — только соглашение в docstring, import-linter не настроен.

## 2. Связи между модулями
Сервисы одного приложения используют **репозитории и ошибки** другого (`BookingService` → `ListingRepository`, `ListingNotFoundError`).
Модели, константы, choices импортируются напрямую. Есть двусторонние связи (`listings↔bookings`, `bookings↔reviews`), `common` импортирует все приложения (seed). **Это не копировать.**
Принудительно держится другое — «одно определение правила» (guard-тесты `apps/common/tests/test_guards.py`).

## 3. `apps/common` — общая инфраструктура
- Ошибки: `DomainError`(400) → `NotFoundError`(404), `ConflictError`(409), `ForbiddenError`(403) с `status_code, code, detail`; один обработчик `api_exception_handler`; JSON 404 на неизвестный `/api/`.
- Базовые модели: UUID PK + `created_at/updated_at`; `SoftDeleteModel` (`deleted_at`, `objects` — живые, `all_objects` — все).
- Пагинация `{count,next,previous,results}`, 20 по умолчанию, `page_size` ≤ 50.
- `StrictOrderingFilter`: неизвестное поле сортировки → 400; `pk` добавляется для стабильных страниц.
- Схема: `error_responses(*statuses)` для OpenAPI.
- Health `GET health/` (`SELECT 1`). Демо-данные и команды seed/clear_demo.

## 4. API
- Всё под `/api/v1/`, каждый модуль со своим `urls.py`. Ресурсы во множественном числе, переходы состояния — `POST {pk}/confirm/` (не PATCH статуса).
- Вход: JWT Bearer, access 15 мин, refresh 1 день с ротацией и чёрным списком; неактивный = тот же 401, что неверный пароль. По умолчанию `IsAuthenticated`.
- **Одна форма ошибки**: `{"detail": текст для человека, "code": код для программы, "fields": ошибки полей (только у 400 invalid)}`; откат транзакции на любой ошибке; 503 при недоступной БД; 500 без подробностей.
- Коды: 400 invalid/правило · 401 · 403 роль/владелец · 404 нет **или не видно** · 409 конфликт состояния · 429 · 503.
- OpenAPI (drf-spectacular) с summary/description и перечнем кодов ошибок на каждом действии; тест падает, если чего-то нет.

## 5. Роли и доступ
- Роль = группа с модельным правом; проверка `has_perm`, не по имени группы. Константы ролей в `users/constants`.
- Права на объект живут в своём модуле (`IsListingOwner`, `IsBookingParty`).
- Порядок проверок: аутентификация (401) → роль (403) → загрузка с учётом видимости (404) → право на объект (403) → валидация (400) → правила состояния в транзакции (409).
- Профиль отдаёт только роли из allow-list `ROLE_GROUPS` + вычисленные флаги `is_landlord/is_tenant`.
- **Матрица доступа исполняемая**: `apps/common/tests/test_access.py` — таблица «маршрут × метод × роль → ожидаемый статус», тест проверяет, что у каждого маршрута есть строка и README совпадает с таблицей.

## 6. Константы
Бизнес-числа только в `constants/`; тексты берут число из константы; guard-тест ищет число рядом с единицей вне константы.

## 7. Тесты
Один файл на слой в каждом приложении: `test_models / test_serializers / test_services / test_api / test_admin / test_commands`.
Фабрики — простые функции (`create_user(email, *groups)`, `create_booking(...)`, `bearer(user)`), не factory_boy.
`assert_error(response, status, code)` — проверка статуса и кода вместе. 27 проверок числа запросов (N+1).
Сквозные тесты в `common/tests`: форма ошибок, матрица доступа, документация, guard-правила. Тест-раннер блокирует сеть.

## 8. Клиент
- Одна функция `api(path, {method, params, body, token, language})` → `ApiError {status, detail, code, fields}`; `status 0` — нет ответа.
- `session.js`: токены в sessionStorage; один повтор после 401 с общим in-flight refresh.
- `hooks.js`: `useLoad` (отбрасывает устаревшие ответы), `useLoadAll`, `useAction {busy,error,done,run,submit}`.
- Один `.jsx` на экран, общие `controls.jsx`, `format.js`; маршруты в `App.jsx`.
- **UI следует флагам сервера** (`can_cancel`, `is_landlord`), правил у себя не повторяет.
- Сборка `client/dist` раздаётся тем же сервером (WhiteNoise); в разработке Vite проксирует `/api` — без CORS.
- Мобильность: один CSS, брейкпоинт 800px, поля 16px (без зума на iPhone). Качество мобильного UX не проверялось.

## 9. Эксплуатация
CI: ruff + check + проверка миграций + тесты (SQLite и MySQL) + docker build; после зелёного — fast-forward ветки `deploy`, сервер тянет её сам.
История изменений (simple-history) с автором, откат истории запрещён. Таймеры systemd на команды. Почта через outbox в той же транзакции.

## 10. Чего НЕ копировать
1. Двусторонние связи модулей и `common`, импортирующий всех — направление зависимостей сделать явным и проверяемым.
2. Одно правило в трёх местах (`Model.clean()` с запросом, `serializer.validate()`, сервис) — правило зовёт только сервис.
3. Сервис, зависящий от сериализатора (`notifications.py`).
4. Роль, определённая двумя способами (право vs членство в группе) — одна проверка.
5. 403 на чужой объект в одном месте и 404 в другом — одна реакция; по правилу пользователя — 404 «не ваше».
6. Тяжёлое для одного реселлера: AST-guard-тесты, разбирающие README; комментарии на каждую строку; AI-перевод, геокодинг, три языка; Terraform/AWS; двойной CI на двух СУБД; тест покрытия Postman.
7. Клиент без тестов и типов, 1061-строчный CSS, `err.code` не используется.
8. Сервис как атрибут класса view — в FastAPI это `Depends()`.

## Перенос на FastAPI (рекомендация, проверить на коде цели)

| Эталон (DRF) | FastAPI |
|---|---|
| `DomainError` + `api_exception_handler` | `app.exception_handler(DomainError)` + обработчики `RequestValidationError`, `HTTPException` → `{detail, code, fields}` |
| permission classes | `Depends()` в том же порядке проверок |
| `error_responses()` | общий словарь `responses=` на маршрутах |
| `DefaultPagination` | общая модель `Page[T]` с лимитом |
| `StrictOrderingFilter` | `Literal` allow-list в query |
| `TextChoices` + карта переходов | `StrEnum` + `frozenset` |
| `constants/` на модуль | то же |
