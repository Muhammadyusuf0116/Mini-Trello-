document.addEventListener('DOMContentLoaded', () => {

    // Token bo'lsa → dashboard ga:
    if (localStorage.getItem('accessToken')) {
        window.location.href = 'dashboard.html';
        return;
    }

    document.getElementById('registerFormEl').addEventListener('submit', async (e) => {
        e.preventDefault();
        clearMessage('registerError');

        const username = document.getElementById('regUsername').value.trim();
        const fullName = document.getElementById('regFullName').value.trim();
        const email    = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const btn      = document.getElementById('registerBtn');

        // Validatsiya:
        if (!username || !email || !password) {
            showMessage('registerError', 'Barcha majburiy maydonlarni to\'ldiring!', 'error');
            return;
        }

        if (username.length < 3) {
            showMessage('registerError', 'Username kamida 3 ta belgidan iborat bo\'lishi kerak!', 'error');
            return;
        }

        if (password.length < 6) {
            showMessage('registerError', 'Parol kamida 6 ta belgidan iborat bo\'lishi kerak!', 'error');
            return;
        }

        setLoading(btn, true);

        try {
            const response = await fetch('http://localhost:8080/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password, fullName })
            });

            const data = await response.json();

            if (!response.ok) {
                showMessage('registerError', data.message || 'Ro\'yxatdan o\'tishda xato!', 'error');
                return;
            }

            // Muvaffaqiyatli → login sahifasiga:
            showMessage('registerError', 'Muvaffaqiyatli ro\'yxatdan o\'tdingiz! Login sahifasiga o\'tilmoqda...', 'success');

            setTimeout(() => {
                window.location.href = `index.html?email=${encodeURIComponent(email)}`;
            }, 1500);

        } catch (err) {
            showMessage('registerError', 'Server bilan aloqa yo\'q!', 'error');
        } finally {
            setLoading(btn, false);
        }
    });
});

function showMessage(id, text, type) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = `message ${type}`;
    el.style.display = 'block';
}

function clearMessage(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.display = 'none';
    el.textContent = '';
}

function setLoading(btn, loading) {
    btn.disabled = loading;
    btn.textContent = loading ? 'Yuklanmoqda...' : btn.dataset.text;
}
