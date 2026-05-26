const API = {
  token() {
    return sessionStorage.getItem('sishi_token');
  },

  async request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const t = API.token();
    if (t) headers.Authorization = 'Bearer ' + t;

    const res = await fetch(path.startsWith('/api') ? path : '/api' + path, {
      ...options,
      headers
    });

    if (res.status === 401) {
      sessionStorage.clear();
      window.location.reload();
      throw new Error('Sesión expirada');
    }

    if (!res.ok) {
      let msg = res.statusText;
      try {
        const body = await res.json();
        msg = body.message || body.error || msg;
      } catch (_) { /* ignore */ }
      throw new Error(msg);
    }

    if (res.status === 204) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  },

  get(path) { return API.request(path); },
  post(path, body) { return API.request(path, { method: 'POST', body: JSON.stringify(body) }); },
  put(path, body) { return API.request(path, { method: 'PUT', body: JSON.stringify(body) }); },
  delete(path) { return API.request(path, { method: 'DELETE' }); }
};
