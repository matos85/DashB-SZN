from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth import get_current_user, require_admin_or_manager
from app.crud import (
    get_analytics_by_type,
    get_analytics_by_status,
    get_analytics_by_date,
    get_analytics_by_fio,
    get_analytics_total,
)
from app.models import User, UserRole
from app.schemas import AnalyticsResponse

router = APIRouter(prefix="/analytics", tags=["analytics"])

STATUS_LABELS = {"new": "Новая", "in_progress": "В работе", "closed": "Закрыта"}


@router.get("/", response_model=AnalyticsResponse)
def get_analytics(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Аналитика: для админа/руководителя — все заявки; для пользователя — только свои."""
    user_id = user.id if user.role == UserRole.user else None
    by_type = [{"name": n, "count": c} for n, c in get_analytics_by_type(db, user_id)]
    by_status = [
        {"name": STATUS_LABELS.get(s, s), "count": c}
        for s, c in get_analytics_by_status(db, user_id)
    ]
    by_date = [{"date": d, "count": c} for d, c in get_analytics_by_date(db, user_id=user_id)]
    by_fio = [{"fio": f, "count": c} for f, c in get_analytics_by_fio(db, user_id=user_id)]
    return AnalyticsResponse(
        by_type=by_type,
        by_status=by_status,
        by_date=by_date,
        by_fio=by_fio,
        total=get_analytics_total(db, user_id),
    )
