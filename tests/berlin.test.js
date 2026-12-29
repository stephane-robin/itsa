import { describe, it, expect } from 'vitest';
import {
  weatherKind, parseWeather, parseCommons, commonsSearchUrl, weatherUrl,
  landmarkOfDay, pickOfDay, stripHtml, LANDMARKS,
} from '../src/domain/berlin.js';

describe('météo', () => {
  it('codes WMO -> 6 icônes', () => {
    expect(weatherKind(0)).toBe('sun');
    expect(weatherKind(2)).toBe('sun-cloud');
    expect(weatherKind(3)).toBe('cloud');
    expect(weatherKind(45)).toBe('cloud');
    expect(weatherKind(61)).toBe('light-rain');
    expect(weatherKind(80)).toBe('light-rain');
    expect(weatherKind(65)).toBe('heavy-rain');
    expect(weatherKind(95)).toBe('heavy-rain');
    expect(weatherKind(73)).toBe('snow');
  });
  it('lecture de la réponse Open-Meteo', () => {
    const w = parseWeather({ current: { time: '2026-12-29T22:45', temperature_2m: 2.6, weather_code: 63, is_day: 0 } });
    expect(w).toMatchObject({ temperature: 3, kind: 'heavy-rain', label: 'Starker Regen', isDay: false });
    expect(parseWeather({})).toBeNull();
  });
  it('adresse : Berlin, température, code météo, jour/nuit', () => {
    const url = weatherUrl();
    expect(url).toContain('latitude=52.52');
    expect(url).toContain('current=temperature_2m%2Cweather_code%2Cis_day');
  });
});

describe('photo du jour', () => {
  it('un lieu par jour, le même toute la journée', () => {
    const a = landmarkOfDay(new Date(2026, 11, 29, 8));
    const b = landmarkOfDay(new Date(2026, 11, 29, 23));
    const c = landmarkOfDay(new Date(2026, 11, 30, 8));
    expect(a).toBe(b);
    expect(c).not.toBe(a);
    expect(LANDMARKS).toContain(a);
  });
  it('requête Commons : photos de qualité, appel autorisé depuis le navigateur', () => {
    const url = decodeURIComponent(commonsSearchUrl('Brandenburger Tor').replace(/\+/g, ' '));
    expect(url).toContain('origin=*');
    expect(url).toContain('Brandenburger Tor filetype:bitmap incategory:Quality_images');
  });
  it('lecture de la réponse : paysage uniquement, auteur sans HTML', () => {
    const json = { query: { pages: {
      1: { index: 2, imageinfo: [{ thumburl: 'a.jpg', thumbwidth: 1200, thumbheight: 800, descriptionurl: 'p1',
        extmetadata: { Artist: { value: '<a href="x">Jane Doe</a>' }, LicenseShortName: { value: 'CC BY-SA 4.0' } } }] },
      2: { index: 1, imageinfo: [{ thumburl: 'b.jpg', thumbwidth: 800, thumbheight: 1200, descriptionurl: 'p2' }] },
    } } };
    const images = parseCommons(json);
    expect(images).toHaveLength(1);
    expect(images[0]).toMatchObject({ src: 'a.jpg', author: 'Jane Doe', license: 'CC BY-SA 4.0' });
    expect(pickOfDay([])).toBeNull();
    expect(stripHtml('<b>X</b>  Y')).toBe('X Y');
  });
});
