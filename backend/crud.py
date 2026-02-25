from sqlalchemy.orm import Session
import models, schemas

def get_student_by_roll(db: Session, roll_number: str):
    return db.query(models.Student).filter(models.Student.roll_number == roll_number).first()

def create_student(db: Session, student_data: dict, marks_data: list):
    db_student = models.Student(**student_data)
    db.add(db_student)
    db.commit()
    db.refresh(db_student)
    
    for mark in marks_data:
        db_mark = models.SubjectMark(**mark, student_id=db_student.id)
        db.add(db_mark)
        
    db.commit()
    db.refresh(db_student)
    return db_student

def get_all_students(db: Session, skip: int = 0, limit: int = 1000):
    return db.query(models.Student).offset(skip).limit(limit).all()
