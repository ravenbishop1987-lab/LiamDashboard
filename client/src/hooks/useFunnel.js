import { useState, useEffect, useCallback } from 'react';
import api from '../api';

export default function useFunnel() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/funnel/stats');
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load funnel data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  const reorderSteps = useCallback(
    async (reorderedSteps) => {
      setData((prev) => ({ ...prev, steps: reorderedSteps }));
      try {
        await api.post('/funnel/reorder', {
          stepOrder: reorderedSteps.map((s) => s._id),
        });
      } catch {
        fetchStats();
      }
    },
    [fetchStats]
  );

  const updateLinks = useCallback(
    async (stepId, links) => {
      try {
        const funnelId = data?.funnel?._id;
        await api.post('/funnel/update-links', { stepId, funnelId, links });
        await fetchStats();
      } catch (err) {
        console.error('Failed to update links:', err);
      }
    },
    [data, fetchStats]
  );

  const updateStepUrl = useCallback(
    async (stepId, url) => {
      setData((prev) => ({
        ...prev,
        steps: prev.steps.map((s) => (s._id === stepId ? { ...s, url } : s)),
      }));
      try {
        await api.patch(`/funnel/steps/${stepId}`, { url });
      } catch {
        fetchStats();
      }
    },
    [fetchStats]
  );

  return {
    data,
    loading,
    error,
    refetch: fetchStats,
    reorderSteps,
    updateLinks,
    updateStepUrl,
  };
}
