# Лабораторная работа №6. Тестирование API: работа с Postman

Проект: «Планировщик встреч с друзьями».

## Цель
Освоить REST API, подготовить коллекцию запросов, примеры успешных и ошибочных ответов, окружение и автоматические проверки на JavaScript с использованием Postman.

## Артефакты
- [Коллекция Postman v2.1](FriendsMeetingPlanner_API_Collection.json)
- [Окружение Postman](FriendsMeetingPlanner_Mock_Environment.json)
- [Локальный mock-сервер для воспроизводимой проверки](mock-server.cjs)
- [GitHub Actions](../../.github/workflows/lab6-api.yml)

## Mock Server URL
Облачный Postman Mock Server: **ещё не создан**. Значение `base_url` в экспортированном окружении — шаблон `https://your-mock-id.mock.pstmn.io`. Заменить его настоящим URL после создания сервера в Postman.
Локальный mock для автоматизированной проверки: `http://127.0.0.1:8086`.

## Модель API
API проектируется на основе Use Case и модели SQLite из ЛР4–5. Текущий сайт использует localStorage; реальный backend и авторизация не реализованы. Mock возвращает сохранённые примеры, не выполняет SQL и не изменяет состояние между запросами. Демонстрационные учётные данные вымышлены. PATCH/DELETE — проектируемые операции, а не функции действующего сайта.

## Endpoints

| Группа | Метод и путь | Назначение | Коды ответов |
|---|---|---|---|
| Authentication | POST /auth/login | Вход пользователя | 200, 401 |
| Meetings Management | GET /meetings | Список встреч, фильтр created_by | 200, 400 |
| Meetings Management | POST /meetings | Создание встречи | 201, 400, 401 |
| Meetings Management | PATCH /meetings/:id | Частичное изменение встречи | 200, 404 |
| Meetings Management | DELETE /meetings/:id | Удаление встречи | 200, 404 |
| Date Options | GET /date-options | Список вариантов; meeting_id, is_final | 200, 404 |
| Date Options | POST /meetings/:id/date-options | Предложить дату | 201, 409 |
| Participants and Votes | POST /meetings/:id/participants | Добавить участника | 201, 409 |
| Participants and Votes | POST /meetings/:id/votes | Сохранить варианты голоса | 200, 400 |

Обязательные поля и параметры: название встречи, идентификатор встречи, идентификатор пользователя/участника, дата и время, список ID выбранных вариантов. Ошибки содержат `code` и `error`, ошибки валидации могут включать `details`.

## Examples и тестовые сценарии
Каждый из 21 запросов содержит собственный сохранённый Example и четыре Post-response теста: ожидаемый HTTP-код, Content-Type, время ответа менее 3000 мс, точное соответствие JSON эталону. Для успешного входа, создания встречи и других зависимых сценариев дополнительно сохраняются и проверяются идентификаторы. Порог времени 3000 мс выбран для учебного mock с учётом сетевой задержки; это не нагрузочный тест.

| Example | Метод | Ожидается |
|---|---|---|
| lab6-01 Login success | POST | 200, token, user_id |
| lab6-02 Invalid credentials | POST | 401 AUTH_ERROR |
| lab6-03 Meetings list | GET | 200, meetings |
| lab6-04 Empty list | GET | 200, meetings: [] |
| lab6-05 Invalid filter | GET | 400 VALIDATION_ERROR |
| lab6-06 Create | POST | 201, meeting_id |
| lab6-07 Missing title | POST | 400 VALIDATION_ERROR |
| lab6-08 Unauthorized | POST | 401 AUTH_ERROR |
| lab6-09 Update | PATCH | 200 |
| lab6-10 Update missing | PATCH | 404 NOT_FOUND |
| lab6-11 Delete | DELETE | 200 |
| lab6-12 Delete missing | DELETE | 404 NOT_FOUND |
| lab6-13 Proposed dates | GET | 200, is_final=0 |
| lab6-14 Final date | GET | 200, is_final=1 |
| lab6-15 Missing meeting | GET | 404 NOT_FOUND |
| lab6-16 Add date | POST | 201 |
| lab6-17 Duplicate date | POST | 409 CONFLICT |
| lab6-18 Add participant | POST | 201 |
| lab6-19 Duplicate participant | POST | 409 CONFLICT |
| lab6-20 Save vote | POST | 200 |
| lab6-21 Vote for another meeting | POST | 400 VALIDATION_ERROR |

Examples выбираются явным заголовком `x-mock-response-name`, поэтому одинаковые методы и пути с разными ответами не конфликтуют. Пример ошибки соответствует отдельному тестовому запросу. Mock не доказывает, что настоящий backend валидирует поля: он проверяет контракт сохранённого ответа. Сценарии независимы, несмотря на передачу ID между запросами.

### Пример запроса и ответа
`POST {{base_url}}/auth/login?username=demo`

Body: `{"username":"demo","password":"demo123"}`

200 OK: `{"token":"demo_mock_token","user_id":1,"username":"demo","message":"Login successful"}`

401 Unauthorized для invalid: `{"code":"AUTH_ERROR","error":"Invalid credentials"}`.

## Окружение
`base_url` — URL mock; `auth_token`, `user_id`, `meeting_id`, `created_meeting_id`, `participant_id`, `option_id` — переменные цепочки запросов. Реальных паролей и API-ключей в репозитории нет.

## Как создать облачный mock и запустить коллекцию
1. Открыть Postman, Import: загрузить оба JSON-файла.
2. У коллекции выбрать Mock collection (или Mock Servers → Create mock server). Выбрать существующую коллекцию, имя Friends Meeting Planner Mock, публичный mock с учебными данными, задержку не более 500 мс.
3. Скопировать полученный HTTPS URL без завершающего слеша в `base_url` импортированного окружения. Выбрать окружение в Postman.
4. Запустить коллекцию через Run collection, все запросы в исходном порядке, 1 iteration.
5. Проверить результаты: ожидается 21 запрос, 84 теста, 0 failed. Экспортировать актуальное окружение и сохранить фактический URL в документации. Если тест времени нестабилен, зафиксировать измеренное значение и причину, а не выдавать ошибку за успех.

## Локальная проверка
Node.js 20+ и Newman 6. В одном терминале из корня репозитория:
```sh
node docs/api/mock-server.cjs
```
В другом:
```sh
npx --yes newman@6 run docs/api/FriendsMeetingPlanner_API_Collection.json -e docs/api/FriendsMeetingPlanner_Mock_Environment.json --env-var base_url=http://127.0.0.1:8086
```
Этот запуск выполняет те же тесты Postman локально, но не заменяет обязательное создание облачного Postman Mock Server.

## Подтверждённый результат локальной проверки

GitHub Actions, запуск [№ 48619945138](https://github.com/lizcko/friends-meeting-planner-srs/actions/runs/48619945138), коммит `603132e`: Newman завершился успешно. Выполнено 21 HTTP-запрос и 84 проверки, ошибок 0; общее время прогона 432 мс. Это тестирование локальных сохранённых Examples, не проверка реального backend и не облачный прогон.

## Результат
Коллекция, Examples, окружение и документация подготовлены. Облачный URL и фактические результаты Postman добавляются после создания mock в аккаунте пользователя. При указании действительного HTTPS-адреса *.mock.pstmn.io в окружении CI автоматически запускает дополнительную проверку облачного mock. Для создания сервера см. [официальную инструкцию Postman](https://learning.postman.com/docs/design-apis/mock-apis/mock-servers/from-a-collection).
