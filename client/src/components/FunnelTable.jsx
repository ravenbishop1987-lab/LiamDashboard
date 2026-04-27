export default function FunnelTable({ steps }) {
  const totalVisitors = steps[0]?.visitors || 0;
  const totalConversions = steps[steps.length - 1]?.visitors || 0;
  const overallRate =
    totalVisitors > 0
      ? parseFloat(((totalConversions / totalVisitors) * 100).toFixed(2))
      : 0;
  const overallDropOff =
    totalVisitors > 0
      ? parseFloat((((totalVisitors - totalConversions) / totalVisitors) * 100).toFixed(2))
      : 0;

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-5">
      <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
        Funnel Performance
      </h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-[11px] text-gray-500 uppercase tracking-wide border-b border-[#1e293b]">
            <th className="text-left pb-3 font-medium">Step</th>
            <th className="text-right pb-3 font-medium">Visitors</th>
            <th className="text-right pb-3 font-medium">Conversions</th>
            <th className="text-right pb-3 font-medium">Conv. Rate</th>
            <th className="text-right pb-3 font-medium">Drop-off</th>
          </tr>
        </thead>
        <tbody>
          {steps.map((step) => (
            <tr
              key={step._id}
              className="border-b border-[#1e293b]/50 hover:bg-[#1e293b]/30 transition-colors"
            >
              <td className="py-3 pr-4">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: step.color }}
                  />
                  <span className="text-gray-300">{step.name}</span>
                </div>
              </td>
              <td className="py-3 text-right text-gray-300 tabular-nums">
                {step.visitors.toLocaleString()}
              </td>
              <td className="py-3 text-right text-gray-300 tabular-nums">
                {step.conversions.toLocaleString()}
              </td>
              <td className="py-3 text-right font-medium tabular-nums" style={{ color: step.color }}>
                {step.conversionRate}%
              </td>
              <td className="py-3 text-right tabular-nums">
                {step.dropOff === null ? (
                  <span className="text-gray-600">—</span>
                ) : (
                  <span className="text-orange-400 font-medium">{step.dropOff}%</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-[#1e293b]">
            <td className="pt-3 pb-1 font-bold text-white uppercase text-xs tracking-wide">Overall</td>
            <td className="pt-3 pb-1 text-right font-bold text-white tabular-nums">
              {totalVisitors.toLocaleString()}
            </td>
            <td className="pt-3 pb-1 text-right font-bold text-white tabular-nums">
              {totalConversions.toLocaleString()}
            </td>
            <td className="pt-3 pb-1 text-right font-bold text-blue-400 tabular-nums">
              {overallRate}%
            </td>
            <td className="pt-3 pb-1 text-right font-bold text-orange-400 tabular-nums">
              {overallDropOff}%
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
