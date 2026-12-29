import { useEffect, useState } from 'react';
import {
  landmarkOfDay, commonsSearchUrl, parseCommons, pickOfDay,
  weatherUrl, parseWeather, WEATHER_REFRESH_MS, toDayKey,
} from '../domain/berlin.js';
import WeatherIcon from './WeatherIcon.jsx';

const CACHE_KEY = 'itsa-berlin-photo';

/** Lecture / écriture du cache du navigateur, sans planter si le stockage est indisponible. */
function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
  } catch {
    return null;
  }
}
function writeCache(value) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(value));
  } catch {
    /* stockage indisponible : on recharge simplement la photo à chaque visite */
  }
}

/** Photo de Berlin du jour : un lieu touristique différent chaque jour. */
async function fetchPhotoOfDay() {
  const today = toDayKey();
  const cached = readCache();
  if (cached?.day === today && cached.photo) return cached.photo;

  const landmark = landmarkOfDay();
  let images = parseCommons(await (await fetch(commonsSearchUrl(landmark.query))).json());
  if (!images.length) {
    // pas de photo "de qualité" pour ce lieu : on élargit la recherche
    images = parseCommons(await (await fetch(commonsSearchUrl(landmark.query, { quality: false }))).json());
  }
  const image = pickOfDay(images);
  if (!image) return null;
  const photo = { ...image, label: landmark.label };
  writeCache({ day: today, photo });
  return photo;
}

/**
 * Carte "Berlin heute" : photo touristique du jour + météo actuelle à Berlin.
 * La photo change chaque jour ; la météo est actualisée toutes les 15 minutes.
 */
export default function BerlinCard() {
  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState(false);
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchPhotoOfDay()
      .then((p) => alive && (p ? setPhoto(p) : setPhotoError(true)))
      .catch(() => alive && setPhotoError(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const w = parseWeather(await (await fetch(weatherUrl())).json());
        if (alive && w) setWeather(w);
      } catch {
        /* hors ligne ou service indisponible : on garde la dernière météo affichée */
      }
    }
    load();
    const timer = setInterval(load, WEATHER_REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  if (photoError && !weather) return null; // rien à montrer (hors ligne par exemple)

  return (
    <section className="berlin-card">
      <h2 className="card-title">Berlin aujourd'hui</h2>
      <div className="berlin-media">
        {photo ? (
          <img src={photo.src} alt={`Berlin : ${photo.label}`} className="berlin-photo" loading="lazy" />
        ) : (
          <div className="berlin-photo berlin-placeholder" />
        )}
        {photo && <span className="berlin-place">{photo.label}</span>}
        {weather && (
          <div className="berlin-weather" title={weather.label}>
            <WeatherIcon kind={weather.kind} size={44} />
            <div>
              <span className="berlin-temp">{weather.temperature}°C</span>
              <span className="berlin-sky">{weather.label}</span>
            </div>
          </div>
        )}
      </div>
      <p className="berlin-credit">
        {photo && (
          <>
            photo :{' '}
            <a href={photo.page} target="_blank" rel="noreferrer">{photo.author}</a>
            {photo.license && (
              <>
                {' · '}
                {photo.licenseUrl ? (
                  <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a>
                ) : (
                  photo.license
                )}
              </>
            )}
            {' · Wikimedia Commons · '}
          </>
        )}
        météo : <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
      </p>
    </section>
  );
}
