from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, JSON, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

SQLALCHEMY_DATABASE_URL = "sqlite:///./marketing_engine.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Brand(Base):
    __tablename__ = "brands"
    id = Column(Integer, primary_key=True, index=True)
    brand_name = Column(String, nullable=False)
    industry = Column(String)
    target_audience = Column(Text)
    brand_tones = Column(JSON)
    keywords_include = Column(Text)
    keywords_avoid = Column(Text)
    campaign_name = Column(String)
    campaign_goal = Column(String)
    campaign_duration = Column(String)
    platforms = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class GeneratedContent(Base):
    __tablename__ = "generated_content"
    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer)
    topic = Column(String)
    content_type = Column(String)
    content_data = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)


class AdVariant(Base):
    __tablename__ = "ad_variants"
    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer)
    product = Column(String)
    audience = Column(String)
    platform = Column(String)
    goal = Column(String)
    variants = Column(JSON)
    status = Column(JSON)  # {variant_id: 'Testing'|'Winner'|'Rejected'}
    created_at = Column(DateTime, default=datetime.utcnow)


class CalendarEntry(Base):
    __tablename__ = "calendar_entries"
    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer)
    content_id = Column(Integer)
    title = Column(String)
    content_type = Column(String)
    platform = Column(String)
    publish_date = Column(String)
    status = Column(String, default="Draft")
    content_snippet = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_tables():
    Base.metadata.create_all(bind=engine)
