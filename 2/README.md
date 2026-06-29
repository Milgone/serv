# Workshop Booking System на NestJS

Это вторая версия проекта. Здесь я переписал серверную часть с Django на
NestJS и сохранил ту же логику API: пользователи регистрируются, смотрят
мастер-классы, записываются на них и управляют своими бронированиями.
Администратор управляет мастер-классами.

## Что есть в проекте

- NestJS + TypeScript;
- TypeORM и SQLite-файл через `sql.js`;
- сущности `User`, `Workshop`, `Booking`;
- связи `OneToMany` и `ManyToOne`;
- уникальность пары `user-workshop` на уровне базы;
- регистрация и вход с выдачей токена;
- `AuthGuard` для авторизованных ручек;
- `RolesGuard` для админских ручек;
- DTO и валидация через `class-validator`;
- кастомный валидатор будущей даты;
- проверка вместимости мастер-класса;
- запрет дублей и записи на прошедшие даты;
- Postman-коллекция для проверки API;
- Docker-запуск.

## Запуск локально

```bash
npm install
npm run start:dev
```

API будет доступен здесь:

```text
http://localhost:3000/api/
```

SQLite-файл создастся автоматически в `db.sqlite`.

## Запуск через Docker

```bash
docker compose up --build
```

## Как получить администратора

Обычная регистрация создает пользователя с ролью `user`. Для проверки CRUD
мастер-классов можно создать администратора командой:

```bash
npm run seed:admin
```

Если проект запущен в Docker:

```bash
docker compose exec api npm run seed:admin
```

Будет создан пользователь:

```text
login: admin
password: StrongPass123
```

## Основные эндпоинты

| Метод | URL | Доступ |
| --- | --- | --- |
| POST | `/api/auth/register/` | публично |
| POST | `/api/auth/login/` | публично |
| GET | `/api/workshops/` | публично |
| GET | `/api/workshops/{id}/` | публично |
| POST | `/api/workshops/` | администратор |
| PUT/PATCH | `/api/workshops/{id}/` | администратор |
| DELETE | `/api/workshops/{id}/` | администратор |
| GET | `/api/bookings/` | авторизованный пользователь |
| POST | `/api/bookings/` | авторизованный пользователь |
| GET | `/api/bookings/{id}/` | авторизованный пользователь |
| DELETE | `/api/bookings/{id}/` | авторизованный пользователь |

Для защищенных запросов нужен заголовок:

```http
Authorization: Token <token>
```

## Проверка

Пример тела запроса для создания мастер-класса:

```json
{
  "title": "Django REST Framework",
  "description": "Практический мастер-класс",
  "starts_at": "2026-08-22T12:00:00+05:00",
  "duration_minutes": 120,
  "capacity": 20,
  "price": 1500
}
```

```bash
npm run build
npm test
```

Postman-коллекция:

```text
postman/workshop-booking-nestjs.postman_collection.json
```

Перед запуском коллекции создайте администратора через `npm run seed:admin`.
