from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth import get_current_user
from app.crud import get_requests_by_user_id
from app.schemas import RequestResponse
from app.models import User

router = APIRouter(prefix="/my", tags=["my"])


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


@router.get("/requests", response_model=list[RequestResponse])
def my_requests(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Заявки текущего пользователя (личный кабинет)."""
    requests = get_requests_by_user_id(db, user.id)
    return [_request_to_response(r) for r in requests]
