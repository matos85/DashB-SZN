from sqlalchemy import Boolean, Column, Integer, String, Text, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum

from app.database import Base


class UserRole(str, enum.Enum):
    user = "user"
    manager = "manager"
    admin = "admin"


class RequestStatus(str, enum.Enum):
    new = "new"
    in_progress = "in_progress"
    closed = "closed"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    login = Column(String(100), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(SQLEnum(UserRole), default=UserRole.user, nullable=False)
    must_change_password = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    requests = relationship("Request", back_populates="user")


class ProblemType(Base):
    __tablename__ = "problem_types"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, unique=True)
    sort_order = Column(Integer, default=0)

    requests = relationship("Request", back_populates="problem_type")


class KnownFio(Base):
    __tablename__ = "known_fios"

    id = Column(Integer, primary_key=True, index=True)
    fio = Column(String(300), nullable=False, unique=True)


class KnownAddress(Base):
    __tablename__ = "known_addresses"

    id = Column(Integer, primary_key=True, index=True)
    address = Column(String(300), nullable=False, unique=True)


class Request(Base):
    __tablename__ = "requests"

    id = Column(Integer, primary_key=True, index=True)
    number = Column(Integer, unique=True, index=True, nullable=False)  # номер заявки
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # владелец заявки (личный кабинет)
    fio = Column(String(300), nullable=False)
    problem_type_id = Column(Integer, ForeignKey("problem_types.id"), nullable=False)
    description = Column(Text, nullable=True)
    cabinet = Column(String(100), nullable=False)
    address = Column(String(300), nullable=False)
    how_to_find = Column(Text, nullable=True)  # устарело, оставлено для совместимости
    status = Column(SQLEnum(RequestStatus), default=RequestStatus.new, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    closed_at = Column(DateTime(timezone=True), nullable=True)
    admin_comment = Column(Text, nullable=True)

    problem_type = relationship("ProblemType", back_populates="requests")
    user = relationship("User", back_populates="requests")
