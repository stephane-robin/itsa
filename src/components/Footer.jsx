import { useEffect, useRef, useState } from 'react';

const MUSIC_SRC = '/musique.mp3'; // fichier placé dans le dossier public/
const MUSIC_VOLUME = 0.35; // volume doux, entre 0 et 1

/** Icône haut-parleur : avec des ondes quand la musique joue, barrée quand elle est coupée. */
function SpeakerIcon({ on }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      {on ? (
        <path
          d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"
          fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
        />
      ) : (
        <path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  );
}

/**
 * Pied de page + musique d'ambiance.
 * Le footer est affiché sur toutes les pages sans être recréé (il est hors des <Routes>),
 * donc la musique continue quand on change de page.
 * Au lancement, la musique est coupée : elle ne démarre que sur un clic de l'utilisateur.
 */
export default function Footer() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = MUSIC_VOLUME;
  }, []);

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    try {
      await audio.play(); // autorisé par le navigateur car déclenché par un clic
      setPlaying(true);
      setUnavailable(false);
    } catch {
      setUnavailable(true); // fichier absent ou lecture refusée
    }
  }

  const label = playing ? 'Couper la musique' : 'Activer la musique';

  return (
    <footer>
      <p className="pied">          
        <img src="/symbole.png" alt="S.Robin" className="logo-icon" />
        S. Robin
      </p>
      <p className="pied">
        <button
          type="button"
          className={`music-toggle ${playing ? 'on' : ''}`}
          onClick={toggleMusic}
          aria-pressed={playing}
          aria-label={label}
          title={unavailable ? 'Musique indisponible' : label}
        >
          <SpeakerIcon on={playing} />
        </button>
        Musique : Jonas Blakewood - Pixabay
      </p>
      <p className="pied">
        Illustration originale : Kinjal's Click - Unsplash
      </p>
      {/* loop : la musique (45 s) recommence en boucle ; preload="none" : rien n'est téléchargé avant le premier clic */}
      <audio ref={audioRef} src={MUSIC_SRC} loop preload="none" />
    </footer>
  );
}