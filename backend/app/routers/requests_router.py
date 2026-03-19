from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import (
    RequestCreate,
    RequestResponse,
    RequestUpdate,
    RequestPublicStatus,
    RequestWithCredentialsResponse,
)
from app.auth import (
    require_admin_or_manager,
    require_admin,
    require_manager,
    get_current_user_optional,
    get_password_hash,
)
from app.crud import (
    create_request,
    create_request_with_credentials,
    get_all_requests,
    get_request_by_id,
    get_request_by_number,
    update_request,
    get_problem_type_by_id,
)
from app.models import User, RequestStatus

router = APIRouter(prefix="/requests", tags=["requests"])


def _request_to_response(r) -> RequestResponse:
    return RequestResponse(
        id=r.id,
        number=r.number,
        fio=r.fio,
        problem_type_id=r.problem_type_id,
        problem_type_name=r.problem_type.name if r.problem_type else None,
        description=r.description or "",
        cabinet=r.cabinet or "",
        address=r.address or "",
        how_to_find=r.how_to_find or "",
        status=r.status,
        created_at=r.created_at,
        closed_at=r.closed_at,
        admin_comment=r.admin_comment,
    )


@router.post("/with-credentials", response_model=RequestWithCredentialsResponse)
def create_with_credentials(data: RequestCreate, db: Session = Depends(get_db)):
    """Создание заявки с автоматическим созданием учётной записи. Возвращает номер заявки, логин и пароль."""
    if not get_problem_type_by_id(db, data.problem_type_id):
        raise HTTPException(status_code=400, detail="Неверный тип проблемы")
    req, user, password = create_request_with_credentials(
        db,
        fio=data.fio.strip(),
        problem_type_id=data.problem_type_id,
        description=data.description.strip(),
        cabinet=data.cabinet.strip(),
        address=data.address.strip(),
        password_hash_fn=get_password_hash,
    )
    return RequestWithCredentialsResponse(
        number=req.number,
        login=user.login,
        password=password,
        message="Сохраните логин и пароль для входа в личный кабинет. После первого входа потребуется сменить пароль.",
    )


@router.post("/", response_model=RequestResponse)
def create(
    data: RequestCreate,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user_optional),
):
    """Создание заявки. Если пользователь авторизован — заявка привязывается к нему."""
    if not get_problem_type_by_id(db, data.problem_type_id):
        raise HTTPException(status_code=400, detail="Неверный тип проблемы")
    req = create_request(
        db,
        fio=data.fio.strip(),
        problem_type_id=data.problem_type_id,
        description=data.description.strip(),
        cabinet=data.cabinet.strip(),
        address=data.address.strip(),
        user_id=user.id if user else None,
    )
    return _request_to_response(req)


@router.get("/by-number/{number}", response_model=RequestPublicStatus)
def get_request_status_by_number(
    number: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_manager),
):
    """Просмотр статуса заявки по номеру — только для руководителя."""
    req = get_request_by_number(db, number)
    if not req:
        raise HTTPException(status_code=404, detail="Заявка не найдена")
    is_closed = req.status == RequestStatus.closed
    status_text = {
        RequestStatus.new: "Новая",
        RequestStatus.in_progress: "В работе",
        RequestStatus.closed: "Заявка закрыта",
    }
    return RequestPublicStatus(
        number=req.number,
        status=req.status,
        is_closed=is_closed,
        message=status_text[req.status],
    )


@router.get("/", response_model=list[RequestResponse])
def list_requests(
    db: Session = Depends(get_db),
    user: User = Depends(require_admin_or_manager),
):
    """Список всех заявок для админа и руководителя."""
    requests = get_all_requests(db)
    return [_request_to_response(r) for r in requests]


@router.get("/{request_id}", response_model=RequestResponse)
def get_request(
    request_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_admin_or_manager),
):
    req = get_request_by_id(db, request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Заявка не найдена")
    return _request_to_response(req)


@router.patch("/{request_id}", response_model=RequestResponse)
def patch_request(
    request_id: int,
    data: RequestUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_admin),
):
    """Только админ может изменять заявки."""
    req = get_request_by_id(db, request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Заявка не найдена")
    update_request(
        db,
        req,
        status=data.status,
        admin_comment=data.admin_comment,
        cabinet=data.cabinet,
        address=data.address,
        description=data.description,
        fio=data.fio,
        problem_type_id=data.problem_type_id,
    )
    return _request_to_response(req)
