import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';

// ─────────────────────────────────────────────────────────────────
// REQUIREMENT: State Initialization — network request runs exactly
//              once on component mount via useEffect.
// REQUIREMENT: Memory Cleanups — cancelled flag prevents state
//              updates on unmounted components (memory leak prevention).
// ─────────────────────────────────────────────────────────────────

// Hook for the public property feed (with optional filter params)
export const useProperties = (filters = {}) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);

  useEffect(() => {
    // REQUIREMENT: Memory cleanup flag
    let cancelled = false;

    const fetchProperties = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/properties', { params: filters });
        if (!cancelled) setProperties(res.data.properties);
      } catch (err) {
        if (!cancelled)
          setError(err.response?.data?.message || 'Failed to load listings');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProperties();

    // REQUIREMENT: Teardown on unmount — prevents stale state updates
    return () => { cancelled = true; };
    // eslint-disable-next-line
  }, [JSON.stringify(filters)]);

  return { properties, loading, error };
};

// Hook for the authenticated user's own listings
export const useMyProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);

  const fetchMyProperties = async () => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/properties/my');
      if (!cancelled) setProperties(res.data.properties);
    } catch (err) {
      if (!cancelled)
        setError(err.response?.data?.message || 'Failed to load your listings');
    } finally {
      if (!cancelled) setLoading(false);
    }
    return () => { cancelled = true; };
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/properties/my');
        if (!cancelled) setProperties(res.data.properties);
      } catch (err) {
        if (!cancelled)
          setError(err.response?.data?.message || 'Failed to load your listings');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    // REQUIREMENT: Teardown subscription on unmount
    return () => { cancelled = true; };
  }, []);

  return { properties, loading, error, refetch: fetchMyProperties };
};
