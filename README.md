# Сервис регистрации и анализа IT-проблем

Регистрация заявок по типам (сеть, МФУ, ПК, программа и т.д.). Роли: пользователь (регистрация и просмотр статуса по номеру), руководитель (просмотр заявок), администратор (полное управление заявками).

## Стек

- **Backend:** FastAPI, SQLAlchemy, PostgreSQL, JWT
- **Frontend:** Next.js 14, TypeScript, Tailwind CSS

## Требования

- Python 3.10+
- Node.js 18+
- PostgreSQL

## Запуск

### Вариант 1: Docker (рекомендуется)

Убедитесь, что запущен **Docker Desktop**. В корне проекта выполните:

```bash
docker compose up --build -d
```

Откройте в браузере:
- **Сайт:** http://localhost:3000  
- **API:** http://localhost:8000  

**Доступы по умолчанию:**
- **Администратор:** логин `admin`, пароль `admin`
- **Руководитель:** логин `manager`, пароль `manager`

Остановка: `docker compose down`. Данные PostgreSQL сохраняются в volume `postgres_data`.

---

### Вариант 2: Локально

### 1. База данных

Создайте БД и пользователя:

```sql
CREATE DATABASE it_requests;
```

В каталоге `backend` создайте файл `.env`:

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/it_requests
SECRET_KEY=ваш-секретный-ключ
```

### 2. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate   # Windows
# source venv/bin/activate  # Linux/macOS
pip install -r requirements.txt
python -m scripts.init_db
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API: http://localhost:8000  
После `init_db`: логин **admin**, пароль **admin** (рекомендуется сменить).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Сайт: http://localhost:3000

При необходимости укажите URL API в `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

## Функциональность

- **Главная:** форма регистрации заявки. Все поля обязательны: ФИО (выпадающий список или новый ввод), тип проблемы, описание проблемы, кабинет, адрес (по умолчанию «Грибоедова 17»), как найти пользователя. После отправки показывается номер заявки.
- **Статус заявки:** только для руководителя — ввод номера заявки и просмотр статуса.
- **Вход:** логин/пароль.
- **Заявки (админ/руководитель):** таблица заявок с кабинетом, адресом, «как найти». Руководитель только просматривает; администратор может редактировать заявки (статус, комментарий, кабинет, адрес, как найти, описание).
- **Пользователи (только админ):** раздел «Пользователи» — просмотр, добавление, редактирование и удаление учётных записей (CRUD).
- **Аналитика (админ и руководитель):** графики по типам проблем, статусам, датам, заявителям.

## Добавление пользователей (админ/руководитель)

Через API (с токеном администратора):

```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d "{\"login\":\"manager1\",\"password\":\"pass\",\"role\":\"manager\"}"
```

Роли: `user`, `manager`, `admin`.
