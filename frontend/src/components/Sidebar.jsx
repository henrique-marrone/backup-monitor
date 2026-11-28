import {
  ShieldCheck,
  LayoutDashboard,
  Database,
  Activity,
  Server,
  Code2,
} from 'lucide-react'

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <ShieldCheck size={28} />
        </div>

        <div>
          <h2>BackupMonitor</h2>
          <span>Infrastructure Platform</span>
        </div>
      </div>

      <div className="nav-label">WORKSPACE</div>

      <nav>
        <a href="#dashboard" className="nav-item">
          <LayoutDashboard size={19} />
          Dashboard
        </a>

        <a href="#backups" className="nav-item">
          <Database size={19} />
          Backup Jobs
        </a>

        <a href="#performance" className="nav-item">
          <Activity size={19} />
          Performance
        </a>

        <a href="#services" className="nav-item">
          <Server size={19} />
          Infrastructure
        </a>
      </nav>

      <div className="sidebar-footer">
        <Code2 size={18} />
        <div>
          <strong>BackupMonitor v1.0</strong>
          <small>Distributed System</small>
        </div>
      </div>
    </aside>
  )
}