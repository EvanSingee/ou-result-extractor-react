from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    roll_number = Column(String, unique=True, index=True)
    name = Column(String)
    father_name = Column(String)
    division = Column(String)
    total_marks = Column(Integer)
    result_status = Column(String)
    scraped_at = Column(DateTime, default=datetime.utcnow)
    
    marks = relationship("SubjectMark", back_populates="student", cascade="all, delete-orphan")

class SubjectMark(Base):
    __tablename__ = "subject_marks"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    subject_code = Column(String)
    subject_name = Column(String)
    credits = Column(String)
    grade = Column(String)
    points = Column(String)
    
    student = relationship("Student", back_populates="marks")
