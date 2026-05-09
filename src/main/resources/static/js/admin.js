// ── STATE ─────────────────────────────────────────────
let allUsers    = [];
let allTasks    = [];
let deletingType = null;   // 'user' | 'task'
let deletingId   = null;
let assigningTaskId = null;

const user = JSON.parse(localStorage.getItem('user') || '{}');

// ── INIT ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

    // Auth + Role tekshirish:
    if (!localStorage.getItem('accessToken')) {
        window.location.href = 'index.html';
        return;
    }
    if (user.role !== 'ROLE_ADMIN') {
        window.location.href = 'dashboard.html';
        return;
    }

    initUser();
    initTabs();
    initEvents();
    loadStats();
});

// ── USER INFO ──────────────────────────────────────────
function initUser() {
    document.getElementById('userName').textContent = user.fullName || user.username || 'Admin';
    document.getElementById('userAvatar').textContent = (user.fullName || user.username || 'A')[0].toUpperCase();
}

// ── TABS ───────────────────────────────────────────────
function initTabs() {
    document.querySelectorAll('.sidebar-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;

            document.querySelectorAll('.sidebar-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            document.getElementById(`tab-${tab}`).classList.add('active');

            // Tab ochilganda ma'lumot yuklash:
            if (tab === 'stats')  loadStats();
            if (tab === 'users')  loadUsers();
            if (tab === 'tasks')  loadAdminTasks();
        });
    });
}

// ── EVENTS ────────────────────────────────────────────
function initEvents() {
    document.getElementById('refreshStats').addEventListener('click', loadStats);
    document.getElementById('refreshUsers').addEventListener('click', loadUsers);
    document.getElementById('refreshTasks').addEventListener('click', loadAdminTasks);

    document.getElementById('logoutBtn').addEventListener('click', logout);

    // Delete modal:
    document.getElementById('deleteClose').addEventListener('click', closeDeleteModal);
    document.getElementById('deleteCancel').addEventListener('click', closeDeleteModal);
    document.getElementById('deleteConfirm').addEventListener('click', confirmDelete);
    document.getElementById('deleteModal').addEventListener('click', e => {
        if (e.target === e.currentTarget) closeDeleteModal();
    });

    // Assign modal:
    document.getElementById('assignClose').addEventListener('click', closeAssignModal);
    document.getElementById('assignCancel').addEventListener('click', closeAssignModal);
    document.getElementById('assignConfirm').addEventListener('click', confirmAssign);
    document.getElementById('assignModal').addEventListener('click', e => {
        if (e.target === e.currentTarget) closeAssignModal();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            closeDeleteModal();
            closeAssignModal();
        }
    });
}

// ── STATS ─────────────────────────────────────────────
async function loadStats() {
    try {
        const data = await api.get('/api/admin/stats');
        if (!data) return;

        document.getElementById('totalUsers').textContent  = data.totalUsers  ?? '—';
        document.getElementById('totalAdmins').textContent = data.totalAdmins ?? '—';
        document.getElementById('totalTasks').textContent  = data.totalTasks  ?? '—';
        document.getElementById('doneTasks').textContent   = data.tasksByStatus?.DONE ?? '—';

        renderStatusBars(data.tasksByStatus || {}, data.totalTasks || 0);

    } catch (err) {
        console.error('Statistika xato:', err);
    }
}

function renderStatusBars(statusData, total) {
    const statuses = [
        { key: 'TODO',        label: 'Bajarilmagan',        cls: 'bar-todo' },
        { key: 'IN_PROGRESS', label: 'Jarayonda',           cls: 'bar-in-progress' },
        { key: 'IN_REVIEW',   label: "Ko'rib chiqilmoqda",  cls: 'bar-in-review' },
        { key: 'DONE',        label: 'Bajarilgan',          cls: 'bar-done' },
        { key: 'CANCELLED',   label: 'Bekor qilingan',      cls: 'bar-cancelled' },
    ];

    const container = document.getElementById('statusBars');
    container.innerHTML = '';

    statuses.forEach(({ key, label, cls }) => {
        const count = statusData[key] || 0;
        const pct   = total > 0 ? Math.round((count / total) * 100) : 0;

        const item = document.createElement('div');
        item.className = 'status-bar-item';
        item.innerHTML = `
            <span class="status-bar-label">${label}</span>
            <div class="status-bar-track">
                <div class="status-bar-fill ${cls}" style="width: 0%"
                     data-width="${pct}%"></div>
            </div>
            <span class="status-bar-count">${count}</span>
        `;
        container.appendChild(item);
    });

    // Animate bars:
    requestAnimationFrame(() => {
        container.querySelectorAll('.status-bar-fill').forEach(bar => {
            bar.style.width = bar.dataset.width;
        });
    });
}

// ── USERS ─────────────────────────────────────────────
async function loadUsers() {
    document.getElementById('usersBody').innerHTML =
        '<tr><td colspan="6" class="table-loading">Yuklanmoqda...</td></tr>';

    try {
        const users = await api.get('/api/admin/users');
        if (!users) return;

        allUsers = users;
        renderUsersTable(users);

    } catch (err) {
        document.getElementById('usersBody').innerHTML =
            '<tr><td colspan="6" class="table-loading">Xato yuz berdi!</td></tr>';
    }
}

function renderUsersTable(users) {
    const tbody = document.getElementById('usersBody');

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="table-loading">Foydalanuvchilar yo\'q</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(u => `
        <tr>
            <td style="color:var(--muted);font-size:12px">#${u.id}</td>
            <td><strong>${escapeHtml(u.username)}</strong></td>
            <td>${escapeHtml(u.fullName || '—')}</td>
            <td style="color:var(--muted)">${escapeHtml(u.email)}</td>
            <td>
                <span class="badge ${u.role === 'ROLE_ADMIN' ? 'badge-admin' : 'badge-user'}">
                    ${u.role === 'ROLE_ADMIN' ? '🛡️ Admin' : '👤 User'}
                </span>
            </td>
            <td>
                <div class="action-btns">
                    ${u.role !== 'ROLE_ADMIN'
                        ? `<button class="btn-action btn-make-admin" onclick="changeRole(${u.id}, 'ROLE_ADMIN')">Admin qilish</button>`
                        : `<button class="btn-action btn-make-user" onclick="changeRole(${u.id}, 'ROLE_USER')">User qilish</button>`
                    }
                    ${u.id !== user.id
                        ? `<button class="btn-action btn-del" onclick="openDeleteModal('user', ${u.id}, '${escapeHtml(u.username)}')">O'chirish</button>`
                        : '<span style="font-size:12px;color:var(--muted)">Bu siz</span>'
                    }
                </div>
            </td>
        </tr>
    `).join('');
}

// ── CHANGE ROLE ───────────────────────────────────────
async function changeRole(id, role) {
    try {
        const endpoint = role === 'ROLE_ADMIN'
            ? `/api/admin/users/${id}/make-admin`
            : `/api/admin/users/${id}/make-user`;

        await api.patch(endpoint);
        await loadUsers();

    } catch (err) {
        console.error('Role o\'zgartirishda xato:', err);
    }
}

// ── ADMIN TASKS ───────────────────────────────────────
async function loadAdminTasks() {
    document.getElementById('tasksBody').innerHTML =
        '<tr><td colspan="6" class="table-loading">Yuklanmoqda...</td></tr>';

    try {
        const tasks = await api.get('/api/admin/tasks');
        if (!tasks) return;

        allTasks = tasks;

        // Assign modal uchun users ham yuklansin:
        if (allUsers.length === 0) {
            const users = await api.get('/api/admin/users');
            if (users) allUsers = users;
        }

        renderTasksTable(tasks);

    } catch (err) {
        document.getElementById('tasksBody').innerHTML =
            '<tr><td colspan="6" class="table-loading">Xato yuz berdi!</td></tr>';
    }
}

function renderTasksTable(tasks) {
    const tbody = document.getElementById('tasksBody');

    if (tasks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="table-loading">Tasklar yo\'q</td></tr>';
        return;
    }

    const statusLabels = {
        TODO: 'Bajarilmagan', IN_PROGRESS: 'Jarayonda',
        IN_REVIEW: "Ko'rib chiqilmoqda", DONE: 'Bajarilgan', CANCELLED: 'Bekor qilingan'
    };

    const statusBadge = {
        TODO: 'badge-todo', IN_PROGRESS: 'badge-in-progress',
        IN_REVIEW: 'badge-in-review', DONE: 'badge-done', CANCELLED: 'badge-cancelled'
    };

    const priorityLabels = {
        LOW: 'Past', MEDIUM: "O'rta", HIGH: 'Yuqori', CRITICAL: 'Kritik'
    };

    const priorityBadge = {
        LOW: 'badge-low', MEDIUM: 'badge-medium',
        HIGH: 'badge-high', CRITICAL: 'badge-critical'
    };

    tbody.innerHTML = tasks.map(t => `
        <tr>
            <td style="color:var(--muted);font-size:12px">#${t.id}</td>
            <td><strong>${escapeHtml(t.title)}</strong></td>
            <td>
                <span class="badge ${statusBadge[t.status] || ''}">
                    ${statusLabels[t.status] || t.status}
                </span>
            </td>
            <td>
                <span class="badge ${priorityBadge[t.priority] || ''}">
                    ${priorityLabels[t.priority] || t.priority}
                </span>
            </td>
            <td style="color:var(--muted)">
                ${t.assignedUsername ? `👤 ${escapeHtml(t.assignedUsername)}` : '—'}
            </td>
            <td>
                <div class="action-btns">
                    <button class="btn-action btn-assign"
                        onclick="openAssignModal(${t.id})">Biriktirish</button>
                    <button class="btn-action btn-del"
                        onclick="openDeleteModal('task', ${t.id}, '${escapeHtml(t.title)}')">O'chirish</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// ── ASSIGN MODAL ──────────────────────────────────────
function openAssignModal(taskId) {
    assigningTaskId = taskId;

    const select = document.getElementById('assignUserId');
    select.innerHTML = allUsers.map(u =>
        `<option value="${u.id}">${escapeHtml(u.username)} — ${escapeHtml(u.fullName || u.email)}</option>`
    ).join('');

    openModal('assignModal');
}

async function confirmAssign() {
    const userId = document.getElementById('assignUserId').value;
    const btn    = document.getElementById('assignConfirm');

    setLoading(btn, true);

    try {
        await api.patch(`/api/admin/tasks/${assigningTaskId}/assign/${userId}`);
        closeAssignModal();
        await loadAdminTasks();
    } catch (err) {
        console.error('Biriktirish xato:', err);
    } finally {
        setLoading(btn, false);
    }
}

// ── DELETE ────────────────────────────────────────────
function openDeleteModal(type, id, name) {
    deletingType = type;
    deletingId   = id;

    document.getElementById('deleteTitle').textContent =
        type === 'user' ? 'Foydalanuvchini o\'chirish' : 'Taskni o\'chirish';
    document.getElementById('deleteText').textContent =
        `"${name}" ni o'chirishni tasdiqlaysizmi? Bu amalni qaytarib bo'lmaydi.`;

    openModal('deleteModal');
}

async function confirmDelete() {
    const btn = document.getElementById('deleteConfirm');
    btn.disabled = true;
    btn.textContent = 'O\'chirilmoqda...';

    try {
        if (deletingType === 'user') {
            await api.delete(`/api/admin/users/${deletingId}`);
            closeDeleteModal();
            await loadUsers();
        } else {
            await api.delete(`/api/admin/tasks/${deletingId}`);
            closeDeleteModal();
            await loadAdminTasks();
        }
    } catch (err) {
        console.error('O\'chirishda xato:', err);
    } finally {
        btn.disabled = false;
        btn.textContent = 'O\'chirish';
        deletingId   = null;
        deletingType = null;
    }
}

// ── LOGOUT ────────────────────────────────────────────
async function logout() {
    try { await api.post('/api/auth/logout', {}); } catch {}
    localStorage.clear();
    window.location.href = 'index.html';
}

// ── HELPERS ───────────────────────────────────────────
function openModal(id) {
    document.getElementById(id).classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('open');
    document.body.style.overflow = '';
}

function closeAssignModal() {
    document.getElementById('assignModal').classList.remove('open');
    document.body.style.overflow = '';
    assigningTaskId = null;
}

function setLoading(btn, loading) {
    btn.disabled = loading;
    btn.textContent = loading ? 'Yuklanmoqda...' : btn.dataset.text;
}

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(String(str)));
    return div.innerHTML;
}
