import { useState, useEffect, useCallback } from 'react';
import { resumeService } from '../services/resumeService';

let cachedResumes = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 60 * 1000; // 60s cache TTL
let activeFetchPromise = null;

export function useResume() {
  const [resumes, setResumes] = useState(() => cachedResumes || []);
  const [loading, setLoading] = useState(() => !cachedResumes);
  const [error, setError] = useState(null);

  const fetchResumes = useCallback(async (force = false) => {
    const isFresh = cachedResumes && Date.now() - lastFetchTime < CACHE_TTL_MS;
    if (!force && isFresh) {
      setResumes(cachedResumes);
      setLoading(false);
      return cachedResumes;
    }

    if (activeFetchPromise) {
      return await activeFetchPromise;
    }

    if (!cachedResumes) {
      setLoading(true);
    }
    setError(null);

    activeFetchPromise = (async () => {
      try {
        const res = await resumeService.getResumes();
        const resumeList = res.resumes || [];
        cachedResumes = resumeList;
        lastFetchTime = Date.now();
        setResumes(resumeList);
        return resumeList;
      } catch (err) {
        setError(err.message || 'Failed to fetch resumes');
        throw err;
      } finally {
        setLoading(false);
        activeFetchPromise = null;
      }
    })();

    return await activeFetchPromise;
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const uploadResume = async (data) => {
    cachedResumes = null;
    lastFetchTime = 0;
    const res = await resumeService.createResume(data);
    await fetchResumes(true);
    return res.resume;
  };

  const updateResume = async (id, updates) => {
    cachedResumes = null;
    lastFetchTime = 0;
    const res = await resumeService.updateResume(id, updates);
    await fetchResumes(true);
    return res.resume;
  };

  const duplicateResume = async (id) => {
    cachedResumes = null;
    lastFetchTime = 0;
    const res = await resumeService.duplicateResume(id);
    await fetchResumes(true);
    return res.resume;
  };

  const analyzeResume = async (id) => {
    cachedResumes = null;
    lastFetchTime = 0;
    const res = await resumeService.analyzeResume(id);
    await fetchResumes(true);
    return res.resume;
  };

  const deleteResume = async (id) => {
    cachedResumes = null;
    lastFetchTime = 0;
    await resumeService.deleteResume(id);
    await fetchResumes(true);
  };

  const setDefaultResume = async (id) => {
    cachedResumes = null;
    lastFetchTime = 0;
    await resumeService.updateResume(id, { isDefault: true });
    await fetchResumes(true);
  };

  return {
    resumes,
    loading,
    error,
    refetch: () => fetchResumes(true),
    uploadResume,
    updateResume,
    duplicateResume,
    analyzeResume,
    deleteResume,
    setDefaultResume
  };
}
