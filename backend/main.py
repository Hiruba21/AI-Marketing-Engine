from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import create_tables
from routers import brand, content, repurpose, ads, sentiment, calendar

app = FastAPI(title="AI Marketing Intelligence & Content Engine", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(brand.router)
app.include_router(content.router)
app.include_router(repurpose.router)
app.include_router(ads.router)
app.include_router(sentiment.router)
app.include_router(calendar.router)


@app.on_event("startup")
def on_startup():
    create_tables()


@app.get("/")
def root():
    return {"status": "AI Marketing Engine API running", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}
