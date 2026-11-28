import { useEffect, useState } from 'react'

import {
  Database,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  Play,
  Zap,
  Server,
  RefreshCw,
} from 'lucide-react'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

import Sidebar from './components/Sidebar'
import StatCard from './components/StatCard'
import BackupTable from './components/BackupTable'
import BackupModal from './components/BackupModal'
import Performance from './components/Performance'

import {
  getBackups,
  getDashboard,
  createBackup,
  updateBackup,
  deleteBackup,
  monitorBackups,
  seedBackups,
} from './services/api'

import './App.css'

export default function App() {
  const [backups, setBackups] = useState([])
  const [dashboard, setDashboard] = useState({})
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [online, setOnline] = useState(false)
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')

  const [sequential, setSequential] = useState(null)
  const [concurrent, setConcurrent] = useState(null)
  const [results, setResults] = useState([])

  async function loadData() {
    try {
      const [jobs, metrics] = await Promise.all([
        getBackups(),
        getDashboard(),
      ])

      setBackups(jobs.data)
      setDashboard(metrics.data)
      setOnline(true)
    } catch {
      setOnline(false)
      setMessage('Unable to connect to the API.')
    }
  }

useEffect(() => {
  let active = true

  Promise.all([
    getBackups(),
    getDashboard(),
  ])
    .then(([jobs, metrics]) => {
      if (!active) return

      setBackups(jobs.data)
      setDashboard(metrics.data)
      setOnline(true)
    })
    .catch(() => {
      if (!active) return

      setOnline(false)
      setMessage('Unable to connect to the API.')
    })

  return () => {
    active = false
  }
}, [])

  function invalidatePerformance() {
    setSequential(null)
    setConcurrent(null)
    setResults([])
  }

  async function saveBackup(form) {
    try {
      if (editing) {
        await updateBackup(editing.id, form)
      } else {
        await createBackup(form)
      }

      setModal(false)
      setEditing(null)
      invalidatePerformance()
      setMessage('Backup job saved successfully.')

      await loadData()
    } catch {
      setMessage('Unable to save backup job.')
    }
  }

  async function removeBackup(id) {
    if (!window.confirm('Delete this backup job?')) return

    setBusy(true)

    try {
      await deleteBackup(id)
      invalidatePerformance()
      setMessage('Backup job deleted.')
      await loadData()
    } catch {
      setMessage('Unable to delete backup job.')
    } finally {
      setBusy(false)
    }
  }

  async function runMonitor(mode) {
    setBusy(true)
    setMessage(`Running ${mode} monitoring...`)

    try {
      const response = await monitorBackups(mode)
      const data = response.data

      if (mode === 'sequential') {
        setSequential(data)
      } else {
        setConcurrent(data)
      }

      setResults(data.results)

      setMessage(
        `${data.total_backups} backups processed in ${data.total_time}s.`
      )

      await loadData()
    } catch {
      setMessage('Monitoring failed. Check the Worker service.')
    } finally {
      setBusy(false)
    }
  }

  async function loadDemo() {
    setBusy(true)

    try {
      const response = await seedBackups()

      if (response.data.created > 0) {
        invalidatePerformance()
      }

      setMessage('Demo data initialized.')
      await loadData()
    } catch {
      setMessage('Unable to initialize demo data.')
    } finally {
      setBusy(false)
    }
  }

  const chartData = [
    {
      name: 'Success',
      value: dashboard.success || 0,
      color: '#10b981',
    },
    {
      name: 'Failed',
      value: dashboard.failed || 0,
      color: '#ef4444',
    },
    {
      name: 'Warning',
      value: dashboard.warning || 0,
      color: '#f59e0b',
    },
    {
      name: 'Pending',
      value: dashboard.pending || 0,
      color: '#64748b',
    },
    {
      name: 'Running',
      value: dashboard.running || 0,
      color: '#3b82f6',
    },
  ].filter((item) => item.value > 0)

  const filteredBackups = backups.filter((backup) =>
    `${backup.name} ${backup.client} ${backup.server} ${backup.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <span className="eyebrow">
              INFRASTRUCTURE MANAGEMENT
            </span>

            <h1>Backup Overview</h1>

            <p>Distributed Backup Monitoring System</p>
          </div>

          <span className={`connection ${online ? 'online' : 'offline'}`}>
            <span className="status-dot" />
            API {online ? 'Online' : 'Offline'}
          </span>
        </header>

        {message && (
          <div className="notification" role="status">
            {message}
          </div>
        )}

        <div className="stats-grid">
          <StatCard
            title="Total Backups"
            value={dashboard.total || 0}
            icon={Database}
            color="blue"
            description="Registered backup jobs"
          />

          <StatCard
            title="Successful"
            value={dashboard.success || 0}
            icon={CheckCircle2}
            color="green"
            description="Healthy backup jobs"
          />

          <StatCard
            title="Failed"
            value={dashboard.failed || 0}
            icon={XCircle}
            color="red"
            description="Jobs requiring attention"
          />

          <StatCard
            title="Warnings"
            value={dashboard.warning || 0}
            icon={AlertTriangle}
            color="yellow"
            description="Jobs with warnings"
          />
        </div>

        <div className="overview-grid">
          <section className="panel">
            <h2>Backup Distribution</h2>

            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {chartData.map((item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="empty-state">
                No backup data available.
              </p>
            )}
          </section>

          <section className="panel">
            <h2>Backup Health</h2>

            <div className="health-value">
              {dashboard.success_rate || 0}%
            </div>

            <p>Successful backup jobs</p>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${dashboard.success_rate || 0}%`,
                }}
              />
            </div>

            <div className="health-detail">
              <span>Pending</span>
              <strong>{dashboard.pending || 0}</strong>
            </div>

            <div className="health-detail">
              <span>Running</span>
              <strong>{dashboard.running || 0}</strong>
            </div>
          </section>
        </div>

        <section className="panel" id="backups">
          <div className="section-heading">
            <div>
              <h2>Backup Jobs</h2>
              <p>Manage and monitor your backup infrastructure</p>
            </div>

            <button
              className="primary-button"
              disabled={busy}
              onClick={() => {
                setEditing(null)
                setModal(true)
              }}
            >
              <Plus size={18} />
              New Backup
            </button>
          </div>

          <div className="toolbar">
            <input
              placeholder="Search backup jobs..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <button
              className="secondary-button"
              disabled={busy}
              onClick={loadDemo}
            >
              Load Demo
            </button>

            <button
              className="secondary-button"
              disabled={busy}
              onClick={loadData}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          <BackupTable
            backups={filteredBackups}
            busy={busy}
            onEdit={(backup) => {
              setEditing(backup)
              setModal(true)
            }}
            onDelete={removeBackup}
          />
        </section>

        <section className="panel">
          <h2>Monitoring Operations</h2>

          <p>
            Compare sequential and multithreaded backup processing.
          </p>

          <div className="monitor-actions">
            <button
              className="secondary-button"
              disabled={busy || backups.length === 0}
              onClick={() => runMonitor('sequential')}
            >
              <Play size={19} />
              Run Sequential
            </button>

            <button
              className="primary-button"
              disabled={busy || backups.length === 0}
              onClick={() => runMonitor('concurrent')}
            >
              <Zap size={19} />
              Run Concurrent
            </button>
          </div>

          {busy && (
            <div className="processing">
              Processing operation...
            </div>
          )}
        </section>

        <Performance
          sequential={sequential}
          concurrent={concurrent}
          results={results}
        />

        <section id="services" className="panel">
          <h2>Distributed Infrastructure</h2>

          <div className="service-grid">
            <div className="service-card">
              <Server size={24} />
              <strong>React Frontend</strong>
              <span>Client Application</span>
            </div>

            <div className="service-card">
              <Server size={24} />
              <strong>FastAPI Backend</strong>
              <span>RESTful API — Port 8000</span>
            </div>

            <div className="service-card">
              <Server size={24} />
              <strong>Worker Service</strong>
              <span>Thread Pool — Port 8001</span>
            </div>

            <div className="service-card">
              <Database size={24} />
              <strong>SQLite</strong>
              <span>Persistent Storage</span>
            </div>
          </div>
        </section>

        <footer className="footer">
          BackupMonitor © 2026 — Distributed Systems Project
        </footer>
      </main>

      {modal && (
        <BackupModal
          backup={editing}
          onClose={() => setModal(false)}
          onSave={saveBackup}
        />
      )}
    </div>
  )
}