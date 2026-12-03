import React, { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Student = { id: string; name: string; email: string; major: string };
type AuthUser = { id: string; name: string; email: string };

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
const TOKEN_KEY = 'kampus_access_token';
const USER_KEY = 'kampus_auth_user';

async function parseErrorMessage(response: Response, fallback: string) {
  try {
    const body = (await response.json()) as { message?: string | string[] };
    if (Array.isArray(body.message)) return body.message.join(', ');
    if (body.message) return body.message;
  } catch {
    // ignore JSON parse error
  }
  return fallback;
}

function App() {
  const [token, setToken] = useState<string>(
    () => localStorage.getItem(TOKEN_KEY) ?? '',
  );
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  });

  // Auth form state
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authNotice, setAuthNotice] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Students CRUD state
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentMajor, setStudentMajor] = useState('');

  const logout = useCallback((message?: string) => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken('');
    setUser(null);
    setStudents([]);
    if (message) setAuthNotice({ type: 'err', text: message });
  }, []);

  const fetchStudents = useCallback(async () => {
    if (!token) return;
    setError('');
    try {
      const response = await fetch(`${API}/students`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.status === 401) {
        logout('Sesi berakhir atau token tidak valid (401). Silakan login ulang.');
        return;
      }
      if (!response.ok) {
        throw new Error(
          await parseErrorMessage(
            response,
            'Gagal mengambil daftar mahasiswa. Pastikan API NestJS berjalan.',
          ),
        );
      }
      const data = (await response.json()) as Student[];
      setStudents(data);
    } catch (reason) {
      setError((reason as Error).message);
    }
  }, [token, logout]);

  useEffect(() => {
    if (token) {
      void fetchStudents();
    }
  }, [token, fetchStudents]);

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        authMode === 'login'
          ? { email: authEmail, password: authPassword }
          : { name: authName, email: authEmail, password: authPassword };

      const response = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const fallback =
          response.status === 429
            ? 'Terlalu banyak percobaan login (429). Coba lagi nanti.'
            : 'Autentikasi gagal.';
        throw new Error(await parseErrorMessage(response, fallback));
      }

      if (authMode === 'register') {
        setAuthNotice({
          type: 'ok',
          text: 'Registrasi berhasil! Silakan login dengan akun Anda.',
        });
        setAuthMode('login');
        setAuthPassword('');
      } else {
        const data = (await response.json()) as {
          accessToken: string;
          user: AuthUser;
        };
        localStorage.setItem(TOKEN_KEY, data.accessToken);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        setToken(data.accessToken);
        setUser(data.user);
        setAuthPassword('');
      }
    } catch (reason) {
      setAuthNotice({ type: 'err', text: (reason as Error).message });
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleStudentSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const isEditing = editingId !== null;
    const url = isEditing ? `${API}/students/${editingId}` : `${API}/students`;
    const method = isEditing ? 'PATCH' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: studentName,
          email: studentEmail,
          major: studentMajor,
        }),
      });

      if (response.status === 401) {
        logout('Sesi tidak valid (401). Silakan login ulang.');
        return;
      }
      if (!response.ok) {
        throw new Error(
          await parseErrorMessage(response, 'Gagal menyimpan data mahasiswa.'),
        );
      }

      setEditingId(null);
      setStudentName('');
      setStudentEmail('');
      setStudentMajor('');
      await fetchStudents();
    } catch (reason) {
      setError((reason as Error).message);
    }
  }

  function startEdit(student: Student) {
    setEditingId(student.id);
    setStudentName(student.name);
    setStudentEmail(student.email);
    setStudentMajor(student.major);
  }

  async function handleDelete(id: string) {
    setError('');
    try {
      const response = await fetch(`${API}/students/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.status === 401) {
        logout('Sesi tidak valid (401). Silakan login ulang.');
        return;
      }
      if (!response.ok) {
        throw new Error(
          await parseErrorMessage(response, 'Gagal menghapus mahasiswa.'),
        );
      }
      await fetchStudents();
    } catch (reason) {
      setError((reason as Error).message);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <span className="brand-mark">K</span>
        <span>
          Kampus<span className="brand-dot">.</span>
        </span>
        {user ? (
          <div className="user-bar">
            <span>{user.name}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => logout()}
            >
              Logout
            </button>
          </div>
        ) : (
          <span className="top-label">PORTAL AKADEMIK</span>
        )}
      </header>

      {!token ? (
        <section className="auth-wrap">
          <div className="intro" style={{ paddingTop: 32, paddingBottom: 20 }}>
            <div className="eyebrow">
              <span></span> AUTENTIKASI JWT
            </div>
            <h1>{authMode === 'login' ? 'Masuk ke Portal' : 'Buat Akun'}</h1>
            <p>Login diperlukan untuk mengakses dan mengelola data mahasiswa.</p>
          </div>
          <div className="card">
            <div className="tabs">
              <button
                type="button"
                className={`tab ${authMode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('login');
                  setAuthNotice(null);
                }}
              >
                Login
              </button>
              <button
                type="button"
                className={`tab ${authMode === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('register');
                  setAuthNotice(null);
                }}
              >
                Register
              </button>
            </div>
            {authNotice && (
              <div className={`notice ${authNotice.type}`}>
                {authNotice.text}
              </div>
            )}
            <form className="form" onSubmit={handleAuthSubmit}>
              {authMode === 'register' && (
                <div className="field">
                  <label>Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Contoh: Dimas Pratama"
                  />
                </div>
              )}
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="nama@kampus.ac.id"
                />
              </div>
              <div className="field">
                <label>Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                />
              </div>
              <button type="submit" className="btn" disabled={authLoading}>
                {authLoading
                  ? 'Memproses...'
                  : authMode === 'login'
                    ? 'Login'
                    : 'Register'}
              </button>
            </form>
          </div>
        </section>
      ) : (
        <>
          <section className="intro">
            <div className="eyebrow">
              <span></span> DATA AKADEMIK
            </div>
            <h1>Daftar Mahasiswa</h1>
            <p>Informasi mahasiswa yang terdaftar dalam sistem akademik.</p>
          </section>
          <section className="card">
            <div className="card-heading">
              <div>
                <h2>Mahasiswa</h2>
                <p>Daftar data mahasiswa aktif (terproteksi JWT)</p>
              </div>
              <span className="count">{students.length} MAHASISWA</span>
            </div>

            <form className="form-inline" onSubmit={handleStudentSubmit}>
              <div className="field">
                <label>Nama</label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Nama mahasiswa"
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="email@kampus.ac.id"
                />
              </div>
              <div className="field">
                <label>Program Studi</label>
                <input
                  type="text"
                  required
                  value={studentMajor}
                  onChange={(e) => setStudentMajor(e.target.value)}
                  placeholder="Teknik Informatika"
                />
              </div>
              <div className="actions">
                <button type="submit" className="btn">
                  {editingId ? 'Update' : 'Tambah'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setEditingId(null);
                      setStudentName('');
                      setStudentEmail('');
                      setStudentMajor('');
                    }}
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            {error && <div className="error">{error}</div>}
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>NO.</th>
                    <th>NAMA</th>
                    <th>EMAIL</th>
                    <th>PROGRAM STUDI</th>
                    <th>AKSI</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, index) => (
                    <tr key={student.id}>
                      <td>
                        <span className="number">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </td>
                      <td>
                        <div className="student-name">
                          <span className="avatar">
                            {student.name.charAt(0).toUpperCase()}
                          </span>
                          <strong>{student.name}</strong>
                        </div>
                      </td>
                      <td className="email">{student.email}</td>
                      <td>
                        <span className="major">{student.major}</span>
                      </td>
                      <td>
                        <div className="actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => startEdit(student)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(student.id)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr>
                      <td colSpan={5} className="empty">
                        Belum ada data mahasiswa.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <footer className="card-footer">
              Menampilkan <strong>{students.length}</strong> data mahasiswa
            </footer>
          </section>
        </>
      )}
      <footer className="page-footer">© 2026 Kampus. Portal Akademik</footer>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
