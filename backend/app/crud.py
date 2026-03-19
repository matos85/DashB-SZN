from datetime import datetime
from sqlalchemy import func, cast
from sqlalchemy.types import Date
from sqlalchemy.orm import Session

import secrets
from app.models import User, ProblemType, Request, KnownFio, KnownAddress, RequestStatus, UserRole


def get_user_by_login(db: Session, login: str) -> User | None:
    return db.query(User).filter(User.login == login).first()


def get_user_by_id(db: Session, user_id: int) -> User | None:
    return db.query(User).filter(User.id == user_id).first()


def get_all_users(db: Session) -> list[User]:
    return db.query(User).order_by(User.id).all()


def create_user(
    db: Session,
    login: str,
    password_hash: str,
    role: UserRole = UserRole.user,
    must_change_password: bool = False,
) -> User:
    u = User(
        login=login,
        password_hash=password_hash,
        role=role,
        must_change_password=must_change_password,
    )
    db.add(u)
    db.commit()
    db.refresh(u)
    return u


def update_user(
    db: Session,
    user: User,
    login: str | None = None,
    password_hash: str | None = None,
    role: UserRole | None = None,
    must_change_password: bool | None = None,
) -> User:
    if login is not None:
        user.login = login
    if password_hash is not None:
        user.password_hash = password_hash
    if role is not None:
        user.role = role
    if must_change_password is not None:
        user.must_change_password = must_change_password
    db.commit()
    db.refresh(user)
    return user


def delete_user(db: Session, user: User) -> None:
    db.delete(user)
    db.commit()


def get_next_request_number(db: Session) -> int:
    r = db.query(func.coalesce(func.max(Request.number), 0)).scalar()
    return int(r) + 1


def ensure_fio_in_list(db: Session, fio: str) -> None:
    fio = (fio or "").strip()
    if not fio:
        return
    exists = db.query(KnownFio).filter(KnownFio.fio == fio).first()
    if not exists:
        db.add(KnownFio(fio=fio))
        db.commit()


def get_all_fios(db: Session) -> list[KnownFio]:
    return db.query(KnownFio).order_by(KnownFio.fio).all()


def ensure_address_in_list(db: Session, address: str) -> None:
    address = (address or "").strip()
    if not address:
        return
    exists = db.query(KnownAddress).filter(KnownAddress.address == address).first()
    if not exists:
        db.add(KnownAddress(address=address))
        db.commit()


def get_all_addresses(db: Session) -> list[KnownAddress]:
    return db.query(KnownAddress).order_by(KnownAddress.address).all()


def get_problem_types(db: Session) -> list[ProblemType]:
    return db.query(ProblemType).order_by(ProblemType.sort_order, ProblemType.name).all()


def get_problem_type_by_id(db: Session, pk: int) -> ProblemType | None:
    return db.query(ProblemType).filter(ProblemType.id == pk).first()


def create_request(
    db: Session,
    fio: str,
    problem_type_id: int,
    description: str,
    cabinet: str,
    address: str,
    user_id: int | None = None,
) -> Request:
    ensure_fio_in_list(db, fio)
    ensure_address_in_list(db, address)
    number = get_next_request_number(db)
    req = Request(
        number=number,
        user_id=user_id,
        fio=fio,
        problem_type_id=problem_type_id,
        description=description,
        cabinet=cabinet.strip(),
        address=address.strip(),
        how_to_find=None,
        status=RequestStatus.new,
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return req


def _generate_login(db: Session) -> str:
    for _ in range(10):
        login = "u" + secrets.token_hex(4)
        if not get_user_by_login(db, login):
            return login
    return "u" + secrets.token_hex(8)


def _generate_password() -> str:
    return secrets.token_hex(4)


def create_request_with_credentials(
    db: Session,
    fio: str,
    problem_type_id: int,
    description: str,
    cabinet: str,
    address: str,
    password_hash_fn,
) -> tuple[Request, User, str]:
    """Создаёт пользователя и заявку, возвращает (request, user, plain_password)."""
    ensure_fio_in_list(db, fio)
    ensure_address_in_list(db, address)
    login = _generate_login(db)
    password = _generate_password()
    user = create_user(
        db,
        login=login,
        password_hash=password_hash_fn(password),
        role=UserRole.user,
        must_change_password=True,
    )
    number = get_next_request_number(db)
    req = Request(
        number=number,
        user_id=user.id,
        fio=fio,
        problem_type_id=problem_type_id,
        description=description,
        cabinet=cabinet.strip(),
        address=address.strip(),
        how_to_find=None,
        status=RequestStatus.new,
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return req, user, password


def get_requests_by_user_id(db: Session, user_id: int) -> list[Request]:
    return (
        db.query(Request)
        .filter(Request.user_id == user_id)
        .order_by(Request.id.desc())
        .all()
    )


def get_request_by_id(db: Session, pk: int) -> Request | None:
    return db.query(Request).filter(Request.id == pk).first()


def get_request_by_number(db: Session, number: int) -> Request | None:
    return db.query(Request).filter(Request.number == number).first()


def get_all_requests(db: Session) -> list[Request]:
    return (
        db.query(Request)
        .order_by(Request.id.desc())
        .all()
    )


def update_request(
    db: Session,
    req: Request,
    status: RequestStatus | None = None,
    admin_comment: str | None = None,
    cabinet: str | None = None,
    address: str | None = None,
    description: str | None = None,
    fio: str | None = None,
    problem_type_id: int | None = None,
) -> Request:
    if status is not None:
        req.status = status
        if status == RequestStatus.closed:
            req.closed_at = datetime.utcnow()
    if admin_comment is not None:
        req.admin_comment = admin_comment
    if cabinet is not None:
        req.cabinet = cabinet
    if address is not None:
        req.address = address
    if description is not None:
        req.description = description
    if fio is not None:
        req.fio = fio
        ensure_fio_in_list(db, fio)
    if problem_type_id is not None:
        req.problem_type_id = problem_type_id
    db.commit()
    db.refresh(req)
    return req


def create_problem_type(db: Session, name: str, sort_order: int = 0) -> ProblemType:
    pt = ProblemType(name=name, sort_order=sort_order)
    db.add(pt)
    db.commit()
    db.refresh(pt)
    return pt


def get_analytics_by_type(db: Session, user_id: int | None = None) -> list[tuple[str, int]]:
    q = (
        db.query(ProblemType.name, func.count(Request.id).label("cnt"))
        .join(Request, Request.problem_type_id == ProblemType.id)
    )
    if user_id is not None:
        q = q.filter(Request.user_id == user_id)
    rows = q.group_by(ProblemType.name, ProblemType.sort_order).order_by(
        ProblemType.sort_order, ProblemType.name
    ).all()
    return [(r[0], r[1]) for r in rows]


def get_analytics_by_status(db: Session, user_id: int | None = None) -> list[tuple[str, int]]:
    q = db.query(Request.status, func.count(Request.id).label("cnt"))
    if user_id is not None:
        q = q.filter(Request.user_id == user_id)
    rows = q.group_by(Request.status).all()
    return [(r[0].value if hasattr(r[0], "value") else str(r[0]), r[1]) for r in rows]


def get_analytics_by_date(db: Session, days: int = 30, user_id: int | None = None) -> list[tuple[str, int]]:
    q = db.query(cast(Request.created_at, Date).label("d"), func.count(Request.id).label("cnt"))
    if user_id is not None:
        q = q.filter(Request.user_id == user_id)
    rows = (
        q.group_by(cast(Request.created_at, Date))
        .order_by(cast(Request.created_at, Date).desc())
        .limit(days)
        .all()
    )
    return [(str(r[0]), r[1]) for r in reversed(rows)]


def get_analytics_by_fio(db: Session, limit: int = 10, user_id: int | None = None) -> list[tuple[str, int]]:
    q = db.query(Request.fio, func.count(Request.id).label("cnt"))
    if user_id is not None:
        q = q.filter(Request.user_id == user_id)
    rows = (
        q.group_by(Request.fio)
        .order_by(func.count(Request.id).desc())
        .limit(limit)
        .all()
    )
    return [(r[0], r[1]) for r in rows]


def get_analytics_total(db: Session, user_id: int | None = None) -> int:
    q = db.query(func.count(Request.id))
    if user_id is not None:
        q = q.filter(Request.user_id == user_id)
    return q.scalar() or 0
