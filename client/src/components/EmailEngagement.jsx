import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = {
  opened: '#22c55e',
  clicked: '#3b82f6',
  unopened: '#a855f7',
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="bg-[#1e293b] border border-[#334155] rounded-lg px-3 py-2 text-sm">
      <p className="text-gray-300 capitalize">{name}</p>
      <p className="text-white font-bold">{value.toLocaleString()}</p>
    </div>
  );
};

export default function EmailEngagement({ engagement, openRate }) {
  const total = engagement.opened + engagement.clicked + engagement.unopened;

  const data = [
    { name: 'opened', value: engagement.opened },
    { name: 'clicked', value: engagement.clicked },
    { name: 'unopened', value: engagement.unopened },
  ];

  const legend = [
    {
      key: 'opened',
      label: 'Opened',
      count: engagement.opened,
      pct: total > 0 ? ((engagement.opened / total) * 100).toFixed(1) : 0,
    },
    {
      key: 'clicked',
      label: 'Clicked',
      count: engagement.clicked,
      pct: total > 0 ? ((engagement.clicked / total) * 100).toFixed(1) : 0,
    },
    {
      key: 'unopened',
      label: 'Unopened',
      count: engagement.unopened,
      pct: total > 0 ? ((engagement.unopened / total) * 100).toFixed(1) : 0,
    },
  ];

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-5 flex flex-col">
      <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
        Email Engagement
      </h2>

      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        {/* Donut chart */}
        <div className="relative w-48 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                strokeWidth={0}
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-white">{openRate}%</span>
            <span className="text-[10px] text-gray-500 text-center leading-tight">Open Rate</span>
          </div>
        </div>

        {/* Legend */}
        <div className="w-full space-y-2">
          {legend.map((item) => (
            <div key={item.key} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: COLORS[item.key] }}
                />
                <span className="text-gray-400">{item.label}</span>
              </div>
              <div className="text-right">
                <span className="text-gray-300 tabular-nums">{item.count.toLocaleString()}</span>
                <span className="text-gray-600 text-xs ml-1">({item.pct}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
