const BASE_URL = 'http://localhost:8080';

const api = {

    getToken() {
        return localStorage.getItem('accessToken');
    },

    async request(url, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        let response = await fetch(BASE_URL + url, {
            ...options,
            headers
        });

        // Token muddati tugagan — refresh qilib qayta yuborish:
        if (response.status === 401) {
            const refreshed = await this.refreshToken();

            if (refreshed) {
                headers['Authorization'] = `Bearer ${this.getToken()}`;
                response = await fetch(BASE_URL + url, { ...options, headers });
            } else {
                localStorage.clear();
                window.location.href = 'index.html';
                return null;
            }
        }

        return response;
    },

    async refreshToken() {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) return false;

        try {
            const response = await fetch(BASE_URL + '/api/auth/refresh', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken })
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('accessToken', data.accessToken);
                return true;
            }

            return false;
        } catch {
            return false;
        }
    },

    async get(url) {
        const response = await this.request(url);
        if (!response) return null;
        return response.json();
    },

    async post(url, body) {
        const response = await this.request(url, {
            method: 'POST',
            body: JSON.stringify(body)
        });
        if (!response) return null;
        return response.json();
    },

    async put(url, body) {
        const response = await this.request(url, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
        if (!response) return null;
        return response.json();
    },

    async patch(url, body) {
        const response = await this.request(url, {
            method: 'PATCH',
            body: body !== undefined ? JSON.stringify(body) : undefined
        });
        if (!response) return null;
        if (response.status === 204) return null;
        return response.json();
    },

async delete(url) {
    const response = await this.request(url, {
        method: 'DELETE'
    });

    if (!response) return null;

    if (response.status === 204) {
        return null;
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}
};