import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { humanize } from '../lib/format'

const HEX = {
  todo: '#94a3b8',
  in_progress: '#f59e0b',
  in_review: '#8b5cf6',
  completed: '#10b981',
  blocked: '#f43f5e',
  planning: '#94a3b8',
  active: '#3b82f6',
  archived: '#a1a1aa',
}

export default function StatusPie({ data }) {
  const entries = Object.entries(data || {}).filter(([, v]) => v > 0)
  if (entries.length === 0)
    return <p className="py-10 text-center text-sm text-slate-400">No data yet.</p>

  const chartData = entries.map(([status, value]) => ({ status, name: humanize(status), value }))

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
          {chartData.map((d) => (
            <Cell key={d.status} fill={HEX[d.status] || '#94a3b8'} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ borderRadius: 8, border: 'none', fontSize: 12 }}
          formatter={(value, name) => [value, name]}
        />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
