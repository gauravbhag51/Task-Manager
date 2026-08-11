import uvicorn
from fastapi import FastAPI, HTTPException, Depends
from schemas import TaskCreate, TaskUpdate
import models
from sqlalchemy import select
from database import engine, sessionLocal
from models import Task

app = FastAPI()
models.Base.metadata.create_all(bind = engine)

def get_db():
    db = sessionLocal()
    try:
         yield db
    finally:
         db.close()


@app.get("/tasks")
def get_all_tasks(status: str = None, db = Depends(get_db)):

    statement = select(Task)
    if status:
        statement = statement.where(Task.status == status)

    result = db.execute(statement)

    tasks = result.scalars().all()
    return {"tasks":tasks}

@app.get("/tasks/{task_id}")
def get_single_task(task_id: int, db = Depends(get_db)):
    task = db.get(Task, task_id)

    if task is None:
        raise HTTPException(status_code=404, detail="Task Not Found")

    return task

@app.post("/tasks",status_code=201)
def create_task(task: TaskCreate, db = Depends(get_db)):
     
     new_task = Task(
          title = task.title,
          description = task.description,
          status = task.status
     )

     db.add(new_task)
     db.commit()

     db.refresh(new_task)
     return {"message": "Task created successfully", "task": new_task}

@app.patch("/tasks/{task_id}")
def update_task(task_id: int, update: TaskUpdate, db = Depends(get_db)):
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task Not Found")
    update_data = update.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(task, field, value)

    db.commit()
    return task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db = Depends(get_db)):
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task Not Found")

    db.delete(task)

    db.commit()

    return None

if __name__ == "__main__":
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)