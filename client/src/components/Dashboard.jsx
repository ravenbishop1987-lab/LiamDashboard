import { useState } from 'react';
import Header from './Header';
import FunnelBoard from './FunnelBoard';
import MetricsRow from './MetricsRow';
import FunnelTable from './FunnelTable';
import EmailEngagement from './EmailEngagement';
import TopLinks from './TopLinks';
import LinkEditor from './LinkEditor';
import useFunnel from '../hooks/useFunnel';

function Spinner() {
  return (
    <div className="min-h-screen bg-[#0a0f1c] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">Loading funnel data…</p>
      </div>
    </div>
  );
}

function ErrorScreen({ error, onRetry }) {
  return (
    <div className="min-h-screen bg-[#0a0f1c] flex items-center justify-center">
      <div className="text-center space-y-4">
        <p className="text-red-400 font-semibold">Failed to load data</p>
        <p className="text-gray-500 text-sm">{error}</p>
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
        >
          Retry
        </button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data, loading, error, refetch, reorderSteps, updateLinks, updateStepUrl } = useFunnel();
  const [editingStep, setEditingStep] = useState(null);

  if (loading && !data) return <Spinner />;
  if (error && !data) return <ErrorScreen error={error} onRetry={refetch} />;
  if (!data) return null;

  return (
    <div className="min-h-screen bg-[#0a0f1c] text-white">
      <div className="max-w-[1700px] mx-auto px-6 py-6 space-y-6">
        <Header funnelName={data.funnel.name} onRefresh={refetch} />

        {/* Funnel board */}
        <div className="overflow-x-auto pb-2">
          <FunnelBoard
            steps={data.steps}
            onReorder={reorderSteps}
            onEditLinks={setEditingStep}
            onUpdateUrl={updateStepUrl}
          />
        </div>

        {/* Stat cards */}
        <MetricsRow totals={data.totals} />

        {/* Analytics panels */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px_280px] gap-6">
          <FunnelTable steps={data.steps} />
          <EmailEngagement
            engagement={data.emailEngagement}
            openRate={data.totals.emailOpenRate}
          />
          <TopLinks links={data.topLinks} />
        </div>

        <p className="text-center text-gray-600 text-xs pb-4">
          Track. Analyze. Optimize. Grow.
        </p>
      </div>

      {editingStep && (
        <LinkEditor
          step={editingStep}
          onSave={(links) => {
            updateLinks(editingStep._id, links);
            setEditingStep(null);
          }}
          onClose={() => setEditingStep(null)}
        />
      )}
    </div>
  );
}
