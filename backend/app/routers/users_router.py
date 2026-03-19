from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import UserCreate, UserUpdate, UserResponse
from app.auth import get_password_hash, require_admin
from app.crud import get_user_by_id, get_user_by_login, get_all_users, create_user, update_user, delete_user
from app.models import User

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/", response_model=list[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Список всех пользователей — только для админа."""
    return get_all_users(db)


@router.get("/{user_id}", response_model=UserResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    return user


@router.post("/", response_model=UserResponse)
def create_user_endpoint(
    data: UserCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    if get_user_by_login(db, data.login):
        raise HTTPException(status_code=400, detail="Пользователь с таким логином уже существует")
    user = create_user(db, data.login, get_password_hash(data.password), data.role)
    return user


@router.patch("/{user_id}", response_model=UserResponse)
def update_user_endpoint(
    user_id: int,
    data: UserUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    if data.login is not None and data.login != user.login and get_user_by_login(db, data.login):
        raise HTTPException(status_code=400, detail="Пользователь с таким логином уже существует")
    password_hash = get_password_hash(data.password) if data.password else None
    update_user(
        db,
        user,
        login=data.login,
        password_hash=password_hash,
        role=data.role,
        must_change_password=data.must_change_password,
    )
    return get_user_by_id(db, user_id)


@router.delete("/{user_id}", status_code=204)
def delete_user_endpoint(
    user_id: int,
    db: Session = Depends(get_db),
    current: User = Depends(require_admin),
):
    if current.id == user_id:
        raise HTTPException(status_code=400, detail="Нельзя удалить самого себя")
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    delete_user(db, user)
    return None
