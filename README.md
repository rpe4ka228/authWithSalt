# authWithSalt

REST API для регистрации и авторизации пользователей. Проект реализует безопасное хранение паролей с использованием уникальной соли и алгоритма bcrypt. База данных PostgreSQL разворачивается в изолированном Docker-контейнере.

## Стек технологий
- Язык: JavaScript (Node.js)
- Фреймворк: Express.js
- База данных: PostgreSQL (v15)
- Контейнеризация: Docker, Docker Compose
- Безопасность: bcrypt (хэширование), crypto (соль, UUID)

---

## Требования
Для запуска проекта вам понадобится:
1. Docker Desktop (рекомендуемый способ) — https://www.docker.com/products/docker-desktop/
2. ИЛИ Node.js (v18+) и локально установленный PostgreSQL (для запуска без Docker).

---

## Установка и запуск

### Способ 1: Через Docker Compose (Рекомендуется)
Этот способ автоматически поднимет и приложение, и базу данных PostgreSQL. Вам не нужно устанавливать PostgreSQL на свой компьютер.

1. Клонируйте репозиторий:

   git clone https://github.com/rpe4ka228/authWithSalt.git
   cd authWithSalt

2. Настройте переменные окружения:
   Убедитесь, что в корне проекта есть файл .env. Если его нет, создайте его и скопируйте туда содержимое из .env.example:

   DB_HOST=db
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=secret123
   DB_NAME=authdb

   (Важно: DB_HOST=db указывает на имя сервиса PostgreSQL в docker-compose.yml).

3. Запустите контейнеры:

   docker compose up --build

   При первом запуске Docker скачает образ PostgreSQL и Node.js, установит зависимости и создаст таблицы в базе данных.

4. Проверка:
   Откройте браузер или Postman и перейдите по адресу: http://localhost:3000

Остановка:
Нажмите Ctrl + C в терминале или выполните в соседнем окне:

   docker compose down

---

### Способ 2: Локальный запуск (Без Docker)
Если вы хотите запустить проект напрямую через Node.js, вам понадобится локально установленный PostgreSQL.

1. Установите зависимости:

   npm install

2. Настройте .env:
   Измените DB_HOST на localhost:

   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=ваш_юзер_postgres
   DB_PASSWORD=ваш_пароль
   DB_NAME=authdb

3. Создайте базу данных:
   Зайдите в PostgreSQL и создайте пустую базу данных:

   CREATE DATABASE authdb;

4. Запустите сервер:

   npm start

---

## Структура проекта

authWithSalt/
├── routes/
│   └── auth.js          # Маршруты API (регистрация и логин)
├── database.js          # Пул подключений к PostgreSQL и инициализация схем
├── server.js            # Точка входа, конфигурация Express
├── docker-compose.yml   # Оркестрация контейнеров (app + db)
├── Dockerfile           # Инструкция сборки образа Node.js
├── .env                 # Секретные переменные окружения (не коммитится)
├── .env.example         # Шаблон переменных окружения
├── .gitignore           # Исключения для Git
└── package.json         # Зависимости и скрипты

---

## API Документация

### 1. Регистрация нового пользователя
Создает запись в базе данных с хэшированным паролем.

- Метод: POST
- URL: /api/users/register
- Content-Type: application/json

Тело запроса:

  {
    "username": "Farid",
    "password": "MySuperSecretPassword123"
  }

Ответы:
- 200 OK — Успешная регистрация.
- 400 Bad Request — Не заполнены обязательные поля.
- 409 Conflict — Пользователь с таким username уже существует.

---

### 2. Авторизация (Вход)
Проверяет пароль и возвращает ID пользователя.

- Метод: POST
- URL: /api/users/login
- Content-Type: application/json

Тело запроса:

  {
    "username": "Farid",
    "password": "MySuperSecretPassword123"
  }

Ответы:
- 200 OK — Успешный вход.
- 400 Bad Request — Не заполнены поля.
- 401 Unauthorized — Неверный логин или пароль.

---

## Схема базы данных

Таблица users создается автоматически при первом запуске сервера.

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

---

## Безопасность и архитектура
1. Соль (Salt): Для каждого пользователя генерируется уникальная случайная соль (16 байт) с помощью crypto.randomBytes().
2. Хэширование: Пароль склеивается с солью и хэшируется алгоритмом bcrypt (cost factor = 10). Это защищает от атак по радужным таблицам.
3. Идентификаторы: Вместо автоинкремента (SERIAL) используется UUID v4 (crypto.randomUUID()), что делает ID непредсказуемыми.
4. Изоляция: База данных работает в отдельном Docker-контейнере, приложение подключается к ней по внутренней Docker-сети.