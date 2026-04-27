import { useState, useEffect } from 'react';

function ParamRow({ param, index, onChange, onRemove }) {
  return (
    <div className="flex items-center gap-2">
      <input
        value={param.key}
        onChange={(e) => onChange(index, 'key', e.target.value)}
        placeholder="key"
        className="flex-1 bg-[#1e293b] border border-[#334155] text-gray-300 text-xs rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500/50 transition-colors"
      />
      <span className="text-gray-600 text-xs">=</span>
      <input
        value={param.value}
        onChange={(e) => onChange(index, 'value', e.target.value)}
        placeholder="value"
        className="flex-1 bg-[#1e293b] border border-[#334155] text-gray-300 text-xs rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500/50 transition-colors"
      />
      <button
        onClick={() => onRemove(index)}
        className="text-gray-600 hover:text-red-400 transition-colors flex-shrink-0"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

function LinkRow({ link, onUpdate, onRemove }) {
  const updateParam = (i, field, val) => {
    const params = [...link.params];
    params[i] = { ...params[i], [field]: val };
    onUpdate({ ...link, params });
  };

  const addParam = () => {
    onUpdate({ ...link, params: [...link.params, { key: '', value: '' }] });
  };

  const removeParam = (i) => {
    onUpdate({ ...link, params: link.params.filter((_, idx) => idx !== i) });
  };

  const trackedUrl = link.params.filter((p) => p.key).length
    ? `${link.destinationUrl}${link.destinationUrl.includes('?') ? '&' : '?'}${link.params
        .filter((p) => p.key)
        .map((p) => `${p.key}=${p.value}`)
        .join('&')}`
    : link.destinationUrl;

  return (
    <div className="bg-[#0f172a] border border-[#1e293b] rounded-xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 space-y-2">
          <input
            value={link.name}
            onChange={(e) => onUpdate({ ...link, name: e.target.value })}
            placeholder="Link name (e.g. Get Free Tool CTA)"
            className="w-full bg-[#1e293b] border border-[#334155] text-white text-sm rounded-lg px-3 py-2 outline-none focus:border-blue-500/50 transition-colors"
          />
          <input
            value={link.destinationUrl}
            onChange={(e) => onUpdate({ ...link, destinationUrl: e.target.value })}
            placeholder="Destination URL (e.g. /sales-page.html)"
            className="w-full bg-[#1e293b] border border-[#334155] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-blue-500/50 transition-colors font-mono"
          />
        </div>
        <button
          onClick={onRemove}
          className="mt-1 p-1.5 text-gray-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors flex-shrink-0"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* URL params */}
      <div className="space-y-2">
        <p className="text-[10px] text-gray-600 uppercase tracking-wider font-medium">URL Parameters</p>
        {link.params.map((param, i) => (
          <ParamRow
            key={i}
            param={param}
            index={i}
            onChange={updateParam}
            onRemove={removeParam}
          />
        ))}
        <button
          onClick={addParam}
          className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add parameter
        </button>
      </div>

      {/* Preview */}
      {link.destinationUrl && (
        <div className="bg-[#1e293b] rounded-lg px-3 py-2">
          <p className="text-[10px] text-gray-600 uppercase tracking-wider mb-1">Tracked URL</p>
          <p className="text-green-400 text-[11px] font-mono break-all">{trackedUrl}</p>
        </div>
      )}

      {/* Clicks badge */}
      {link.clickCount !== undefined && (
        <p className="text-[10px] text-gray-600">
          <span className="text-gray-400 font-medium">{(link.clickCount || 0).toLocaleString()}</span> clicks recorded
        </p>
      )}
    </div>
  );
}

export default function LinkEditor({ step, onSave, onClose }) {
  const [links, setLinks] = useState([]);

  useEffect(() => {
    setLinks(
      (step.links || []).map((l) => ({
        _id: l._id,
        name: l.name,
        destinationUrl: l.destinationUrl,
        params: l.params || [],
        clickCount: l.clickCount,
        isActive: l.isActive !== false,
      }))
    );
  }, [step]);

  const updateLink = (index, updated) => {
    setLinks((prev) => prev.map((l, i) => (i === index ? updated : l)));
  };

  const removeLink = (index) => {
    setLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const addLink = () => {
    setLinks((prev) => [
      ...prev,
      { name: '', destinationUrl: '', params: [], isActive: true },
    ]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-lg h-full bg-[#111827] border-l border-[#1e293b] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e293b] flex-shrink-0">
          <div>
            <h2 className="text-white font-bold text-base">Edit Tracked Links</h2>
            <p className="text-gray-500 text-xs mt-0.5">
              <span
                className="inline-block w-2 h-2 rounded-full mr-1.5"
                style={{ backgroundColor: step.color }}
              />
              {step.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-white hover:bg-[#1e293b] rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {links.map((link, i) => (
            <LinkRow
              key={i}
              link={link}
              onUpdate={(updated) => updateLink(i, updated)}
              onRemove={() => removeLink(i)}
            />
          ))}

          {!links.length && (
            <div className="text-center py-12 text-gray-600">
              <svg className="w-12 h-12 mx-auto mb-3 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              <p className="text-sm">No tracked links yet</p>
              <p className="text-xs mt-1">Add a link to start tracking clicks</p>
            </div>
          )}

          <button
            onClick={addLink}
            className="w-full border-2 border-dashed border-[#334155] hover:border-blue-500/50 text-gray-500 hover:text-blue-400 rounded-xl py-3 text-sm flex items-center justify-center gap-2 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Tracked Link
          </button>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#1e293b] flex gap-3 flex-shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 text-sm text-gray-400 hover:text-white border border-[#334155] hover:border-gray-500 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(links)}
            className="flex-1 py-2.5 text-sm text-white bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
