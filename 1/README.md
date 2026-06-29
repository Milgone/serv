# Workshop Booking System на Django

Это первая версия проекта для домашнего задания. Я сделал серверную часть
системы бронирования мастер-классов на Django и Django REST Framework.

В проекте есть пользователи с ролями, мастер-классы и бронирования. Обычный
пользователь может зарегистрироваться, войти, посмотреть список мастер-классов,
создать бронь и отменить свою бронь. Администратор дополнительно может
создавать, редактировать и удалять мастер-классы.

## Что реализовано

- регистрация и авторизация через token auth;
- публичный просмотр списка и карточки мастер-класса;
- CRUD мастер-классов только для администратора;
- создание, просмотр и удаление своих бронирований;
- запрет повторной записи на один мастер-класс;
- проверка свободных мест;
- запрет записи на прошедшие даты;
- связи между моделями `User`, `Workshop`, `Booking`;
- оптимизация запросов через `select_related` и `prefetch_related`;
- Docker-запуск с PostgreSQL;
- Postman-коллекция для проверки API.

## Запуск через Docker

```bash
docker compose up --build
```

После запуска API будет доступен по адресу:

```text
http://localhost:8000/api/
```

Чтобы создать администратора:

```bash
docker compose exec web python manage.py createsuperuser
```

Для проверки Postman-коллекции удобно использовать администратора с логином
`admin` и паролем `StrongPass123`. После создания пользователя роль
администратора можно выставить через shell:

```bash
docker compose exec web python manage.py shell
```

```python
from accounts.models import User
user = User.objects.get(username="admin")
user.role = User.Role.ADMIN
user.is_staff = True
user.save()
```

## Локальный запуск

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Локально проект по умолчанию использует SQLite. В Docker используется
PostgreSQL.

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

Тесты:

```bash
python manage.py test
```

Postman-коллекция лежит здесь:

```text
postman/workshop-booking.postman_collection.json
```

В коллекции используются переменные `base_url`, `admin_token`, `user_token`,
`workshop_id` и `booking_id`.
