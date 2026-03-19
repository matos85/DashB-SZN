from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine, Base
from app.routers import (
    auth_router,
    requests_router,
    problem_types_router,
    fio_router,
    analytics_router,
    users_router,
    my_router,
    addresses_router,
)

app = FastAPI(title="IT Заявки", description="Сервис регистрации и анализа IT проблем")

_cors_origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router, prefix="/api")
app.include_router(requests_router.router, prefix="/api")
app.include_router(problem_types_router.router, prefix="/api")
app.include_router(fio_router.router, prefix="/api")
app.include_router(analytics_router.router, prefix="/api")
app.include_router(users_router.router, prefix="/api")
app.include_router(my_router.router, prefix="/api")
app.include_router(addresses_router.router, prefix="/api")


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


@app.get("/")
def root():
    return {"message": "IT Заявки API"}
