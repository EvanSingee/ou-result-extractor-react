import pandas as pd
from sqlalchemy.orm import Session
import models

def get_overall_stats(db: Session):
    students = db.query(models.Student).all()
    if not students:
        return {"total": 0, "pass_pct": 0, "fail_pct": 0, "avg_marks": 0, "highest": 0, "lowest": 0}

    df = pd.DataFrame([{
        "total_marks": s.total_marks,
        "status": s.result_status
    } for s in students])

    total = len(df)
    passed = len(df[df['status'] == 'PASSED'])
    
    return {
        "total": total,
        "pass_pct": round((passed / total) * 100, 2) if total else 0,
        "fail_pct": round(((total - passed) / total) * 100, 2) if total else 0,
        "avg_marks": round(df['total_marks'].mean(), 2),
        "highest": int(df['total_marks'].max()),
        "lowest": int(df['total_marks'].min())
    }

def get_chart_data(db: Session):
    students = db.query(models.Student).all()
    if not students:
        return {"marks_distribution": [], "pass_fail": [], "top_rankers": [], "subject_avg": []}
        
    df = pd.DataFrame([{
        "name": s.name,
        "roll_number": s.roll_number,
        "total_marks": s.total_marks,
        "status": s.result_status
    } for s in students])
    
    # 1. Marks Distribution
    bins = [0, 200, 300, 400, 500, 600, 1000]
    labels = ['0-200', '201-300', '301-400', '401-500', '501-600', '600+']
    df['marks_range'] = pd.cut(df['total_marks'], bins=bins, labels=labels, include_lowest=True)
    dist = df['marks_range'].value_counts().to_dict()
    marks_distribution = [{"range": k, "count": v} for k, v in dist.items() if pd.notnull(k)]
    
    # 2. Pass vs Fail
    pass_fail = df['status'].value_counts().to_dict()
    pass_fail_data = [{"status": k, "count": v} for k, v in pass_fail.items()]
    
    # 3. Top Rankers
    top_rankers = df.nlargest(10, 'total_marks')[['roll_number', 'name', 'total_marks']].to_dict('records')
    
    # 4. Subject Average
    marks = db.query(models.SubjectMark).all()
    if marks:
        mdf = pd.DataFrame([{"subject": m.subject_name, "points": float(m.points)} for m in marks if m.points])
        if not mdf.empty:
            subj_avg = mdf.groupby('subject')['points'].mean().reset_index()
            subject_avg = [{"subject": row['subject'], "avg_points": round(row['points'], 2)} for _, row in subj_avg.iterrows()]
        else:
            subject_avg = []
    else:
        subject_avg = []

    return {
        "marks_distribution": marks_distribution,
        "pass_fail": pass_fail_data,
        "top_rankers": top_rankers,
        "subject_avg": subject_avg
    }
