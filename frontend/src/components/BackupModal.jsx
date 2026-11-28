import { useState } from 'react'
import { X } from 'lucide-react'

export default function BackupModal({
  backup,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState({
    name: backup?.name || '',
    client: backup?.client || '',
    server: backup?.server || '',
    backup_type: backup?.backup_type || 'Full',
    status: backup?.status || 'Pending',
  })

  const [saving, setSaving] = useState(false)

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)

    try {
      await onSave(form)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>
            {backup ? 'Edit Backup Job' : 'New Backup Job'}
          </h2>

          <button onClick={onClose} disabled={saving}>
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Backup Name</label>

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            maxLength={100}
            required
          />

          <label>Client</label>

          <input
            name="client"
            value={form.client}
            onChange={handleChange}
            maxLength={100}
            required
          />

          <label>Server</label>

          <input
            name="server"
            value={form.server}
            onChange={handleChange}
            maxLength={100}
            required
          />

          <label>Backup Type</label>

          <select
            name="backup_type"
            value={form.backup_type}
            onChange={handleChange}
          >
            <option>Full</option>
            <option>Incremental</option>
            <option>Differential</option>
          </select>

          {backup && (
            <>
              <label>Status</label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option>Pending</option>
                <option>Success</option>
                <option>Failed</option>
                <option>Warning</option>
                <option>Running</option>
              </select>
            </>
          )}

          <button
            type="submit"
            className="primary-button"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Backup Job'}
          </button>
        </form>
      </div>
    </div>
  )
}