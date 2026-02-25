from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class SubjectMarkSchema(BaseModel):
    subject_code: str
    subject_name: str
    credits: str
    grade: str
    points: str

    class Config:
        from_attributes = True

class StudentSchema(BaseModel):
    id: int
    roll_number: str
    name: Optional[str] = None
    father_name: Optional[str] = None
    division: Optional[str] = None
    total_marks: Optional[int] = None
    result_status: Optional[str] = None
    scraped_at: datetime
    marks: List[SubjectMarkSchema] = []

    class Config:
        from_attributes = True
        
class ScrapeRequest(BaseModel):
    url: str
    start_roll: str
    end_roll: str
    
class ScrapeStatus(BaseModel):
    job_id: str
    status: str
    progress: float # 0 to 100
    total: int
    completed: int
    failed: int
    current_roll: str
