document.addEventListener('DOMContentLoaded', async () => {

    // ── AUTO LOGIN ────────────────────────────
    const token = localStorage.getItem('accessToken');
    const user  = JSON.parse(localStorage.getItem('user') || '{}');

    if (token && user.role) {
        redirectByRole(user.role);
        return;
    }

    // ── LOGIN FORM ────────────────────────────
    document.getElementById('loginFormEl')
        .addEventListener('submit', async (e) => {
        e.preventDefault();
        clearMessage('loginError');

        const email    = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const btn      = document.getElementById('loginBtn');

        if (!email || !password) {
            showMessage('loginError', 'Email va parol kiritilishi shart!', 'error');
            return;
        }

        setLoading(btn, true);

        try {
            const response = await fetch('http://localhost:8080/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                showMessage('loginError', data.message || 'Login xatosi!', 'error');
                return;
            }

            localStorage.setItem('accessToken',  data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);
            localStorage.setItem('user', JSON.stringify(data.user));

            redirectByRole(data.user.role);

        } catch (err) {
            showMessage('loginError', 'Server bilan aloqa yo\'q!', 'error');
        } finally {
            setLoading(btn, false);
        }
    });
});

// ── URL DAN EMAIL AUTO TO'LDIRISH ─────────
window.addEventListener('load', () => {
    const params     = new URLSearchParams(window.location.search);
    const emailParam = params.get('email');
    if (emailParam) {
        document.getElementById('loginEmail').value = emailParam;
        document.getElementById('loginPassword').focus();
    }
});

// ── HELPER FUNKSIYALAR ────────────────────
function redirectByRole(role) {
    window.location.href = role === 'ROLE_ADMIN' ? 'admin.html' : 'dashboard.html';
}

function showMessage(id, text, type) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent  = text;
    el.className    = `message ${type}`;
    el.style.display = 'block';
}

function clearMessage(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.display = 'none';
    el.textContent   = '';
}

function setLoading(btn, loading) {
    btn.disabled    = loading;
    btn.textContent = loading ? 'Yuklanmoqda...' : btn.dataset.text;
}