import { describe, expect, it } from 'vitest';
import { findOpenF1Driver, headshotUrl, pickSession, wikipediaTitle, type OpenF1Driver } from './photos';
import type { Driver } from './types';

const perez: Driver = {
  driverId: 'perez',
  code: 'PER',
  url: 'http://en.wikipedia.org/wiki/Sergio_P%C3%A9rez',
  givenName: 'Sergio',
  familyName: 'Pérez',
};
const openF1 = (first: string, last: string, code: string): OpenF1Driver => ({
  first_name: first,
  last_name: last,
  name_acronym: code,
  headshot_url: `https://example.com/${code}.png`,
});

describe('findOpenF1Driver', () => {
  it('matches on code and surname, ignoring accents', () => {
    const drivers = [openF1('Oscar', 'Piastri', 'PIA'), openF1('Sergio', 'Perez', 'PER')];
    expect(findOpenF1Driver(drivers, perez)?.name_acronym).toBe('PER');
  });

  it('needs the surname to match, not just the code', () => {
    expect(findOpenF1Driver([openF1('Someone', 'Else', 'PER')], perez)).toBeUndefined();
  });

  it('falls back to first and last name when there is no code', () => {
    const noCode = { ...perez, code: undefined };
    expect(findOpenF1Driver([openF1('Sergio', 'Perez', 'XXX')], noCode)).toBeDefined();
  });
});

describe('headshotUrl', () => {
  it('asks for the large image without the default fallback', () => {
    expect(
      headshotUrl(
        'https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/S/X/x.png.transform/1col/image.png',
      ),
    ).toBe('https://media.formula1.com/content/dam/fom-website/drivers/S/X/x.png.transform/4col/image.png');
  });
});

describe('pickSession', () => {
  const sessions = [
    { session_key: 1, date_start: '2024-03-02T15:00:00+00:00' },
    { session_key: 2, date_start: '2024-03-09T17:00:00+00:00' },
  ];
  it('picks the latest race on or before the date', () => {
    expect(pickSession(sessions, '2024-03-09')?.session_key).toBe(2);
    expect(pickSession(sessions, '2024-03-05')?.session_key).toBe(1);
    expect(pickSession(sessions, '2024-01-01')?.session_key).toBe(1);
  });
});

describe('wikipediaTitle', () => {
  it('reads the page title from the link', () => {
    expect(wikipediaTitle(perez.url)).toBe('Sergio_P%C3%A9rez');
    expect(wikipediaTitle('https://example.com')).toBeNull();
  });
});
