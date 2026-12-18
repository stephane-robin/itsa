import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { isConfigured } from './services/supabase.js';
import { StatsProvider } from './context/StatsContext.jsx';
import Header from './components/Header.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Quiz from './pages/Quiz.jsx';
import Revision from './pages/Revision.jsx';
import Footer from './components/Footer.jsx';

function MissingConfig() {
  return (
    <main className="page">
      <section className="card">
        <h2 className="card-title">Configuration manquante</h2>
        <p>
          Renseigne <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_KEY</code> dans le fichier{' '}
          <code>.env</code> (en local) ou dans les variables d'environnement de Vercel, puis relance l'appli.
        </p>
      </section>
    </main>
  );
}

export default function App() {
  if (!isConfigured) return <MissingConfig />;

  return (
    <BrowserRouter>
      <StatsProvider>
        <Header />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/revision" element={<Revision />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
      </StatsProvider>
    </BrowserRouter>
  );
}
