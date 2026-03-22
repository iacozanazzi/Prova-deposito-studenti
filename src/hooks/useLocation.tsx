// src/hooks/useLocation.tsx
import { useState, useEffect } from 'react';

// Map common city name variants (en/it) to citiesList IDs
export const CITY_MAP: Record<string, string> = {
  venice: 'venice', venezia: 'venice',
  gorizia: 'gorizia',
  milan: 'milan', milano: 'milan',
  bologna: 'bologna',
  padova: 'padova', padua: 'padova',
};

interface City {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
}

const MAJOR_CITIES: City[] = [
  { id: 'milan',   name: 'Milano',  region: 'Lombardia', lat: 45.4654, lng: 9.1859 },
  { id: 'venice',  name: 'Venezia', region: 'Veneto',    lat: 45.4408, lng: 12.3155 },
  { id: 'padova',  name: 'Padova',  region: 'Veneto',    lat: 45.4064, lng: 11.8768 },
  { id: 'bologna', name: 'Bologna', region: 'Emilia-Romagna', lat: 44.4949, lng: 11.3426 },
  { id: 'gorizia', name: 'Gorizia', region: 'Friuli Venezia Giulia', lat: 45.9404, lng: 13.6220 },
];

const FALLBACK_CITY_ID = 'milan';

function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getNearestCityId(lat: number, lng: number, region: string): string {
  const candidates = MAJOR_CITIES.filter(
    (c) => c.region.toLowerCase() === region.toLowerCase()
  );
  const pool = candidates.length > 0 ? candidates : MAJOR_CITIES;
  return pool.reduce((nearest, city) => {
    const dist = getDistanceKm(lat, lng, city.lat, city.lng);
    return dist < nearest.dist ? { id: city.id, dist } : nearest;
  }, { id: pool[0].id, dist: Infinity }).id;
}

/**
 * Returns the detected city ID of the user (e.g. "milan", "venice").
 * Uses region-first filtering + distance as fallback for accuracy.
 * Uses sessionStorage to cache the result across page navigations.
 * Falls back to Milan on any API error, rate limit, or missing data.
 */
export function useUserCity(): string | null {
  const [cityId, setCityId] = useState<string | null>(() => {
    const cached = sessionStorage.getItem('userCity');
    return cached ?? null;
  });

  useEffect(() => {
    if (cityId) return;

    const fallback = () => {
      sessionStorage.setItem('userCity', FALLBACK_CITY_ID);
      setCityId(FALLBACK_CITY_ID);
    };

    fetch('https://free.freeipapi.com/api/json/')
      .then((res) => {
        if (!res.ok) {
          fallback();
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        if (!data.latitude || !data.longitude || !data.regionName) {
          fallback();
          return;
        }
        const id = getNearestCityId(data.latitude, data.longitude, data.regionName);
        sessionStorage.setItem('userCity', id);
        setCityId(id);
      })
      .catch(() => fallback());
  }, []);

  return cityId;
}