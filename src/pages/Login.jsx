import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signIn, signOut } from '../services/authService.js';
import { useAuth } from '../context/AuthContext.jsx';
import Toast from '../components/Toast.jsx';
import { useToast } from '../hooks/useToast.js';

export default function Login() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const { toast, showToast } = useToast();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password || busy) return;
    setBusy(true);
    try {
      await signIn(email, password);
      navigate('/');
    } catch {
      // Message volontairement vague : on ne dit pas si c'est l'e-mail ou le mot de passe.
      showToast('error', 'Identifiant ou mot de passe incorrect');
      setPassword('');
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    try {
      await signOut();
      showToast('ok', 'Déconnecté');
    } catch (err) {
      showToast('error', `Erreur : ${err.message}`);
    }
  }

  return (
    <main className="page login">
      <section className="card login-card">
        {user ? (
          <>
            <h2 className="card-title">Angemeldet als</h2>
            <p>
              {user.email}.
            </p>
            <div className="row">
              <Link to="/" className="button">Dashboard</Link>
              <button type="button" className="button" onClick={handleSignOut}>
                Abmelden
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="card-title">Anmelden</h2>
            <form className="login-form" onSubmit={handleSubmit}>
              <label>
                E-mail
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  autoFocus
                />
              </label>
              <label>
                Passwort
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </label>
              <button type="submit" className="button" disabled={busy || !email.trim() || !password}>
                {busy ? '…' : 'Anmelden'}
              </button>
            </form>
          </>
        )}
      </section>
      <Toast toast={toast} />
    </main>
  );
}
