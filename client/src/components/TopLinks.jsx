export default function TopLinks({ links }) {
  const maxClicks = links[0]?.clicks || 1;

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-5 flex flex-col">
      <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
        Top Link Clicks (with URL Params)
      </h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-[10px] text-gray-600 uppercase tracking-wide border-b border-[#1e293b]">
            <th className="text-left pb-2 font-medium">Link</th>
            <th className="text-right pb-2 font-medium">Clicks</th>
          </tr>
        </thead>
        <tbody>
          {links.map((link, i) => (
            <tr
              key={i}
              className="border-b border-[#1e293b]/40 hover:bg-[#1e293b]/30 transition-colors group"
            >
              <td className="py-2.5 pr-3">
                <div className="space-y-1">
                  <p className="text-gray-400 text-[11px] truncate max-w-[160px]" title={link.trackedUrl}>
                    {link.trackedUrl}
                  </p>
                  <div className="h-1 bg-[#1e293b] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500/60 rounded-full"
                      style={{ width: `${(link.clicks / maxClicks) * 100}%` }}
                    />
                  </div>
                </div>
              </td>
              <td className="py-2.5 text-right text-gray-300 font-medium tabular-nums whitespace-nowrap">
                {link.clicks.toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!links.length && (
        <p className="text-center text-gray-600 text-sm py-8">No link data yet.</p>
      )}
    </div>
  );
}
