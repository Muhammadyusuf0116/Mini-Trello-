// ── STATE ────────────────────────────────────────────────
let allTasks    = [];
let editingId   = null;
let deletingId  = null;
let activeFilter = 'ALL';

const user = JSON.parse(localStorage.getItem('user') || '{}');

// ── INIT ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

    // Auth tekshirish:
    if (!localStorage.getItem('accessToken')) {
        window.location.href = 'index.html';
        return;
    }

    initUser();
    loadTasks();
    initEvents();
});

// ── USER ─────────────────────────────────────────────────
function initUser() {
    document.getElementById('userName').textContent = user.fullName || user.username || 'Foydalanuvchi';
    document.getElementById('userAvatar').textContent = (user.fullName || user.username || 'U')[0].toUpperCase();
}

// ── LOAD TASKS ───────────────────────────────────────────
async function loadTasks() {
    showSkeletons();

    try {
        const tasks = await api.get('/api/tasks');
        if (!tasks) return;

        allTasks = tasks;
        renderBoard(tasks);
    } catch (err) {
        console.error('Tasklarni yuklashda xato:', err);
    }
}

function showSkeletons() {
    ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE', 'CANCELLED'].forEach(status => {
        const col = document.getElementById(`tasks-${status}`);
        col.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
    });
}

// ── RENDER BOARD ─────────────────────────────────────────
function renderBoard(tasks) {
    const statuses = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE', 'CANCELLED'];

    // Ustunlarni tozalash:
    statuses.forEach(status => {
        document.getElementById(`tasks-${status}`).innerHTML = '';
        document.getElementById(`count-${status}`).textContent = '0';
    });

    // Filter qo'llash:
    const filtered = activeFilter === 'ALL'
        ? tasks
        : tasks.filter(t => t.status === activeFilter);

    // Empty state:
    const board = document.querySelector('.board');
    const empty = document.getElementById('emptyState');

    if (filtered.length === 0) {
        board.style.display = 'none';
        empty.style.display = 'block';
    } else {
        board.style.display = 'grid';
        empty.style.display = 'none';
    }

    // Task count:
    document.getElementById('taskCount').textContent =
        `${filtered.length} ta task`;

    // Tasklarni joylash:
    filtered.forEach(task => {
        const col = document.getElementById(`tasks-${task.status}`);
        if (!col) return;

        col.appendChild(createTaskCard(task));

        // Count yangilash:
        const countEl = document.getElementById(`count-${task.status}`);
        if (countEl) countEl.textContent = parseInt(countEl.textContent) + 1;
    });
}

// ── TASK CARD ─────────────────────────────────────────────
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.dataset.id = task.id;

    const priorityLabels = {
        LOW: 'Past', MEDIUM: "O'rta", HIGH: 'Yuqori', CRITICAL: 'Kritik'
    };

    const dueHtml = task.dueDate ? `
        <span class="task-due ${isDueOverdue(task.dueDate) ? 'overdue' : ''}">
            📅 ${formatDate(task.dueDate)}
        </span>
    ` : '<span></span>';

    card.innerHTML = `
        <div class="task-card-top">
            <span class="task-title">${escapeHtml(task.title)}</span>
            <span class="task-priority priority-${task.priority}">
                ${priorityLabels[task.priority] || task.priority}
            </span>
        </div>
        ${task.description ? `<p class="task-desc">${escapeHtml(task.description)}</p>` : ''}
        <div class="task-footer">
            ${dueHtml}
            <div class="task-actions">
                <button class="task-btn task-btn-edit" onclick="openEditModal(${task.id})" title="Tahrirlash">✏️</button>
                <button class="task-btn task-btn-delete" onclick="openDeleteModal(${task.id})" title="O'chirish">🗑️</button>
            </div>
        </div>
    `;

    return card;
}

// ── EVENTS ───────────────────────────────────────────────
function initEvents() {

    // Filter:
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilter = btn.dataset.status;
            renderBoard(allTasks);
        });
    });

    // Create task:
    document.getElementById('createTaskBtn').addEventListener('click', openCreateModal);

    // Modal close:
    document.getElementById('modalClose').addEventListener('click', closeTaskModal);
    document.getElementById('modalCancel').addEventListener('click', closeTaskModal);
    document.getElementById('modalSave').addEventListener('click', saveTask);

    // Delete modal:
    document.getElementById('deleteClose').addEventListener('click', closeDeleteModal);
    document.getElementById('deleteCancel').addEventListener('click', closeDeleteModal);
    document.getElementById('deleteConfirm').addEventListener('click', confirmDelete);

    // Overlay click to close:
    document.getElementById('taskModal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeTaskModal();
    });
    document.getElementById('deleteModal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeDeleteModal();
    });

    // Logout:
    document.getElementById('logoutBtn').addEventListener('click', logout);

    // ESC to close:
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeTaskModal();
            closeDeleteModal();
        }
    });
}

// ── CREATE MODAL ─────────────────────────────────────────
function openCreateModal() {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Yangi Task';
    document.getElementById('modalSave').textContent = 'Yaratish';
    document.getElementById('modalSave').dataset.text = 'Yaratish';
    clearModalForm();
    openModal('taskModal');
}

// ── EDIT MODAL ───────────────────────────────────────────
function openEditModal(id) {
    const task = allTasks.find(t => t.id === id);
    if (!task) return;

    editingId = id;
    document.getElementById('modalTitle').textContent = 'Taskni tahrirlash';
    document.getElementById('modalSave').textContent = 'Saqlash';
    document.getElementById('modalSave').dataset.text = 'Saqlash';

    document.getElementById('taskTitle').value    = task.title || '';
    document.getElementById('taskDesc').value     = task.description || '';
    document.getElementById('taskStatus').value   = task.status || 'TODO';
    document.getElementById('taskPriority').value = task.priority || 'MEDIUM';
    document.getElementById('taskDueDate').value  = task.dueDate
        ? task.dueDate.substring(0, 16) : '';

    openModal('taskModal');
}

// ── SAVE TASK ─────────────────────────────────────────────
async function saveTask() {
    const title    = document.getElementById('taskTitle').value.trim();
    const desc     = document.getElementById('taskDesc').value.trim();
    const status   = document.getElementById('taskStatus').value;
    const priority = document.getElementById('taskPriority').value;
    const dueDate  = document.getElementById('taskDueDate').value;

    clearModalError();

    if (!title) {
        showModalError('Sarlavha kiritilishi shart!');
        return;
    }

    const btn = document.getElementById('modalSave');
    setLoading(btn, true);


    const body = {
        title,
        description: desc || null,
        status,
        priority,
        dueDate: dueDate ? dueDate + ':00' : null,
    };

    try {
        let result;

        if (editingId) {
            result = await api.put(`/api/tasks/${editingId}`, body);
        } else {
            result = await api.post('/api/tasks', body);
        }

        if (!result) return;

        if (result.message && !result.id) {
            showModalError(result.message);
            return;
        }

        closeTaskModal();
        await loadTasks();

    } catch (err) {
        console.error(err);
        showModalError('Xato yuz berdi!');
    } finally {
        setLoading(btn, false);
    }
}

// ── DELETE ────────────────────────────────────────────────
function openDeleteModal(id) {
    deletingId = id;
    openModal('deleteModal');
}

async function confirmDelete() {
    if (!deletingId) return;

    const btn = document.getElementById('deleteConfirm');
    btn.disabled = true;
    btn.textContent = 'O\'chirilmoqda...';

    try {
        await api.delete(`/api/tasks/${deletingId}`);
        closeDeleteModal();
        await loadTasks();
    } catch (err) {
        console.error('O\'chirishda xato:', err);
    } finally {
        btn.disabled = false;
        btn.textContent = 'O\'chirish';
        deletingId = null;
    }
}

// ── LOGOUT ───────────────────────────────────────────────
async function logout() {
    try {
        await api.post('/api/auth/logout', {});
    } catch {}
    localStorage.clear();
    window.location.href = 'index.html';
}

// ── HELPERS ───────────────────────────────────────────────
function openModal(id) {
    document.getElementById(id).classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeTaskModal() {
    document.getElementById('taskModal').classList.remove('open');
    document.body.style.overflow = '';
    clearModalForm();
    editingId = null;
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('open');
    document.body.style.overflow = '';
    deletingId = null;
}

function clearModalForm() {
    document.getElementById('taskTitle').value    = '';
    document.getElementById('taskDesc').value     = '';
    document.getElementById('taskStatus').value   = 'TODO';
    document.getElementById('taskPriority').value = 'MEDIUM';
    document.getElementById('taskDueDate').value  = '';
    clearModalError();
}

function showModalError(msg) {
    const el = document.getElementById('modalError');
    el.textContent = msg;
    el.className = 'message error';
    el.style.display = 'block';
}

function clearModalError() {
    const el = document.getElementById('modalError');
    el.style.display = 'none';
    el.textContent = '';
}

function setLoading(btn, loading) {
    btn.disabled = loading;
    btn.textContent = loading ? 'Yuklanmoqda...' : btn.dataset.text;
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('uz-UZ', {
        day: '2-digit', month: '2-digit', year: 'numeric'
    });
}

function isDueOverdue(dateStr) {
    return new Date(dateStr) < new Date();
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}
