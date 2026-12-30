import { describe, it, expect } from 'vitest';
import {
  weatherKind, parseWeather, weatherUrl, webcamsUrl, parseWebcams, pickWebcam, formatUpdated,
} from '../src/domain/berlin.js';

describe('météo', () => {
  it('codes WMO -> 6 icônes', () => {
    expect(weatherKind(0)).toBe('sun');
    expect(weatherKind(2)).toBe('sun-cloud');
    expect(weatherKind(3)).toBe('cloud');
    expect(weatherKind(61)).toBe('light-rain');
    expect(weatherKind(65)).toBe('heavy-rain');
    expect(weatherKind(73)).toBe('snow');
  });
  it('lecture de la réponse Open-Meteo', () => {
    const w = parseWeather({ current: { time: '2026-12-30T20:45', temperature_2m: 2.6, weather_code: 63, is_day: 0 } });
    expect(w).toMatchObject({ temperature: 3, kind: 'heavy-rain' });
    expect(parseWeather({})).toBeNull();
    expect(weatherUrl()).toContain('current=temperature_2m%2Cweather_code%2Cis_day');
  });
});

describe('webcam', () => {
  const now = new Date('2026-12-30T20:00:00Z');
  const cam = (id, extra = {}) => ({
    webcamId: id, status: 'active', title: `Cam ${id}`, lastUpdatedOn: '2026-12-30T19:50:00.000Z',
    images: { current: { icon: `i${id}`, thumbnail: `t${id}`, preview: `p${id}` },
      sizes: { preview: { width: 400, height: 224 } } },
    urls: { detail: `https://www.windy.com/webcams/${id}` }, ...extra,
  });

  it('adresse : les webcams choisies, avec images, liens, position et direct', () => {
    const url = decodeURIComponent(webcamsUrl(['11', '22']));
    expect(url).toContain('webcamIds=11,22');
    expect(url).toContain('include=images,urls,location,player');
    expect(url).not.toContain('nearby');
  });
  it('plus grande image, liée à la page de la webcam, avec la ville et la position', () => {
    const [w] = parseWebcams({ webcams: [cam(1, {
      location: { city: 'Nürnberg', latitude: 49.458, longitude: 11.076 },
    })] }, now, ['1']);
    expect(w).toMatchObject({
      id: '1', src: 'p1', width: 400, height: 224, link: 'https://www.windy.com/webcams/1',
      city: 'Nürnberg', latitude: 49.458, longitude: 11.076,
    });
  });
  it('ignore les webcams inactives, sans image ou pas à jour', () => {
    const list = parseWebcams({ webcams: [
      cam(1, { status: 'inactive' }),
      cam(2, { images: { current: {} } }),
      cam(3, { lastUpdatedOn: '2026-12-28T10:00:00.000Z' }), // plus de 24 h
      cam(4),
    ] }, now, ['1', '2', '3', '4']);
    expect(list.map((w) => w.id)).toEqual(['4']);
  });
  it("ordre de priorité de la liste, quel que soit l'ordre de la réponse", () => {
    const list = parseWebcams({ webcams: [cam(22), cam(11)] }, now, ['11', '22']);
    expect(pickWebcam(list).id).toBe('11');
    // la première est hors service : la webcam de secours prend le relais
    const backup = parseWebcams({ webcams: [cam(22), cam(11, { status: 'inactive' })] }, now, ['11', '22']);
    expect(pickWebcam(backup).id).toBe('22');
    expect(pickWebcam([])).toBeNull();
  });
  it('direct seulement, jamais le timelapse du jour', () => {
    const [live, day] = parseWebcams({ webcams: [
      cam(1, { player: { day: 'd1', live: 'l1' } }),
      cam(2, { player: { day: 'd2' } }),
    ] }, now, ['1', '2']);
    expect(live.live).toBe('l1');
    expect(day.live).toBeNull();
  });
  it('météo aux coordonnées données', () => {
    expect(weatherUrl(49.458, 11.076)).toContain('latitude=49.458&longitude=11.076');
  });
  it("heure de l'image à l'heure de Berlin", () => {
    expect(formatUpdated(new Date('2026-12-30T19:50:00Z'))).toBe('20:50');
  });
});
