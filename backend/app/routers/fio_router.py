from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import KnownFioResponse
from app.crud import get_all_fios

router = APIRouter(prefix="/fios", tags=["fios"])


@router.get("/", response_model=list[KnownFioResponse])
def list_fios(db: Session = Depends(get_db)):
    """Публичный список ФИО для выпадающего списка."""
    return get_all_fios(db)
