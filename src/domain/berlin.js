// =====================================================================
// Berlin : photo du jour (Wikimedia Commons) et météo actuelle (Open-Meteo)
// Logique pure : testable sans réseau.
// =====================================================================

export const BERLIN = { latitude: 52.52, longitude: 13.405 };
export const WEATHER_REFRESH_MS = 15 * 60 * 1000; // Open-Meteo actualise ses données toutes les 15 min

/** Lieux touristiques : un par jour, à tour de rôle. */
export const LANDMARKS = [
  { query: 'Brandenburger Tor', label: 'Brandenburger Tor' },
  { query: 'Reichstagsgebäude', label: 'Reichstag' },
  { query: 'Berliner Fernsehturm', label: 'Fernsehturm' },
  { query: 'Berliner Dom', label: 'Berliner Dom' },
  { query: 'Museumsinsel Berlin', label: 'Museumsinsel' },
  { query: 'East Side Gallery', label: 'East Side Gallery' },
  { query: 'Gendarmenmarkt', label: 'Gendarmenmarkt' },
  { query: 'Schloss Charlottenburg', label: 'Schloss Charlottenburg' },
  { query: 'Potsdamer Platz', label: 'Potsdamer Platz' },
  { query: 'Siegessäule Berlin', label: 'Siegessäule' },
  { query: 'Oberbaumbrücke', label: 'Oberbaumbrücke' },
  { query: 'Rotes Rathaus Berlin', label: 'Rotes Rathaus' },
  { query: 'Berliner Mauer Bernauer Straße', label: 'Berliner Mauer' },
  { query: 'Kaiser-Wilhelm-Gedächtniskirche', label: 'Gedächtniskirche' },
];

/** Jour local au format AAAA-MM-JJ (clé du cache de la photo du jour). */
export function toDayKey(date = new Date()) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

/** Numéro du jour (calendrier local) : change à minuit. */
export function dayIndex(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

/** Lieu du jour. */
export function landmarkOfDay(date = new Date()) {
  return LANDMARKS[dayIndex(date) % LANDMARKS.length];
}

/**
 * Adresse de l'API Wikimedia Commons : photos de qualité ("Quality images")
 * du lieu, avec une vignette de 1200 px et les informations d'auteur et de licence.
 * origin=* autorise l'appel depuis le navigateur (CORS).
 */
export function commonsSearchUrl(query, { quality = true } = {}) {
  const search = `${query} filetype:bitmap${quality ? ' incategory:Quality_images' : ''}`;
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrnamespace: '6', // espace "Fichier"
    gsrsearch: search,
    gsrlimit: '12',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '1200',
    iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl',
  });
  return `https://commons.wikimedia.org/w/api.php?${params}`;
}

/** Texte sans balises HTML (le nom de l'auteur est souvent un lien). */
export function stripHtml(html = '') {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

/** Extrait les photos utilisables de la réponse de l'API (paysage, avec vignette). */
export function parseCommons(json) {
  const pages = Object.values(json?.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  return pages
    .map((p) => {
      const info = p.imageinfo?.[0];
      if (!info?.thumburl) return null;
      const meta = info.extmetadata ?? {};
      return {
        src: info.thumburl,
        width: info.thumbwidth,
        height: info.thumbheight,
        page: info.descriptionurl,
        author: stripHtml(meta.Artist?.value) || 'Wikimedia Commons',
        license: meta.LicenseShortName?.value ?? '',
        licenseUrl: meta.LicenseUrl?.value ?? '',
      };
    })
    .filter((img) => img && img.width >= img.height); // format paysage, pour la bannière
}

/** Photo du jour parmi les résultats (toujours la même toute la journée). */
export function pickOfDay(images, date = new Date()) {
  if (!images.length) return null;
  return images[Math.floor(dayIndex(date) / LANDMARKS.length) % images.length];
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
