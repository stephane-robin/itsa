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

  it('adresse : autour de Berlin, les plus populaires, avec images et liens', () => {
    const url = decodeURIComponent(webcamsUrl());
    expect(url).toContain('nearby=52.52,13.405,15');
    expect(url).toContain('include=images,urls,location,player');
    expect(url).toContain('sortKey=popularity');
  });
  it('plus grande image, liée à la page de la webcam', () => {
    const [w] = parseWebcams({ webcams: [cam(1)] }, now);
    expect(w).toMatchObject({ src: 'p1', width: 400, height: 224, link: 'https://www.windy.com/webcams/1' });
  });
  it('ignore les webcams inactives, sans image ou pas à jour', () => {
    const list = parseWebcams({ webcams: [
      cam(1, { status: 'inactive' }),
      cam(2, { images: { current: {} } }),
      cam(3, { lastUpdatedOn: '2026-12-28T10:00:00.000Z' }), // plus de 24 h
      cam(4),
    ] }, now);
    expect(list.map((w) => w.id)).toEqual([4]);
  });
  it('une webcam par jour parmi les 5 plus populaires', () => {
    const list = parseWebcams({ webcams: [1, 2, 3, 4, 5, 6, 7].map((id) => cam(id)) }, now);
    const a = pickWebcam(list, new Date(2026, 11, 30, 8));
    const b = pickWebcam(list, new Date(2026, 11, 30, 22));
    expect(a).toBe(b);
    expect([1, 2, 3, 4, 5]).toContain(a.id);
    expect(pickWebcam([])).toBeNull();
  });
  it('lecteur : le direct en priorité, sinon le timelapse du jour', () => {
    const [live, day, none] = parseWebcams({ webcams: [
      cam(1, { player: { day: 'd1', live: 'l1' } }),
      cam(2, { player: { day: 'd2' } }),
      cam(3),
    ] }, now);
    expect(live).toMatchObject({ player: 'l1', isLive: true });
    expect(day).toMatchObject({ player: 'd2', isLive: false });
    expect(none.player).toBeNull();
  });
  it('les webcams avec lecteur passent avant les autres', () => {
    const list = parseWebcams({ webcams: [cam(1), cam(2, { player: { day: 'd2' } })] }, now);
    expect(pickWebcam(list).id).toBe(2);
  });
  it("heure de l'image à l'heure de Berlin", () => {
    expect(formatUpdated(new Date('2026-12-30T19:50:00Z'))).toBe('20:50');
  });
});
