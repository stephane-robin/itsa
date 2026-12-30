import { useEffect, useState } from 'react';
import {
  BERLIN, webcamsUrl, parseWebcams, pickWebcam, formatUpdated, WEBCAM_REFRESH_MS,
  weatherUrl, parseWeather, WEATHER_REFRESH_MS,
} from '../domain/berlin.js';
import WeatherIcon from './WeatherIcon.jsx';

// Clé gratuite de l'API Windy Webcams (fichier .env en local, variables d'environnement sur Vercel)
const WINDY_KEY = import.meta.env.VITE_WINDY_KEY;

/** Première webcam disponible parmi celles choisies (WEBCAM_IDS). Renvoie null si aucune. */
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
      // même webcam en direct : on garde l'objet, pour ne pas recharger le lecteur
      setWebcam((old) => (old && w.live && old.id === w.id && old.live === w.live ? old : w));
      setFailed(false);
    } else setFailed(true);
  } catch {
    if (isAlive()) setFailed(true);
  }
};

/**
 * Carte "… aujourd'hui" : image actuelle d'une webcam choisie à la main (ou son direct, s'il existe),
 * avec la météo actuelle du même lieu. Le titre reprend la ville de la webcam.
 * Sans webcam disponible, la carte montre la météo de Berlin seule.
 */
export default function BerlinCard() {
  const [webcam, setWebcam] = useState(null);
  const [webcamFailed, setWebcamFailed] = useState(!WINDY_KEY);
  const [weather, setWeather] = useState(null);

  const [webcamTask] = useState(() => loadWebcamTask(setWebcam, setWebcamFailed));
  useRepeating(webcamTask, WEBCAM_REFRESH_MS, Boolean(WINDY_KEY));

  // météo à l'endroit de la webcam ; Berlin si aucune webcam n'est disponible
  const hasCoords = webcam?.latitude != null && webcam?.longitude != null;
  const lat = hasCoords ? webcam.latitude : webcamFailed ? BERLIN.latitude : null;
  const lon = hasCoords ? webcam.longitude : webcamFailed ? BERLIN.longitude : null;
  useEffect(() => {
    if (lat == null) return undefined; // on attend de connaître la webcam
    let alive = true;
    const load = async () => {
      try {
        const w = parseWeather(await (await fetch(weatherUrl(lat, lon))).json());
        if (alive && w) setWeather(w);
      } catch {
        /* hors ligne ou service indisponible : on garde la dernière météo affichée */
      }
    };
    load();
    const timer = setInterval(load, WEATHER_REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [lat, lon]);

  if (webcamFailed && !weather) return null; // rien à montrer (hors ligne par exemple)

  const city = (webcam && webcam.city) || 'Berlin';
  const caption = webcam ? `Webcam ${city} : ${webcam.title}` : '';

  return (
    <section className="berlin-card">
      <h2 className="card-title">{city} aujourd'hui</h2>
      <div className={`berlin-media ${webcam && !webcam.live ? 'has-photo' : ''}`}>
        {webcam?.live && (
          <div className="berlin-player">
            <iframe
              src={webcam.live}
              title={caption}
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        )}

        {webcam && !webcam.live && (
          // dernière image : à sa taille d'origine et reliée à Windy (conditions d'utilisation)
          <a href={webcam.link} target="_blank" rel="noreferrer" className="berlin-webcam">
            <img
              src={webcam.src}
              width={webcam.width ?? undefined}
              height={webcam.height ?? undefined}
              alt={caption}
              className="berlin-photo"
            />
          </a>
        )}

        {!webcam && !webcamFailed && <div className="berlin-photo-box berlin-placeholder" />}

        <div className="berlin-info">
          {webcam && (
            <div className="berlin-place">
              <span>{webcam.title}</span>
              <span className={`berlin-live ${webcam.live ? 'is-live' : ''}`}>
                {webcam.live ? '● Live' : `Image de ${formatUpdated(webcam.updated)}`}
              </span>
            </div>
          )}
          {weather && (
            <div className="berlin-weather" title={weather.label}>
              <WeatherIcon kind={weather.kind} size={56} />
              <div>
                <span className="berlin-temp">{weather.temperature}°C</span>
                <span className="berlin-sky">{weather.label}</span>
              </div>
            </div>
          )}
          {webcam && (
            <a href={webcam.link} target="_blank" rel="noreferrer" className="berlin-more">
              Voir sur Windy ›
            </a>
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
