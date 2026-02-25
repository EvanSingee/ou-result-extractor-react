from fastapi import FastAPI, BackgroundTasks, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import uuid

import models
import schemas
import crud
from database import engine, get_db
from scraper import scrape_roll_range, jobs
import analytics
import export

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="OU Result Extractor API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/scrape", response_model=dict)
async def start_scraping(request: schemas.ScrapeRequest, background_tasks: BackgroundTasks):
    job_id = str(uuid.uuid4())
    background_tasks.add_task(scrape_roll_range, request.url, request.start_roll, request.end_roll, job_id)
    return {"job_id": job_id, "message": "Scraping started"}

@app.get("/api/scrape/{job_id}", response_model=schemas.ScrapeStatus)
def get_scrape_status(job_id: str):
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    return jobs[job_id]

@app.get("/api/students", response_model=List[schemas.StudentSchema])
def read_students(skip: int = 0, limit: int = 1000, db: Session = Depends(get_db)):
    students = crud.get_all_students(db, skip=skip, limit=limit)
    return students

@app.get("/api/analytics/stats")
def get_analytics_stats(db: Session = Depends(get_db)):
    return analytics.get_overall_stats(db)

@app.get("/api/analytics/charts")
def get_analytics_charts(db: Session = Depends(get_db)):
    return analytics.get_chart_data(db)

@app.get("/api/export/csv")
def export_csv_route(db: Session = Depends(get_db)):
    return export.generate_csv(db)

@app.get("/api/export/excel")
def export_excel_route(db: Session = Depends(get_db)):
    return export.generate_excel(db)

@app.get("/api/export/pdf")
def export_pdf_route(db: Session = Depends(get_db)):
    return export.generate_pdf(db)
