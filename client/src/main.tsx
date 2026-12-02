import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Student = { id: string; name: string; email: string; major: string };
const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/students`)
      .then(async (response) => {
        if (!response.ok)
          throw new Error(
            'Gagal mengambil daftar mahasiswa. Pastikan API NestJS berjalan.',
          );
        return response.json() as Promise<Student[]>;
      })
      .then(setStudents)
      .catch((reason: Error) => setError(reason.message));
  }, []);

  return (
    <main className="page">
      <header className="topbar">
        <span className="brand-mark">K</span>
        <span>
          Kampus<span className="brand-dot">.</span>
        </span>
        <span className="top-label">PORTAL AKADEMIK</span>
      </header>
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
            <p>Daftar data mahasiswa aktif</p>
          </div>
          <span className="count">{students.length} MAHASISWA</span>
        </div>
        {error ? (
          <div className="error">{error}</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>NO.</th>
                  <th>NAMA</th>
                  <th>EMAIL</th>
                  <th>PROGRAM STUDI</th>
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
                  </tr>
                ))}
                {students.length === 0 && (
                  <tr>
                    <td colSpan={4} className="empty">
                      Belum ada data mahasiswa.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <footer className="card-footer">
          Menampilkan <strong>{students.length}</strong> data mahasiswa
        </footer>
      </section>
      <footer className="page-footer">© 2026 Kampus. Portal Akademik</footer>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
