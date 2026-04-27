import { useState, useEffect } from 'react';
import api from '../api';

function SyncButton({ onSynced }) {
  const [status, setStatus] = useState('idle'); // idle | syncing | success | error
  const [lastSync, setLastSync] = useState(null);
  const [configured, setConfigured] = useState(false);
  const [detail, setDetail] = useState('');

  useEffect(() => {
    api.get('/systeme/status').then((r) => setConfigured(r.data.configured)).catch(() => {});
  }, []);

  const handleSync = async () => {
    setStatus('syncing');
    setDetail('');
    try {
      const { data } = await api.post('/systeme/sync');
      setStatus('success');
      setLastSync(new Date(data.synced_at));
      const { stats } = data;
      if (stats?.contacts !== null) setDetail(`${stats.contacts?.toLocaleString() ?? 0} contacts`);
      if (stats?.errors?.length) setDetail(stats.errors.join(', '));
      onSynced?.();
      setTimeout(() => setStatus('idle'), 3000);
    } catch (err) {
      setStatus('error');
      setDetail(err.response?.data?.error || err.message);
      setTimeout(() => setStatus('idle'), 4000);
    }
  };

  if (!configured) {
    return (
      <a
        href="https://systeme.io/dashboard/account/api"
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 px-3 py-2 bg-[#111827] border border-[#1e293b] hover:border-orange-500/40 rounded-lg text-xs text-gray-500 hover:text-orange-400 transition-colors"
        title="Add SYSTEME_API_KEY to server/.env to enable sync"
      >
        <SystemeIcon />
        Connect Systeme.io
      </a>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handleSync}
        disabled={status === 'syncing'}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
          status === 'syncing'
            ? 'bg-orange-500/10 border-orange-500/30 text-orange-400 cursor-wait'
            : status === 'success'
            ? 'bg-green-500/10 border-green-500/30 text-green-400'
            : status === 'error'
            ? 'bg-red-500/10 border-red-500/30 text-red-400'
            : 'bg-[#111827] border-[#1e293b] text-gray-400 hover:border-orange-500/40 hover:text-orange-400'
        }`}
      >
        {status === 'syncing' ? (
          <div className="w-3 h-3 border border-orange-400 border-t-transparent rounded-full animate-spin" />
        ) : (
          <SystemeIcon />
        )}
        {status === 'syncing'
          ? 'Syncing…'
          : status === 'success'
          ? 'Synced!'
          : status === 'error'
          ? 'Sync failed'
          : 'Sync Systeme.io'}
      </button>
      {lastSync && status !== 'error' && (
        <p className="text-[10px] text-gray-600">
          Last sync: {lastSync.toLocaleTimeString()}
          {detail && <span className="text-yellow-600 ml-1">({detail})</span>}
        </p>
      )}
      {status === 'error' && detail && (
        <p className="text-[10px] text-red-500 max-w-[200px] text-right">{detail}</p>
      )}
    </div>
  );
}

function SystemeIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z" />
    </svg>
  );
}

export default function Header({ funnelName, onRefresh }) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 6);

  const fmt = (d) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div>
        <h1 className="text-2xl font-bold tracking-wide text-white uppercase">
          Sales Funnel Overview
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Track every step. See every click. Optimize everything.
        </p>
      </div>

      <div className="flex items-start gap-3 flex-wrap">
        {/* Systeme.io sync */}
        <SyncButton onSynced={onRefresh} />

        {/* Date range */}
        <div className="flex items-center gap-2 bg-[#111827] border border-[#1e293b] rounded-lg px-4 py-2 text-sm text-gray-300">
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {fmt(start)} – {fmt(today)}
        </div>

        {/* Refresh */}
        <button
          onClick={onRefresh}
          className="p-2 bg-[#111827] border border-[#1e293b] rounded-lg text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
          title="Refresh data"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    </div>
  );
}
