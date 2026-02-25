import asyncio
import random
from bs4 import BeautifulSoup
import requests
from sqlalchemy.orm import Session
from database import SessionLocal
import models
import crud
import time
from typing import Dict

# Job state stored in memory for simplicity (in prod, use Redis)
jobs: Dict[str, dict] = {}

def parse_html_to_data(html: str, roll_number: str):
    soup = BeautifulSoup(html, "html.parser")
    
    student_data = {
        "roll_number": roll_number,
        "name": "",
        "father_name": "",
        "division": "",
        "total_marks": 0,
        "result_status": ""
    }
    subjects = []
    
    # Try ID based first (common in some ASP.NET pages)
    name_el = soup.find(id=lambda x: x and 'name' in x.lower() and 'father' not in x.lower())
    if name_el: student_data["name"] = name_el.text.strip()
    
    fname_el = soup.find(id=lambda x: x and 'father' in x.lower())
    if fname_el: student_data["father_name"] = fname_el.text.strip()
    
    res_el = soup.find(id=lambda x: x and 'result' in x.lower())
    if res_el: student_data["result_status"] = res_el.text.strip()

    tables = soup.find_all("table")
    for table in tables:
        rows = table.find_all("tr")
        for row in rows:
            cols = [c.text.strip().replace('\xa0', ' ').replace('&nbsp;', ' ') for c in row.find_all(["th", "td"])]
            if not cols:
                continue
                
            # Generic matching for student info
            for i, col in enumerate(cols):
                col_lower = col.lower()
                if i + 1 < len(cols):
                    if "name" in col_lower and "father" not in col_lower and "college" not in col_lower and not student_data["name"]:
                        student_data["name"] = cols[i+1]
                    elif "father" in col_lower and not student_data["father_name"]:
                        student_data["father_name"] = cols[i+1]
                    elif "result" in col_lower and not student_data["result_status"]:
                        student_data["result_status"] = cols[i+1]
                    elif "division" in col_lower and not student_data["division"]:
                        student_data["division"] = cols[i+1]
                    elif "total" in col_lower and not student_data["total_marks"] and str(cols[i+1]).isdigit():
                        student_data["total_marks"] = int(cols[i+1])

            # Subject row matching (typically > 3 cols, first col isn't a header, etc)
            if len(cols) >= 3 and cols[0].isalnum() and not cols[0].lower().startswith("sub"):
                subject = {
                    "subject_code": cols[0],
                    "subject_name": cols[1],
                    "credits": cols[2] if len(cols) > 2 else "",
                    "grade": cols[3] if len(cols) > 3 else "",
                    "points": cols[4] if len(cols) > 4 else cols[-1] if len(cols) > 4 else "0",
                }
                if len(subject["subject_code"]) < 10 and len(subject["subject_name"]) > 2:
                    if not any(s["subject_code"] == subject["subject_code"] for s in subjects):
                        subjects.append(subject)

    if not student_data["name"]:
        student_data["name"] = "Unknown"
    if not student_data["result_status"]:
        student_data["result_status"] = "UNKNOWN"
        
    if not student_data["total_marks"] and subjects:
        try:
            student_data["total_marks"] = sum(int(s["points"]) for s in subjects if s["points"].isdigit())
        except:
            pass

    return student_data, subjects

async def scrape_roll_range(target_url: str, start_roll: str, end_roll: str, job_id: str):
    try:
        start = int(start_roll)
        end = int(end_roll)
    except ValueError:
        jobs[job_id]["status"] = "failed"
        return
        
    headers = {"User-Agent": "Mozilla/5.0"}

    total_rolls = end - start + 1
    jobs[job_id] = {
        "job_id": job_id,
        "status": "running",
        "progress": 0,
        "total": total_rolls,
        "completed": 0,
        "failed": 0,
        "current_roll": start_roll
    }

    db = SessionLocal()
    try:
        for i in range(start, end + 1):
            if jobs[job_id]["status"] == "cancelled":
                break
                
            current_roll = str(i)
            jobs[job_id]["current_roll"] = current_roll
            
            # Check if exists
            existing = crud.get_student_by_roll(db, current_roll)
            if existing:
                jobs[job_id]["completed"] += 1
                jobs[job_id]["progress"] = (jobs[job_id]["completed"] + jobs[job_id]["failed"]) / total_rolls * 100
                continue
                
            # Request
            try:
                # Perform the real request
                payload = {"htno": current_roll, "mbstatus": "SEARCH"}
                # Try POST first, fallback to GET depending on site structure (Osmania usually uses POST with htno)
                res = requests.post(target_url, data=payload, headers=headers, timeout=10, verify=False)
                
                # Check if response is valid html
                if res.status_code == 200 and "<html" in res.text.lower():
                    student_data, marks_data = parse_html_to_data(res.text, current_roll)
                else:
                    raise Exception(f"Invalid response: Status {res.status_code}")
                    
                await asyncio.sleep(0.5) # respect rate limits
                
                # Save to DB
                crud.create_student(db, student_data, marks_data)
                jobs[job_id]["completed"] += 1
            except Exception as e:
                print(f"Failed to scrape {current_roll}: {e}")
                jobs[job_id]["failed"] += 1
                
            jobs[job_id]["progress"] = (jobs[job_id]["completed"] + jobs[job_id]["failed"]) / total_rolls * 100
            
        if jobs[job_id]["status"] != "cancelled":
            jobs[job_id]["status"] = "completed"
    finally:
        db.close()
