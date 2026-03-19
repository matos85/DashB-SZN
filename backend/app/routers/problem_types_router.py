from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import ProblemTypeCreate, ProblemTypeResponse
from app.auth import require_admin, get_current_user_optional
from app.crud import get_problem_types, create_problem_type

router = APIRouter(prefix="/problem-types", tags=["problem-types"])


@router.get("/", response_model=list[ProblemTypeResponse])
def list_problem_types(db: Session = Depends(get_db)):
    """Публичный список типов проблем (для формы заявки)."""
    return get_problem_types(db)


@router.post("/", response_model=ProblemTypeResponse)
def create(data: ProblemTypeCreate, db: Session = Depends(get_db), _=Depends(require_admin)):
    return create_problem_type(db, data.name, data.sort_order)
