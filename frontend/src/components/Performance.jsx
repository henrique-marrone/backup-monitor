import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'

import { Zap, Clock, Cpu } from 'lucide-react'

export default function Performance({
  sequential,
  concurrent,
  results,
}) {
  const data = [
    {
      name: 'Sequential',
      seconds: sequential?.total_time ?? 0,
    },
    {
      name: 'Concurrent',
      seconds: concurrent?.total_time ?? 0,
    },
  ]

  const comparable =
    sequential &&
    concurrent &&
    sequential.total_backups === concurrent.total_backups &&
    sequential.total_time > 0 &&
    concurrent.total_time > 0

  const improvement = comparable
    ? (
        (1 - concurrent.total_time / sequential.total_time) *
        100
      ).toFixed(1)
    : null

  return (
    <section id="performance" className="panel">
      <div className="section-heading">
        <div>
          <h2>Processing Performance</h2>
          <p>Sequential vs. concurrent execution</p>
        </div>

        <Cpu size={25} />
      </div>

      <div className="performance-grid">
        <div className="performance-card">
          <Clock size={24} />

          <span>Sequential</span>

          <strong>
            {sequential ? `${sequential.total_time}s` : '—'}
          </strong>
        </div>

        <div className="performance-card">
          <Zap size={24} />

          <span>Concurrent</span>

          <strong>
            {concurrent ? `${concurrent.total_time}s` : '—'}
          </strong>
        </div>

        <div className="performance-card">
          <ActivityIcon />

          <span>Time Reduction</span>

          <strong>
            {improvement !== null ? `${improvement}%` : '—'}
          </strong>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#263449"
          />

          <XAxis dataKey="name" stroke="#94a3b8" />

          <YAxis stroke="#94a3b8" unit="s" />

          <Tooltip
            contentStyle={{
              background: '#111827',
              border: '1px solid #334155',
              color: '#fff',
            }}
          />

          <Bar
            dataKey="seconds"
            fill="#10b981"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>

      <h3>Latest Execution — Thread Activity</h3>

      <div className="thread-list">
        {results.map((result) => (
          <div className="thread-item" key={result.id}>
            <Cpu size={19} />

            <div>
              <strong>{result.thread}</strong>
              <small>{result.name}</small>
            </div>

            <span
              className={`badge ${result.status.toLowerCase()}`}
            >
              {result.status}
            </span>

            <span>{result.duration}s</span>
          </div>
        ))}

        {results.length === 0 && (
          <p className="empty-state">
            Run a monitoring operation to display thread activity.
          </p>
        )}
      </div>
    </section>
  )
}

function ActivityIcon() {
  return <Zap size={24} />
}