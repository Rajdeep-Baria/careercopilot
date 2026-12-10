import { useState, useEffect, useCallback } from 'react';
import { applicationService } from '../services/applicationService';

let cachedApplications = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 60 * 1000; // 60s cache TTL
let activeFetchPromise = null;

export function useApplications() {
  const [applications, setApplications] = useState(() => cachedApplications || []);
  const [loading, setLoading] = useState(() => !cachedApplications);
  const [error, setError] = useState(null);

  const fetchApplications = useCallback(async (force = false) => {
    const isFresh = cachedApplications && Date.now() - lastFetchTime < CACHE_TTL_MS;
    if (!force && isFresh) {
      setApplications(cachedApplications);
      setLoading(false);
      return cachedApplications;
    }

    if (activeFetchPromise) {
      return await activeFetchPromise;
    }

    if (!cachedApplications) {
      setLoading(true);
    }
    setError(null);

    activeFetchPromise = (async () => {
      try {
        const res = await applicationService.getApplications();
        const apps = res.applications || [];
        cachedApplications = apps;
        lastFetchTime = Date.now();
        setApplications(apps);
        return apps;
      } catch (err) {
        setError(err.message || 'Failed to fetch applications');
        throw err;
      } finally {
        setLoading(false);
        activeFetchPromise = null;
      }
    })();

    return await activeFetchPromise;
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const addApplication = async (data) => {
    cachedApplications = null;
    lastFetchTime = 0;
    const res = await applicationService.createApplication(data);
    await fetchApplications(true);
    return res.application;
  };

  const updateApplication = async (id, data) => {
    cachedApplications = null;
    lastFetchTime = 0;
    const res = await applicationService.updateApplication(id, data);
    await fetchApplications(true);
    return res.application;
  };

  const deleteApplication = async (id) => {
    cachedApplications = null;
    lastFetchTime = 0;
    await applicationService.deleteApplication(id);
    await fetchApplications(true);
  };

  return {
    applications,
    loading,
    error,
    refetch: () => fetchApplications(true),
    addApplication,
    updateApplication,
    deleteApplication
  };
}
