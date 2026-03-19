from pydantic import BaseModel
from datetime import datetime
from app.models import UserRole, RequestStatus


class UserCreate(BaseModel):
    login: str
    password: str
    role: UserRole = UserRole.user


class UserUpdate(BaseModel):
    login: str | None = None
    password: str | None = None
    role: UserRole | None = None
    must_change_password: bool | None = None


class UserLogin(BaseModel):
    login: str
    password: str


class UserResponse(BaseModel):
    id: int
    login: str
    role: UserRole
    must_change_password: bool = False

    class Config:
        from_attributes = True


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class ProblemTypeCreate(BaseModel):
    name: str
    sort_order: int = 0


class ProblemTypeResponse(BaseModel):
    id: int
    name: str
    sort_order: int

    class Config:
        from_attributes = True


class RequestCreate(BaseModel):
    fio: str
    problem_type_id: int
    description: str
    cabinet: str
    address: str


class RequestUpdate(BaseModel):
    status: RequestStatus | None = None
    admin_comment: str | None = None
    cabinet: str | None = None
    address: str | None = None
    description: str | None = None
    fio: str | None = None
    problem_type_id: int | None = None


class RequestResponse(BaseModel):
    id: int
    number: int
    fio: str
    problem_type_id: int
    problem_type_name: str | None = None
    description: str
    cabinet: str
    address: str
    how_to_find: str | None = None
    status: RequestStatus
    created_at: datetime
    closed_at: datetime | None
    admin_comment: str | None = None

    class Config:
        from_attributes = True


class RequestWithCredentialsResponse(BaseModel):
    number: int
    login: str
    password: str
    message: str


class RequestPublicStatus(BaseModel):
    """Для пользователя по номеру заявки: только номер, статус и если закрыта — текст «Заявка закрыта»."""
    number: int
    status: RequestStatus
    is_closed: bool
    message: str  # если закрыта — "Заявка закрыта", иначе описание статуса


class KnownFioResponse(BaseModel):
    id: int
    fio: str

    class Config:
        from_attributes = True


class KnownAddressResponse(BaseModel):
    id: int
    address: str

    class Config:
        from_attributes = True


class AnalyticsResponse(BaseModel):
    by_type: list[dict[str, str | int]]  # [{"name": "...", "count": N}, ...]
    by_status: list[dict[str, str | int]]
    by_date: list[dict[str, str | int]]
    by_fio: list[dict[str, str | int]]
    total: int
