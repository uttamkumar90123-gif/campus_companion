import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

const ROLES = [
  { value: 'student', label: 'Student' },
  { value: 'faculty', label: 'Faculty' },
  { value: 'admin', label: 'Admin' },
];

export default function LoginPage() {
  const { login, register, showToast } = useApp();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [rollOrId, setRollOrId] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await register({ rollOrId, name: name || rollOrId, password, role });
        showToast('Account created and signed in.');
      } else {
        await login({ rollOrId, password });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'var(--paper)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 410,
          background: 'var(--paper-raised)',
          border: '1px solid var(--line)',
          boxShadow: 'var(--shadow)',
          padding: '34px 32px 30px',
          borderRadius: 4,
        }}
      >
        <div
          style={{
            fontFamily: 'Fraunces, serif',
            fontWeight: 700,
            fontSize: 12.5,
            letterSpacing: '1.2px',
            color: 'var(--gold)',
          }}
        >
          CAMPUS COMPANION
        </div>
        <h1
          style={{
            margin: '6px 0 6px',
            fontSize: 28,
            fontWeight: 600,
            color: 'var(--heading)',
          }}
        >
          {mode === 'register' ? 'Create account' : 'Sign in'}
        </h1>
        <p style={{ margin: '0 0 22px', color: 'var(--ink-soft)', fontSize: 14.5, lineHeight: 1.5 }}>
          Use your institutional roll number to reach your timetable, notices, and assignments in one place.
        </p>

        {/* Auth mode tabs */}
        <div
          style={{
            display: 'flex',
            gap: 16,
            borderBottom: '1px solid var(--line)',
            marginBottom: 18,
          }}
        >
          {[
            { id: 'login', label: 'Sign in' },
            { id: 'register', label: 'Register' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                setError('');
              }}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: mode === tab.id ? '2px solid var(--gold)' : '2px solid transparent',
                padding: '0 0 8px',
                fontSize: 12.5,
                fontWeight: 600,
                color: mode === tab.id ? 'var(--heading)' : 'var(--ink-soft)',
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <label style={labelStyle}>Roll number or staff ID</label>
          <input
            className="input-field"
            value={rollOrId}
            onChange={(e) => setRollOrId(e.target.value)}
            placeholder="e.g. 21CS1042"
            required
          />

          {mode === 'register' && (
            <div style={{ marginTop: 14 }}>
              <label style={labelStyle}>Full name</label>
              <input
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
              />
            </div>
          )}

          <div style={{ marginTop: 14 }}>
            <label style={labelStyle}>Password</label>
            <input
              className="input-field"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          {mode === 'register' && (
            <div style={{ marginTop: 16 }}>
              <label style={labelStyle}>Role</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {ROLES.map((r) => {
                  const selected = r.value === role;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setRole(r.value)}
                      style={{
                        flex: 1,
                        padding: '10px 0',
                        borderRadius: 2,
                        border: `1px solid ${selected ? 'var(--indigo)' : 'var(--line)'}`,
                        background: selected ? 'var(--indigo)' : 'var(--paper)',
                        color: selected ? '#ffffff' : 'var(--ink-soft)',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <div
              style={{
                marginTop: 14,
                padding: '9px 12px',
                background: 'var(--red-soft)',
                color: 'var(--red)',
                borderRadius: 4,
                fontSize: 12.5,
                fontWeight: 500,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: 22, padding: '12px 16px', fontSize: 15 }}
          >
            {loading ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  marginBottom: 6,
  fontSize: 12.5,
  fontWeight: 600,
  color: 'var(--heading)',
};
