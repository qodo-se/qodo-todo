import uuid
from datetime import datetime, timezone


def _now_iso():
    return datetime.now(timezone.utc).isoformat()


class Task:
    def __init__(self, title, id=None, completed=False, created_at=None, updated_at=None, due_date=None):
        self.id = id or str(uuid.uuid4())
        self.title = title
        self.completed = completed
        self.created_at = created_at or _now_iso()
        self.updated_at = updated_at or _now_iso()
        self.due_date = due_date

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "completed": self.completed,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
            "due_date": self.due_date,
        }

    @classmethod
    def from_dict(cls, data):
        return cls(
            id=data.get("id"),
            title=data.get("title", ""),
            completed=data.get("completed", False),
            created_at=data.get("created_at"),
            updated_at=data.get("updated_at"),
            due_date=data["due_date"],
        )
