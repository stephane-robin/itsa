import { useEffect, useState } from 'react';
import {
  webcamsUrl, parseWebcams, pickWebcam, formatUpdated, WEBCAM_REFRESH_MS,
  weatherUrl, parseWeather, WEATHER_REFRESH_MS,
} from '../domain/berlin.js';
import WeatherIcon from './WeatherIcon.jsx';

// Clé gratuite de l'API Windy Webcams (fichier .env en local, variables d'environnement sur Vercel)
const WINDY_KEY = import.meta.env.VITE_WINDY_KEY;

/** Webcam de Berlin à afficher. Renvoie null si aucune n'est disponible. */
async function fetchWebcam() {
  const res = await fetch(webcamsUrl(), { headers: { 'x-windy-api-key': WINDY_KEY } });
  if (!res.ok) throw new Error(`Windy ${res.status}`);
  return pickWebcam(parseWebcams(await res.json()));
}

/** Répète une tâche à intervalle régulier tant que le composant est affiché. */
function useRepeating(task, delay, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    const run = () => task(() => alive);
    run();
    const timer = setInterval(run, delay);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [task, delay, enabled]);
}

const loadWebcamTask = (setWebcam, setFailed) => async (isAlive) => {
  try {
    const w = await fetchWebcam();
    if (!isAlive()) return;
    if (w) {
      // même webcam : on ne remplace que l'image (nouveau jeton), le lecteur n'est pas rechargé
      setWebcam((old) => (old && old.id === w.id && old.player === w.player ? { ...old, ...w } : w));
    } else setFailed(true);
  } catch {
    if (isAlive()) setFailed(true);
  }
};

const loadWeatherTask = (setWeather) => async (isAlive) => {
  try {
    const w = parseWeather(await (await fetch(weatherUrl())).json());
    if (isAlive() && w) setWeather(w);
  } catch {
    /* hors ligne ou service indisponible : on garde la dernière météo affichée */
  }
};

/**
 * Carte "Berlin aujourd'hui" : lecteur Windy d'une webcam de Berlin, en grand,
 * avec le lieu et la météo actuelle en dessous.
 * Le lecteur montre le direct quand la webcam en propose un, sinon le timelapse du jour.
 * Sans lecteur disponible, la petite image de la webcam est affichée à la place.
 */
export default function BerlinCard() {
  const [webcam, setWebcam] = useState(null);
  const [webcamFailed, setWebcamFailed] = useState(!WINDY_KEY);
  const [weather, setWeather] = useState(null);

  const [webcamTask] = useState(() => loadWebcamTask(setWebcam, setWebcamFailed));
  const [weatherTask] = useState(() => loadWeatherTask(setWeather));
  useRepeating(webcamTask, WEBCAM_REFRESH_MS, Boolean(WINDY_KEY));
  useRepeating(weatherTask, WEATHER_REFRESH_MS);

  if (webcamFailed && !weather) return null; // rien à montrer (hors ligne par exemple)

  return (
    <section className="berlin-card">
      <h2 className="card-title">Berlin aujourd'hui</h2>
      <div className="berlin-media">
        {webcam?.player && (
          <div className="berlin-player">
            <iframe
              src={webcam.player}
              title={`Webcam Berlin : ${webcam.title}`}
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        )}

        {webcam && !webcam.player && (
          // pas de lecteur : petite image, à sa taille d'origine et reliée à Windy (conditions d'utilisation)
          <a href={webcam.link} target="_blank" rel="noreferrer" className="berlin-webcam">
            <img
              src={webcam.src}
              width={webcam.width ?? undefined}
              height={webcam.height ?? undefined}
              alt={`Webcam Berlin : ${webcam.title}`}
              className="berlin-photo"
            />
          </a>
        )}

        {!webcam && !webcamFailed && <div className="berlin-player berlin-placeholder" />}

        <div className="berlin-info">
          {webcam && (
            <p className="berlin-place">
              {webcam.title}
              <span className={`berlin-live ${webcam.isLive ? 'is-live' : ''}`}>
                {webcam.isLive ? '● Live' : `Timelapse · ${formatUpdated(webcam.updated)}`}
              </span>
            </p>
          )}
          {weather && (
            <div className="berlin-weather" title={weather.label}>
              <WeatherIcon kind={weather.kind} size={48} />
              <div>
                <span className="berlin-temp">{weather.temperature}°C</span>
                <span className="berlin-sky">{weather.label}</span>
              </div>
            </div>
          )}
        </div>
      </div>
      <p className="berlin-credit">
        {webcam && (
          <>
            webcam :{' '}
            <a href={webcam.link} target="_blank" rel="noreferrer">Windy.com</a>
            {' · '}
          </>
        )}
        météo : <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
      </p>
    </section>
  );
}
