import { Pencil, Trash2, Database } from 'lucide-react'

export default function BackupTable({
  backups,
  onEdit,
  onDelete,
  busy,
}) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Backup Job</th>
            <th>Client</th>
            <th>Server</th>
            <th>Type</th>
            <th>Status</th>
            <th>Last Execution</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {backups.map((backup) => (
            <tr key={backup.id}>
              <td>
                <div className="job-name">
                  <Database size={17} />
                  {backup.name}
                </div>
              </td>

              <td>{backup.client}</td>
              <td>{backup.server}</td>
              <td>{backup.backup_type}</td>

              <td>
                <span
                  className={`badge ${backup.status.toLowerCase()}`}
                >
                  {backup.status}
                </span>
              </td>

              <td>
                {backup.last_execution
                  ? new Date(
                      backup.last_execution.endsWith('Z') ||
                      /[+-]\d{2}:\d{2}$/.test(backup.last_execution)
                        ? backup.last_execution
                        : `${backup.last_execution}Z`
                    ).toLocaleString('pt-BR')
                  : 'Not executed'}
              </td>

              <td>
                <div className="table-actions">
                  <button
                    disabled={busy}
                    onClick={() => onEdit(backup)}
                    title="Edit backup"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    disabled={busy}
                    onClick={() => onDelete(backup.id)}
                    className="delete-button"
                    title="Delete backup"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}

          {backups.length === 0 && (
            <tr>
              <td colSpan="7" className="empty-state">
                No backup jobs registered.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}