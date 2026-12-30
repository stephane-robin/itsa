// =====================================================================
// Berlin : image d'une webcam (Windy) et météo actuelle (Open-Meteo)
// Logique pure : testable sans réseau.
// =====================================================================

export const BERLIN = { latitude: 52.52, longitude: 13.405 };
export const WEATHER_REFRESH_MS = 15 * 60 * 1000; // Open-Meteo actualise ses données toutes les 15 min

// ----- webcam (Windy Webcams API) ----------------------------------------

export const WEBCAM_RADIUS_KM = 15; // webcams à moins de 15 km du centre de Berlin
export const WEBCAM_REFRESH_MS = 9 * 60 * 1000; // les liens d'image gratuits expirent après 10 min
export const FRESH_HOURS = 24; // une webcam dont l'image a plus de 24 h est ignorée
const SIZE_ORDER = ['preview', 'thumbnail', 'icon']; // de la plus grande à la plus petite

/** Numéro du jour (calendrier local) : change à minuit. */
export function dayIndex(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

/**
 * Adresse de l'API : les webcams les plus regardées autour de Berlin,
 * avec leurs images, leurs liens et leur position.
 */
export function webcamsUrl() {
  const params = new URLSearchParams({
    nearby: `${BERLIN.latitude},${BERLIN.longitude},${WEBCAM_RADIUS_KM}`,
    include: 'images,urls,location,player',
    sortKey: 'popularity',
    sortDirection: 'desc',
    limit: '20',
    lang: 'de',
  });
  return `https://api.windy.com/webcams/api/v3/webcams?${params}`;
}

/** Plus grande image disponible (l'offre gratuite ne fournit que de petites tailles). */
function bestImage(images) {
  const current = images?.current ?? {};
  for (const size of SIZE_ORDER) {
    if (current[size]) {
      const dims = images.sizes?.[size] ?? {};
      return { src: current[size], width: dims.width ?? null, height: dims.height ?? null };
    }
  }
  return null;
}

/**
 * Webcams utilisables : actives, avec une image, et mise à jour depuis moins de 24 h.
 * L'ordre de popularité de l'API est conservé.
 */
export function parseWebcams(json, now = new Date()) {
  return (json?.webcams ?? [])
    .map((w) => {
      const image = bestImage(w.images);
      const updated = w.lastUpdatedOn ? new Date(w.lastUpdatedOn) : null;
      if (!image || w.status !== 'active' || !updated) return null;
      return {
        id: w.webcamId,
        title: w.title,
        ...image,
        updated,
        link: w.urls?.detail ?? `https://www.windy.com/webcams/${w.webcamId}`,
        // lecteur intégré de Windy (iframe) : le direct s'il existe, sinon le timelapse du jour
        player: w.player?.live ?? w.player?.day ?? null,
        isLive: Boolean(w.player?.live),
      };
    })
    .filter((w) => w && now - w.updated <= FRESH_HOURS * 3600 * 1000);
}

/**
 * Webcam affichée : une des 5 plus populaires, différente chaque jour.
 * Celles qui ont un lecteur intégré passent en priorité (affichage en grand).
 */
export function pickWebcam(webcams, date = new Date()) {
  if (!webcams.length) return null;
  const withPlayer = webcams.filter((w) => w.player);
  const top = (withPlayer.length ? withPlayer : webcams).slice(0, 5);
  return top[dayIndex(date) % top.length];
}

/** Heure de la dernière image, à l'heure de Berlin : "21:40". */
export function formatUpdated(date) {
  return new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }).format(date);
}

// ----- météo ------------------------------------------------------------

export function weatherUrl() {
  const params = new URLSearchParams({
    latitude: String(BERLIN.latitude),
    longitude: String(BERLIN.longitude),
    current: 'temperature_2m,weather_code,is_day',
    timezone: 'Europe/Berlin',
  });
  return `https://api.open-meteo.com/v1/forecast?${params}`;
}

/**
 * Code météo WMO -> une des 6 icônes du site.
 * 0 ciel clair · 1-2 éclaircies · 3, 45, 48 couvert / brouillard
 * 51-55, 56, 61, 80 pluie faible · 63-67, 81-82, 95-99 pluie forte · 71-77, 85-86 neige
 */
export function weatherKind(code) {
  if (code === 0) return 'sun';
  if (code === 1 || code === 2) return 'sun-cloud';
  if ([3, 45, 48].includes(code)) return 'cloud';
  if ([51, 53, 55, 56, 61, 80].includes(code)) return 'light-rain';
  if ([57, 63, 65, 66, 67, 81, 82, 95, 96, 99].includes(code)) return 'heavy-rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
  return 'cloud';
}

export const WEATHER_LABELS = {
  sun: 'Sonnig',
  'sun-cloud': 'Teilweise bewölkt',
  cloud: 'Bewölkt',
  'light-rain': 'Leichter Regen',
  'heavy-rain': 'Starker Regen',
  snow: 'Schnee',
};

/** Extrait la météo actuelle de la réponse Open-Meteo. */
export function parseWeather(json) {
  const current = json?.current;
  if (!current || typeof current.temperature_2m !== 'number') return null;
  const kind = weatherKind(current.weather_code);
  return {
    temperature: Math.round(current.temperature_2m),
    kind,
    label: WEATHER_LABELS[kind],
    isDay: current.is_day === 1,
    time: current.time,
  };
}
