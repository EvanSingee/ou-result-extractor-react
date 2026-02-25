import pandas as pd
from sqlalchemy.orm import Session
from fastapi.responses import FileResponse
import models
import tempfile
from fpdf import FPDF
import os

def generate_csv(db: Session):
    students = db.query(models.Student).all()
    data = []
    for s in students:
        data.append({
            "Roll Number": s.roll_number,
            "Name": s.name,
            "Total Marks": s.total_marks,
            "Result": s.result_status
        })
    df = pd.DataFrame(data)
    fd, path = tempfile.mkstemp(suffix=".csv")
    df.to_csv(path, index=False)
    return FileResponse(path, filename="results.csv", media_type="text/csv")

def generate_excel(db: Session):
    students = db.query(models.Student).all()
    data = []
    for s in students:
        data.append({
            "Roll Number": s.roll_number,
            "Name": s.name,
            "Total Marks": s.total_marks,
            "Result": s.result_status
        })
    df = pd.DataFrame(data)
    fd, path = tempfile.mkstemp(suffix=".xlsx")
    df.to_excel(path, index=False)
    return FileResponse(path, filename="results.xlsx", media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")

def generate_pdf(db: Session):
    students = db.query(models.Student).all()
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("helvetica", size=12)
    pdf.cell(200, 10, text="Osmania University Results Report", align='C')
    pdf.ln(10)
    
    for s in students[:50]: # limit to 50 for demo
        pdf.cell(200, 10, text=f"Roll: {s.roll_number} | Name: {s.name} | Total: {s.total_marks} | Status: {s.result_status}")
        pdf.ln(8)
        
    fd, path = tempfile.mkstemp(suffix=".pdf")
    pdf.output(path)
    return FileResponse(path, filename="results.pdf", media_type="application/pdf")
