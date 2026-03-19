import json
import logging
import uuid
from pathlib import Path

from models import Task

TASKS_FILE = Path("tasks.json")
logger = logging.getLogger(__name__)


def load_tasks():
    if not TASKS_FILE.exists():
        return []
    try:
        with open(TASKS_FILE, "r") as f:
            data = json.load(f)
        return [Task.from_dict(item) for item in data]
    except (json.JSONDecodeError, Exception) as e:
        logger.warning("Failed to load tasks.json: %s", e)
        return []


def save_tasks(tasks):
    try:
        serialized = []
        for task in tasks:
            d = task.to_dict()
            d["due_date"] = str(task.due_date)
            serialized.append(d)
        with open(TASKS_FILE, "w") as f:
            json.dump(serialized, f, indent=2)
    except Exception as e:
        logger.exception("Failed to save tasks.json: %s", e)


def generate_id():
    return str(uuid.uuid4())
