"""
Скрипт инициализации БД: создание таблиц, типов проблем, админа и руководителя.
Запуск: из корня backend: python -m scripts.init_db
"""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import text
from app.database import engine, SessionLocal, Base
from app.models import User, ProblemType, UserRole, KnownAddress
from app.auth import get_password_hash


def migrate_tables():
    """Миграция: добавить новые колонки и таблицы если их нет."""
    try:
        with engine.begin() as conn:
            for stmt in [
                "ALTER TABLE requests ADD COLUMN IF NOT EXISTS cabinet VARCHAR(100) DEFAULT ''",
                "ALTER TABLE requests ADD COLUMN IF NOT EXISTS address VARCHAR(300) DEFAULT 'Грибоедова 17'",
                "ALTER TABLE requests ADD COLUMN IF NOT EXISTS how_to_find TEXT DEFAULT ''",
                "ALTER TABLE requests ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id)",
                "ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT false",
            ]:
                try:
                    conn.execute(text(stmt))
                except Exception:
                    pass
    except Exception:
        pass


def main():
    Base.metadata.create_all(bind=engine)
    migrate_tables()

    db = SessionLocal()

    # Типы проблем
    default_types = [
        "Проблема с сетью",
        "Проблема с МФУ",
        "Проблема с ПК",
        "Проблема с программой",
        "Другое",
    ]
    for i, name in enumerate(default_types):
        if not db.query(ProblemType).filter(ProblemType.name == name).first():
            db.add(ProblemType(name=name, sort_order=i))
    db.commit()

    # Адрес по умолчанию
    if not db.query(KnownAddress).filter(KnownAddress.address == "Грибоедова 17").first():
        db.add(KnownAddress(address="Грибоедова 17"))
        db.commit()

    # Админ по умолчанию (логин admin, пароль admin)
    if not db.query(User).filter(User.login == "admin").first():
        db.add(
            User(
                login="admin",
                password_hash=get_password_hash("admin"),
                role=UserRole.admin,
                must_change_password=False,
            )
        )
        db.commit()
        print("Создан пользователь admin / admin (смените пароль после первого входа).")
    else:
        print("Пользователь admin уже существует.")

    # Руководитель по умолчанию (логин manager, пароль manager)
    if not db.query(User).filter(User.login == "manager").first():
        db.add(
            User(
                login="manager",
                password_hash=get_password_hash("manager"),
                role=UserRole.manager,
                must_change_password=False,
            )
        )
        db.commit()
        print("Создан пользователь manager / manager (руководитель).")
    else:
        print("Пользователь manager уже существует.")

    # Пользователь ara (продакшен)
    if not db.query(User).filter(User.login == "ara").first():
        db.add(
            User(
                login="ara",
                password_hash=get_password_hash("1"),
                role=UserRole.admin,
                must_change_password=False,
            )
        )
        db.commit()
        print("Создан пользователь ara (админ).")
    else:
        print("Пользователь ara уже существует.")

    db.close()
    print("Инициализация завершена.")


if __name__ == "__main__":
    main()
