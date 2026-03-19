from datetime import datetime, timezone

from flask import Flask, jsonify, render_template, request

from models import Task
from storage import load_tasks, save_tasks

app = Flask(__name__)


def _now_iso():
    return datetime.now(timezone.utc).isoformat()


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/tasks", methods=["GET"])
def get_tasks():
    tasks = load_tasks()
    return jsonify([t.to_dict() for t in tasks])


@app.route("/tasks", methods=["POST"])
def create_task():
    data = request.get_json(silent=True) or {}
    title = data.get("title", "").strip()
    if not title:
        return jsonify({"error": "Title is required and cannot be empty"}), 400

    due_date = data.get("due_date")
    tasks = load_tasks()
    task = Task(title=title, due_date=due_date)
    tasks.append(task)
    save_tasks(tasks)
    return jsonify(task.to_dict()), 201


@app.route("/tasks/<task_id>/complete", methods=["PATCH"])
def toggle_complete(task_id):
    tasks = load_tasks()
    task = next((t for t in tasks if t.id == task_id), None)
    if task is None:
        return jsonify({"error": f"Task {task_id} not found"}), 404

    task.completed = not task.completed
    save_tasks(tasks)
    return jsonify(task.to_dict())


@app.route("/tasks/<task_id>", methods=["DELETE"])
def delete_task(task_id):
    tasks = load_tasks()
    task = next((t for t in tasks if t.id == task_id), None)
    if task is None:
        return jsonify({"error": f"Task {task_id} not found"}), 404

    tasks = [t for t in tasks if t.id != task_id]
    save_tasks(tasks)
    return jsonify({"message": "Task deleted"})


if __name__ == "__main__":
    app.run(debug=True)
