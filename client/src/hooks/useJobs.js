import { useState, useEffect, useCallback } from 'react';
import { jobService } from '../services/jobService';

let cachedJobs = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 60 * 1000; // 60s cache TTL
let activeFetchPromise = null;

export function useJobs() {
  const [jobs, setJobs] = useState(() => cachedJobs || []);
  const [loading, setLoading] = useState(() => !cachedJobs);
  const [error, setError] = useState(null);

  const fetchJobs = useCallback(async (force = false) => {
    const isFresh = cachedJobs && Date.now() - lastFetchTime < CACHE_TTL_MS;
    if (!force && isFresh) {
      setJobs(cachedJobs);
      setLoading(false);
      return cachedJobs;
    }

    if (activeFetchPromise) {
      return await activeFetchPromise;
    }

    if (!cachedJobs) {
      setLoading(true);
    }
    setError(null);

    activeFetchPromise = (async () => {
      try {
        const res = await jobService.getJobs();
        const jobList = res.jobs || [];
        cachedJobs = jobList;
        lastFetchTime = Date.now();
        setJobs(jobList);
        return jobList;
      } catch (err) {
        setError(err.message || 'Failed to fetch saved jobs');
        throw err;
      } finally {
        setLoading(false);
        activeFetchPromise = null;
      }
    })();

    return await activeFetchPromise;
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const runJobAnalysis = async (title, company, description, resumeId) => {
    cachedJobs = null;
    lastFetchTime = 0;
    const res = await jobService.analyzeJob(title, company, description, resumeId);
    await fetchJobs(true);
    return res.job;
  };

  const deleteJob = async (id) => {
    cachedJobs = null;
    lastFetchTime = 0;
    await jobService.deleteJob(id);
    await fetchJobs(true);
  };

  return {
    jobs,
    loading,
    error,
    refetch: () => fetchJobs(true),
    runJobAnalysis,
    deleteJob
  };
}
