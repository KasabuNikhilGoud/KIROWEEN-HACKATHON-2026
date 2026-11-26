from contextlib import asynccontextmanager
from typing import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import ingest, search as search_router, suggestions as suggestions_router


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    # Startup
    yield
    # Shutdown


app = FastAPI(
    title="Recall OS API",
    version="0.1.0",
    description="Personal information retrieval system",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,  # Must be False when allow_origins is "*" (CORS spec)
    allow_methods=["*"],
    allow_headers=["*"],
)

# Known MVP limitation: user_id is a client-supplied query parameter with no
# token verification. Any caller who knows (or guesses) a user_id can read or
# modify that user's data. Authentication (JWT/session → server-derived user_id)
# is a post-hackathon requirement. For the demo, "demo-user" is the single
# known user stored in localStorage.

app.include_router(ingest.router)
app.include_router(search_router.router)
app.include_router(suggestions_router.router)


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok", "version": "0.1.0"}
