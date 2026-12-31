import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { isConfigured } from './services/supabase.js';
import { StatsProvider } from './context/StatsContext.jsx';
import Header from './components/Header.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Quiz from './pages/Quiz.jsx';
import Revision from './pages/Revision.jsx';
import Training from './pages/Training.jsx';
import Genres from './pages/Genres.jsx';
import Completion from './pages/Completion.jsx';
import Croises from './pages/Croises.jsx';
import Selection from './pages/Selection.jsx';
import Footer from './components/Footer.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import { GemsProvider } from './context/GemsContext.jsx';
import GemsOverlay from './components/GemsOverlay.jsx';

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
    <AuthProvider>
      <StatsProvider>
      <GemsProvider>
        <Header />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/revision" element={<Revision />} />
          <Route path="/training" element={<Training />} />
          <Route path="/genres" element={<Genres />} />
          <Route path="/ausfuellen" element={<Completion />} />
          <Route path="/croises" element={<Croises />} />
          <Route path="/selection" element={<Selection />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<Login />} />
        </Routes>
        <Footer />
        <GemsOverlay />
      </GemsProvider>
      </StatsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
