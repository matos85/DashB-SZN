from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import KnownAddressResponse
from app.crud import get_all_addresses

router = APIRouter(prefix="/addresses", tags=["addresses"])


@router.get("/", response_model=list[KnownAddressResponse])
def list_addresses(db: Session = Depends(get_db)):
    """Список известных адресов для выпадающего списка."""
    return get_all_addresses(db)
