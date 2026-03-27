import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { parseHealthData } from '../utils/parseHealthData';

const HealthContext = createContext(null);

const EMPTY_STATE = {
  hrv: [],
  rhr: [],
  spo2: [],
  sleep: [],
  vo2: [],
  weight: [],
  workouts: [],
  importedAt: null,
  loading: true,
  error: null,
};

export function HealthProvider({ children }) {
  const [data, setData] = useState(EMPTY_STATE);

  // Auto-load from public/health-data.json on startup
  useEffect(() => {
    fetch('/health-data.json')
      .then((r) => {
        if (!r.ok) throw new Error('Bestand niet gevonden');
        return r.json();
      })
      .then((raw) => {
        const parsed = parseHealthData(raw);
        setData({
          ...parsed,
          importedAt: new Date().toISOString(),
          loading: false,
          error: null,
        });
      })
      .catch((err) => {
        setData((prev) => ({ ...prev, loading: false, error: err.message }));
      });
  }, []);

  // Manual import via file upload
  const importFromFile = useCallback((jsonData) => {
    try {
      const parsed = parseHealthData(jsonData);
      setData({
        ...parsed,
        importedAt: new Date().toISOString(),
        loading: false,
        error: null,
      });
    } catch (err) {
      setData((prev) => ({ ...prev, error: err.message }));
    }
  }, []);

  return (
    <HealthContext.Provider value={{ data, importFromFile }}>
      {children}
    </HealthContext.Provider>
  );
}

export function useHealth() {
  const ctx = useContext(HealthContext);
  if (!ctx) throw new Error('useHealth must be used within HealthProvider');
  return ctx;
}
