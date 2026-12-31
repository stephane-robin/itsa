// =====================================================================
// Carte « … aujourd'hui » : image actuelle d'une webcam (Windy) et météo du même lieu (Open-Meteo)
// Logique pure : testable sans réseau.
// =====================================================================

export const BERLIN = { latitude: 52.52, longitude: 13.405 };
export const WEATHER_REFRESH_MS = 15 * 60 * 1000; // Open-Meteo actualise ses données toutes les 15 min

// ----- webcam (Windy Webcams API) ----------------------------------------

/**
 * Webcams choisies à la main, par ordre de priorité : la première disponible est affichée,
 * les suivantes servent de secours. L'identifiant est le nombre à la fin de l'adresse
 * de la webcam sur windy.com (…/webcams/1232544627).
 */
export const WEBCAM_IDS = [
  '1232544627', // Nuremberg : château impérial, Sinwellturm, Luginsland
  '1793913194', // Nuremberg : Theresienstraße (secours)
];
export const WEBCAM_REFRESH_MS = 9 * 60 * 1000; // les liens d'image gratuits expirent après 10 min
export const FRESH_HOURS = 24; // une webcam dont l'image a plus de 24 h est ignorée
const SIZE_ORDER = ['preview', 'thumbnail', 'icon']; // de la plus grande à la plus petite

/** Adresse de l'API : les webcams choisies, avec image, liens, position et lecteur direct. */
export function webcamsUrl(ids = WEBCAM_IDS) {
  const params = new URLSearchParams({
    webcamIds: ids.join(','),
    include: 'images,urls,location,player',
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
 * Webcams utilisables, dans l'ordre de priorité de WEBCAM_IDS :
 * actives, avec une image, et mise à jour depuis moins de 24 h.
 */
export function parseWebcams(json, now = new Date(), ids = WEBCAM_IDS) {
  const rank = (id) => {
    const i = ids.indexOf(String(id));
    return i === -1 ? ids.length : i;
  };
  return (json?.webcams ?? [])
    .map((w) => {
      const image = bestImage(w.images);
      const updated = w.lastUpdatedOn ? new Date(w.lastUpdatedOn) : null;
      if (!image || w.status !== 'active' || !updated) return null;
      return {
        id: String(w.webcamId),
        title: w.title,
        ...image,
        updated,
        link: w.urls?.detail ?? `https://www.windy.com/webcams/${w.webcamId}`,
        city: w.location?.city ?? null,
        latitude: w.location?.latitude ?? null,
        longitude: w.location?.longitude ?? null,
        live: w.player?.live ?? null, // direct seulement : jamais le timelapse
      };
    })
    .filter((w) => w && now - w.updated <= FRESH_HOURS * 3600 * 1000)
    .sort((a, b) => rank(a.id) - rank(b.id));
}

/** Webcam affichée : la première disponible dans l'ordre de priorité. */
export function pickWebcam(webcams) {
  return webcams[0] ?? null;
}

/** Heure de la dernière image, à l'heure de Berlin : "21:40". */
export function formatUpdated(date) {
  return new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }).format(date);
}

// ----- météo ------------------------------------------------------------

/** Météo actuelle à un endroit (par défaut : Berlin). */
export function weatherUrl(latitude = BERLIN.latitude, longitude = BERLIN.longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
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
  sun: 'Ensoleillé',
  'sun-cloud': 'Partiellemnt ensoleillé',
  cloud: 'Couvert',
  'light-rain': 'Légère pluie',
  'heavy-rain': 'Pluie forte',
  snow: 'Neige',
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
