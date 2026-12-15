import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../api/client.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('cc_theme') || 'light');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cc_theme', theme);
  }, [theme]);

  useEffect(() => {
    const token = localStorage.getItem('cc_token');
    if (!token) {
      setAuthReady(true);
      return;
    }
    apiFetch('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => {
        localStorage.removeItem('cc_token');
        setUser(null);
      })
      .finally(() => setAuthReady(true));
  }, []);

  function showToast(message) {
    setToast(message);
    setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3400);
  }

  async function login({ rollOrId, password }) {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ rollOrId, password }),
    });
    localStorage.setItem('cc_token', res.token);
    setUser(res.user);
    return res.user;
  }

  async function register({ rollOrId, name, password, role }) {
    const res = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ rollOrId, name, password, role }),
    });
    localStorage.setItem('cc_token', res.token);
    setUser(res.user);
    return res.user;
  }

  function logout() {
    localStorage.removeItem('cc_token');
    setUser(null);
  }

  function toggleTheme() {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        theme,
        toggleTheme,
        login,
        register,
        logout,
        showToast,
      }}
    >
      {children}
      {toast && <div className="toast">{toast}</div>}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
