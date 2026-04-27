import { useState } from 'react';
import StepPreview from './StepPreview';

export default function FunnelStep({ step, onEditLinks, onUpdateUrl, isDragging }) {
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [urlValue, setUrlValue] = useState(step.url);

  const handleUrlSave = () => {
    setIsEditingUrl(false);
    if (urlValue !== step.url) onUpdateUrl(step._id, urlValue);
  };

  return (
    <div
      className={`w-52 flex-shrink-0 rounded-xl border p-4 flex flex-col gap-3 transition-all duration-200 ${
        isDragging
          ? 'bg-[#1a2540] border-blue-500/50 shadow-2xl shadow-blue-500/10 rotate-1'
          : 'bg-[#111827] border-[#1e293b] hover:border-[#334155]'
      }`}
    >
      {/* Step header */}
      <div className="flex items-start gap-2">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 mt-0.5"
          style={{ backgroundColor: step.color }}
        >
          {step.order}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-white font-semibold text-sm leading-tight truncate">{step.name}</p>
          {isEditingUrl ? (
            <input
              value={urlValue}
              onChange={(e) => setUrlValue(e.target.value)}
              onBlur={handleUrlSave}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleUrlSave();
                if (e.key === 'Escape') {
                  setUrlValue(step.url);
                  setIsEditingUrl(false);
                }
              }}
              className="w-full mt-0.5 text-[11px] bg-[#1e293b] text-gray-300 rounded px-1.5 py-0.5 border border-blue-500/50 outline-none"
              autoFocus
            />
          ) : (
            <p
              className="text-gray-500 text-[11px] truncate cursor-pointer hover:text-blue-400 transition-colors mt-0.5"
              onClick={() => setIsEditingUrl(true)}
              title="Click to edit URL"
            >
              {step.url}
            </p>
          )}
        </div>
      </div>

      {/* Mini page preview */}
      <StepPreview type={step.type} />

      {/* Metrics */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-[10px] text-gray-500 uppercase tracking-wide">
          <span>Visitors</span>
          <span>Conversion Rate</span>
        </div>
        <div className="flex justify-between items-baseline">
          <span className="text-white font-bold text-base">
            {step.visitors.toLocaleString()}
          </span>
          <span className="font-bold text-sm" style={{ color: step.color }}>
            {step.conversionRate}%
          </span>
        </div>
        <div className="h-1 bg-[#1e293b] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(step.conversionRate, 100)}%`, backgroundColor: step.color }}
          />
        </div>
      </div>

      {/* Edit links button */}
      <button
        onClick={() => onEditLinks(step)}
        className="w-full text-[11px] text-gray-400 hover:text-white border border-[#1e293b] hover:border-[#334155] hover:bg-[#1e293b] rounded-lg py-2 transition-all duration-200 flex items-center justify-center gap-1.5"
      >
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
        Edit Links ({step.links.length})
      </button>
    </div>
  );
}
