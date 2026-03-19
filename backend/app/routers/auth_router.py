from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import UserCreate, UserLogin, UserResponse, Token, ChangePasswordRequest
from app.auth import (
    get_password_hash,
    create_access_token,
    get_current_user,
    require_admin,
    verify_password,
)
from app.crud import get_user_by_login, create_user, update_user
from app.models import User

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=Token)
def register(data: UserCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    if get_user_by_login(db, data.login):
        raise HTTPException(status_code=400, detail="Пользователь с таким логином уже существует")
    user = create_user(db, data.login, get_password_hash(data.password), data.role)
    token = create_access_token({"sub": user.login})
    return Token(access_token=token, user=UserResponse.model_validate(user))


@router.post("/login", response_model=Token)
def login(data: UserLogin, db: Session = Depends(get_db)):
    from app.auth import verify_password
    user = get_user_by_login(db, data.login)
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Неверный логин или пароль")
    token = create_access_token({"sub": user.login})
    return Token(access_token=token, user=UserResponse.model_validate(user))


@router.get("/me", response_model=UserResponse)
def me(user: User = Depends(get_current_user)):
    return user


@router.post("/change-password")
def change_password(
    data: ChangePasswordRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Смена пароля (в т.ч. при первом входе)."""
    if not verify_password(data.current_password, user.password_hash):
        raise HTTPException(status_code=400, detail="Неверный текущий пароль")
    update_user(db, user, password_hash=get_password_hash(data.new_password), must_change_password=False)
    return {"message": "Пароль изменён"}
