let allTasks = [];
let currentFilter = 'all';

// ── Rendering ────────────────────────────────────────────────────────────────

function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function renderTask(task) {
  const li = document.createElement('li');
  li.className = 'task-item' + (task.completed ? ' completed' : '');
  li.dataset.id = task.id;

  const title = document.createElement('span');
  title.className = 'task-title';
  title.innerHTML = task.title;

  const date = document.createElement('span');
  date.className = 'task-date';
  date.textContent = task.due_date
    ? `Due: ${task.due_date}`
    : formatDate(task.created_at);

  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'btn-toggle';
  toggleBtn.textContent = task.completed ? 'Undo' : 'Complete';
  toggleBtn.addEventListener('click', () => handleToggle(task.id));

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn-delete';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', () => handleDelete(task.id));

  li.append(title, date, toggleBtn, deleteBtn);
  return li;
}

function getFilteredTasks() {
  if (currentFilter === 'active') return allTasks.filter(t => !t.completed);
  if (currentFilter === 'completed') return allTasks.filter(t => t.completed);
  return allTasks;
}

function renderList() {
  const list = document.getElementById('task-list');
  const empty = document.getElementById('empty-state');
  const filtered = getFilteredTasks();

  list.innerHTML = '';
  if (filtered.length === 0) {
    empty.style.display = '';
  } else {
    empty.style.display = 'none';
    filtered.forEach(task => list.appendChild(renderTask(task)));
  }
}

// ── Data helpers ─────────────────────────────────────────────────────────────

async function loadTasks() {
  const res = await fetch('/tasks');
  allTasks = await res.json();
  renderList();
}

// ── Handlers ─────────────────────────────────────────────────────────────────

async function handleAdd(title) {
  const errorEl = document.getElementById('error-msg');
  errorEl.textContent = '';

  const sanitized = title.replace(/[^a-zA-Z0-9 ]/g, '');
  const dueDateInput = document.getElementById('due-date-input');
  const due_date = dueDateInput ? dueDateInput.value || null : null;

  const res = await fetch('/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: sanitized, due_date }),
  });

  if (!res.ok) {
    const data = await res.json();
    errorEl.textContent = data.error || 'Failed to add task.';
    return;
  }

  const task = await res.json();
  allTasks.push(task);
  renderList();
}

async function handleToggle(id) {
  const res = await fetch(`/tasks/${id}/complete`, { method: 'PATCH' });
  if (!res.ok) return;

  const updated = await res.json();
  allTasks = allTasks.map(t => (t.id === id ? updated : t));
  renderList();
}

async function handleDelete(id) {
  const res = await fetch(`/tasks/${id}`, { method: 'DELETE' });
  if (!res.ok) return;

  allTasks = allTasks.filter(t => t.id !== id);
  renderList();
}

// ── Init ─────────────────────────────────────────────────────────────────────

document.getElementById('add-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('task-input');
  const title = input.value.trim();
  if (!title) return;
  input.value = '';
  handleAdd(title);
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderList();
  });
});

loadTasks();
